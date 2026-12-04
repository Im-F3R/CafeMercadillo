const ProductoModelo = require('../Modelo/productoModelo');
const {
    CODIGO_PRODUCTO, CODIGO_PRESENTACION, MOLIENDAS,
    erroresProducto, erroresPresentaciones, normalizarProducto, erroresActualizacion
} = require('./validacionProducto');

const hayErrores = (errores) => Object.keys(errores).length > 0;

function responderError(res, error, mensaje) {
    console.error(error.message);
    res.status(500).json({ error: mensaje });
}

const ProductoControlador = {

    async listarProductos(req, res) {
        try {
            const [productos, catalogos] = await Promise.all([
                ProductoModelo.obtenerTodos(),
                ProductoModelo.obtenerCatalogos()
            ]);
            res.status(200).json({ productos, ...catalogos, moliendas: MOLIENDAS });
        } catch (error) {
            responderError(res, error, 'Error al consultar los productos');
        }
    },

    async crearProducto(req, res) {
        try {
            const datos = req.body || {};
            const { categorias, unidades } = await ProductoModelo.obtenerCatalogos();
            const errores = {
                ...erroresProducto(datos, categorias.map((c) => c.codigo)),
                ...erroresPresentaciones(datos.presentaciones, unidades.map((u) => u.codigo))
            };
            if (hayErrores(errores)) {
                return res.status(400).json({ error: 'Datos inválidos', detalles: errores });
            }
            const producto = normalizarProducto(datos);
            if (await ProductoModelo.existeNombreActivo(producto.nombre)) {
                return res.status(409).json({ error: 'Ya existe un producto activo con ese nombre', detalles: { nombre: 'Usa otro nombre.' } });
            }
            res.status(201).json(await ProductoModelo.guardarProducto(producto));
        } catch (error) {
            responderError(res, error, 'Error al registrar el producto');
        }
    },

    async actualizarPresentacion(req, res) {
        try {
            if (!CODIGO_PRESENTACION.test(req.params.codigo)) {
                return res.status(404).json({ error: 'Presentación no encontrada' });
            }
            const datos = req.body || {};
            const errores = erroresActualizacion(datos);
            if (hayErrores(errores)) {
                return res.status(400).json({ error: 'Datos inválidos', detalles: errores });
            }
            const actualizada = await ProductoModelo.actualizarPresentacion(req.params.codigo, {
                stock: datos.stock ?? null,
                precio: datos.precio === undefined ? null : Number(datos.precio.toFixed(2))
            });
            if (!actualizada) return res.status(404).json({ error: 'Presentación no encontrada' });
            res.status(200).json(actualizada);
        } catch (error) {
            responderError(res, error, 'Error al actualizar el stock');
        }
    },

    async eliminarProducto(req, res) {
        try {
            if (!CODIGO_PRODUCTO.test(req.params.codigo)) {
                return res.status(404).json({ error: 'Producto no encontrado' });
            }
            const modo = await ProductoModelo.eliminarProducto(req.params.codigo);
            if (!modo) return res.status(404).json({ error: 'Producto no encontrado' });
            res.status(200).json({ codigo: req.params.codigo, modo });
        } catch (error) {
            responderError(res, error, 'Error al eliminar el producto');
        }
    },

    async cambiarEstado(req, res) {
        try {
            if (!CODIGO_PRODUCTO.test(req.params.codigo)) {
                return res.status(404).json({ error: 'Producto no encontrado' });
            }
            if (typeof req.body?.activo !== 'boolean') {
                return res.status(400).json({ error: 'Datos inválidos', detalles: { activo: 'Indica si el producto queda activo.' } });
            }
            const producto = await ProductoModelo.cambiarEstado(req.params.codigo, req.body.activo);
            if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
            res.status(200).json(producto);
        } catch (error) {
            responderError(res, error, 'Error al cambiar el estado del producto');
        }
    }
};

module.exports = ProductoControlador;
