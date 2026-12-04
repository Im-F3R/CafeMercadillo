const express = require('express');
const router = express.Router();

const ProductoControlador = require('../Controlador/productoControlador');

const verificarToken = require('../Middleware/verificarToken');
const { requiereRol } = require('../Middleware/verificarToken');

const soloAdministrador = [verificarToken, requiereRol('ADMIN')];

router.get('/api/admin/productos', soloAdministrador, ProductoControlador.listarProductos);

router.post('/api/admin/productos', soloAdministrador, ProductoControlador.crearProducto);

router.delete('/api/admin/productos/:codigo', soloAdministrador, ProductoControlador.eliminarProducto);

router.patch('/api/admin/productos/:codigo/estado', soloAdministrador, ProductoControlador.cambiarEstado);

router.patch('/api/admin/presentaciones/:codigo', soloAdministrador, ProductoControlador.actualizarPresentacion);

module.exports = router;
