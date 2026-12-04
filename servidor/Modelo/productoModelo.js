const pool = require('./conexion');
const { enTransaccion } = require('./conexion');

const SQL_PRODUCTOS = `
    SELECT p.prd_codigo__ AS codigo, p.prd_nombre__ AS nombre, p.cat_codigo__ AS categoria,
           c.cat_nombre__ AS categoria_nombre, p.prd_descripcion__ AS descripcion,
           p.prd_imagen_url__ AS imagen, p.prd_iva_porcentaje__::float AS iva, p.prd_estado__ AS estado,
           coalesce(json_agg(json_build_object(
               'codigo', v.pre_codigo__, 'nombre', v.pre_nombre__, 'unidad', v.unm_codigo__,
               'cantidad', v.pre_cantidad__, 'molienda', v.pre_molienda__, 'precio', v.pre_precio__,
               'stock', v.pre_stock__, 'estado', v.pre_estado__
           ) ORDER BY v.pre_codigo__) FILTER (WHERE v.pre_codigo__ IS NOT NULL), '[]'::json) AS presentaciones
    FROM public.producto p
    JOIN public.categoria c ON c.cat_codigo__ = p.cat_codigo__
    LEFT JOIN public.presentacion v ON v.prd_codigo__ = p.prd_codigo__
    WHERE ($1::text IS NULL OR p.prd_codigo__ = $1)
    GROUP BY p.prd_codigo__, c.cat_nombre__
    ORDER BY p.prd_codigo__`;

// Productos: P + 7 dígitos. Presentaciones: V + número de producto (5 dígitos) + orden (2 dígitos).
const codigoProducto = (numero) => 'P' + String(numero).padStart(7, '0');
const codigoPresentacion = (numero, orden) => 'V' + String(numero).padStart(5, '0') + String(orden).padStart(2, '0');

async function siguienteNumeroProducto(cliente) {
    await cliente.query('LOCK TABLE public.producto IN SHARE ROW EXCLUSIVE MODE');
    const resultado = await cliente.query(
        `SELECT coalesce(max(substr(prd_codigo__, 2)::int), 0) + 1 AS numero
         FROM public.producto WHERE prd_codigo__ ~ '^P[0-9]{7}$'`
    );
    return Number(resultado.rows[0].numero);
}

async function insertarProducto(cliente, codigo, producto) {
    await cliente.query(
        `INSERT INTO public.producto
         (prd_codigo__, cat_codigo__, prd_nombre__, prd_descripcion__, prd_imagen_url__, prd_iva_porcentaje__, prd_estado__)
         VALUES ($1, $2, $3, $4, $5, $6, 'A')`,
        [codigo, producto.categoria, producto.nombre, producto.descripcion, producto.imagen, producto.iva]
    );
}

async function insertarPresentacion(cliente, codigoPrd, codigoPre, presentacion) {
    await cliente.query(
        `INSERT INTO public.presentacion
         (prd_codigo__, pre_codigo__, unm_codigo__, pre_nombre__, pre_cantidad__, pre_molienda__, pre_precio__, pre_stock__, pre_estado__)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'A')`,
        [codigoPrd, codigoPre, presentacion.unidad, presentacion.nombre, presentacion.cantidad,
            presentacion.molienda, presentacion.precio, presentacion.stock]
    );
}

async function productoTieneHistorial(cliente, codigo) {
    const resultado = await cliente.query(
        `SELECT EXISTS (SELECT 1 FROM public.detalle_pedido d JOIN public.presentacion v ON v.pre_codigo__ = d.pre_codigo__ WHERE v.prd_codigo__ = $1)
             OR EXISTS (SELECT 1 FROM public.favorito WHERE prd_codigo__ = $1)
             OR EXISTS (SELECT 1 FROM public.resena WHERE prd_codigo__ = $1) AS usado`,
        [codigo]
    );
    return resultado.rows[0].usado;
}

async function quitarDeCarritos(cliente, codigo) {
    await cliente.query(
        `DELETE FROM public.detalle_carrito
         WHERE pre_codigo__ IN (SELECT pre_codigo__ FROM public.presentacion WHERE prd_codigo__ = $1)`,
        [codigo]
    );
}

async function marcarEstado(cliente, codigo, estado) {
    await cliente.query('UPDATE public.presentacion SET pre_estado__ = $2 WHERE prd_codigo__ = $1', [codigo, estado]);
    const resultado = await cliente.query(
        'UPDATE public.producto SET prd_estado__ = $2 WHERE prd_codigo__ = $1 RETURNING prd_codigo__', [codigo, estado]
    );
    return resultado.rows.length > 0;
}

const ProductoModelo = {

    async obtenerTodos() {
        return (await pool.query(SQL_PRODUCTOS, [null])).rows;
    },

    async obtenerPorCodigo(codigo) {
        return (await pool.query(SQL_PRODUCTOS, [codigo])).rows[0] || null;
    },

    async obtenerCatalogos() {
        const [categorias, unidades] = await Promise.all([
            pool.query(`SELECT cat_codigo__ AS codigo, cat_nombre__ AS nombre FROM public.categoria WHERE cat_estado__ = 'A' ORDER BY cat_nombre__`),
            pool.query('SELECT unm_codigo__ AS codigo, unm_nombre__ AS nombre FROM public.unidad_medida ORDER BY unm_codigo__')
        ]);
        return { categorias: categorias.rows, unidades: unidades.rows };
    },

    async existeNombreActivo(nombre) {
        const resultado = await pool.query(
            `SELECT 1 FROM public.producto WHERE lower(prd_nombre__) = lower($1) AND prd_estado__ = 'A'`, [nombre]
        );
        return resultado.rows.length > 0;
    },

    async guardarProducto(producto) {
        const codigo = await enTransaccion(async (cliente) => {
            const numero = await siguienteNumeroProducto(cliente);
            const nuevo = codigoProducto(numero);
            await insertarProducto(cliente, nuevo, producto);
            for (const [indice, presentacion] of producto.presentaciones.entries()) {
                await insertarPresentacion(cliente, nuevo, codigoPresentacion(numero, indice + 1), presentacion);
            }
            return nuevo;
        });
        return this.obtenerPorCodigo(codigo);
    },

    async actualizarPresentacion(codigo, { stock, precio }) {
        const resultado = await pool.query(
            `UPDATE public.presentacion
             SET pre_stock__ = coalesce($2::numeric, pre_stock__), pre_precio__ = coalesce($3::numeric, pre_precio__)
             WHERE pre_codigo__ = $1
             RETURNING pre_codigo__ AS codigo, prd_codigo__ AS producto, pre_stock__::int AS stock, pre_precio__::float AS precio`,
            [codigo, stock, precio]
        );
        return resultado.rows[0] || null;
    },

    // Sin historial se elimina; con pedidos, favoritos u opiniones se desactiva para conservarlos.
    async eliminarProducto(codigo) {
        return enTransaccion(async (cliente) => {
            const existe = await cliente.query('SELECT 1 FROM public.producto WHERE prd_codigo__ = $1 FOR UPDATE', [codigo]);
            if (!existe.rows.length) return null;
            await quitarDeCarritos(cliente, codigo);
            if (await productoTieneHistorial(cliente, codigo)) {
                await marcarEstado(cliente, codigo, 'I');
                return 'desactivado';
            }
            await cliente.query('DELETE FROM public.presentacion WHERE prd_codigo__ = $1', [codigo]);
            await cliente.query('DELETE FROM public.producto WHERE prd_codigo__ = $1', [codigo]);
            return 'eliminado';
        });
    },

    async cambiarEstado(codigo, activo) {
        const cambiado = await enTransaccion(async (cliente) => {
            if (!activo) await quitarDeCarritos(cliente, codigo);
            return marcarEstado(cliente, codigo, activo ? 'A' : 'I');
        });
        return cambiado ? this.obtenerPorCodigo(codigo) : null;
    }
};

module.exports = ProductoModelo;
module.exports.codigoPresentacion = codigoPresentacion;
