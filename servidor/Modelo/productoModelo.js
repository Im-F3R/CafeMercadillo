const pool = require('./conexion');
const { enTransaccion } = require('./conexion');

const SQL_PRODUCTOS = `
    SELECT p.prd_codigo AS codigo, p.prd_nombre AS nombre, p.cat_codigo AS categoria,
           c.cat_nombre AS categoria_nombre, p.prd_descripcion AS descripcion,
           p.prd_imagen_url AS imagen, p.prd_iva_porcentaje::float AS iva, p.prd_estado AS estado,
           coalesce(json_agg(json_build_object(
               'codigo', v.pre_codigo, 'nombre', v.pre_nombre, 'unidad', v.unm_codigo,
               'cantidad', v.pre_cantidad, 'molienda', v.pre_molienda, 'precio', v.pre_precio,
               'stock', v.pre_stock, 'estado', v.pre_estado
           ) ORDER BY v.pre_codigo) FILTER (WHERE v.pre_codigo IS NOT NULL), '[]'::json) AS presentaciones
    FROM public.producto p
    JOIN public.categoria c ON c.cat_codigo = p.cat_codigo
    LEFT JOIN public.presentacion v ON v.prd_codigo = p.prd_codigo
    WHERE ($1::text IS NULL OR p.prd_codigo = $1)
    GROUP BY p.prd_codigo, c.cat_nombre
    ORDER BY p.prd_codigo`;

// Productos: P + 7 dígitos. Presentaciones: V + número de producto (5 dígitos) + orden (2 dígitos).
const codigoProducto = (numero) => 'P' + String(numero).padStart(7, '0');
const codigoPresentacion = (numero, orden) => 'V' + String(numero).padStart(5, '0') + String(orden).padStart(2, '0');

async function siguienteNumeroProducto(cliente) {
    await cliente.query('LOCK TABLE public.producto IN SHARE ROW EXCLUSIVE MODE');
    const resultado = await cliente.query(
        `SELECT coalesce(max(substr(prd_codigo, 2)::int), 0) + 1 AS numero
         FROM public.producto WHERE prd_codigo ~ '^P[0-9]{7}$'`
    );
    return Number(resultado.rows[0].numero);
}

async function insertarProducto(cliente, codigo, producto) {
    await cliente.query(
        `INSERT INTO public.producto
         (prd_codigo, cat_codigo, prd_nombre, prd_descripcion, prd_imagen_url, prd_iva_porcentaje, prd_estado)
         VALUES ($1, $2, $3, $4, $5, $6, 'A')`,
        [codigo, producto.categoria, producto.nombre, producto.descripcion, producto.imagen, producto.iva]
    );
}

async function insertarPresentacion(cliente, codigoPrd, codigoPre, presentacion) {
    await cliente.query(
        `INSERT INTO public.presentacion
         (prd_codigo, pre_codigo, unm_codigo, pre_nombre, pre_cantidad, pre_molienda, pre_precio, pre_stock, pre_estado)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'A')`,
        [codigoPrd, codigoPre, presentacion.unidad, presentacion.nombre, presentacion.cantidad,
            presentacion.molienda, presentacion.precio, presentacion.stock]
    );
}

async function productoTieneHistorial(cliente, codigo) {
    const resultado = await cliente.query(
        `SELECT EXISTS (SELECT 1 FROM public.detalle_pedido d JOIN public.presentacion v ON v.pre_codigo = d.pre_codigo WHERE v.prd_codigo = $1)
             OR EXISTS (SELECT 1 FROM public.favorito WHERE prd_codigo = $1)
             OR EXISTS (SELECT 1 FROM public.resena WHERE prd_codigo = $1) AS usado`,
        [codigo]
    );
    return resultado.rows[0].usado;
}

async function quitarDeCarritos(cliente, codigo) {
    await cliente.query(
        `DELETE FROM public.detalle_carrito
         WHERE pre_codigo IN (SELECT pre_codigo FROM public.presentacion WHERE prd_codigo = $1)`,
        [codigo]
    );
}

async function marcarEstado(cliente, codigo, estado) {
    await cliente.query('UPDATE public.presentacion SET pre_estado = $2 WHERE prd_codigo = $1', [codigo, estado]);
    const resultado = await cliente.query(
        'UPDATE public.producto SET prd_estado = $2 WHERE prd_codigo = $1 RETURNING prd_codigo', [codigo, estado]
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
            pool.query(`SELECT cat_codigo AS codigo, cat_nombre AS nombre FROM public.categoria WHERE cat_estado = 'A' ORDER BY cat_nombre`),
            pool.query('SELECT unm_codigo AS codigo, unm_nombre AS nombre FROM public.unidad_medida ORDER BY unm_codigo')
        ]);
        return { categorias: categorias.rows, unidades: unidades.rows };
    },

    async existeNombreActivo(nombre) {
        const resultado = await pool.query(
            `SELECT 1 FROM public.producto WHERE lower(prd_nombre) = lower($1) AND prd_estado = 'A'`, [nombre]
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
             SET pre_stock = coalesce($2::numeric, pre_stock), pre_precio = coalesce($3::numeric, pre_precio)
             WHERE pre_codigo = $1
             RETURNING pre_codigo AS codigo, prd_codigo AS producto, pre_stock::int AS stock, pre_precio::float AS precio`,
            [codigo, stock, precio]
        );
        return resultado.rows[0] || null;
    },

    // Sin historial se elimina; con pedidos, favoritos u opiniones se desactiva para conservarlos.
    async eliminarProducto(codigo) {
        return enTransaccion(async (cliente) => {
            const existe = await cliente.query('SELECT 1 FROM public.producto WHERE prd_codigo = $1 FOR UPDATE', [codigo]);
            if (!existe.rows.length) return null;
            await quitarDeCarritos(cliente, codigo);
            if (await productoTieneHistorial(cliente, codigo)) {
                await marcarEstado(cliente, codigo, 'I');
                return 'desactivado';
            }
            await cliente.query('DELETE FROM public.presentacion WHERE prd_codigo = $1', [codigo]);
            await cliente.query('DELETE FROM public.producto WHERE prd_codigo = $1', [codigo]);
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
