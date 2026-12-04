const express = require('express');
const path = require('path');
require('dotenv').config({ quiet: true });

const productoRoutes = require('./Routes/productoRutas');
const pool = require('./Modelo/conexion');

// Mensaje orientativo sin revelar credenciales: indica qué variable de entorno revisar.
function motivoConexion(error) {
    if (!process.env.DB_HOST || !process.env.DB_PASSWORD) return 'Faltan variables DB_* en el entorno';
    if (error.code === 'ENOTFOUND') return 'No se encuentra DB_HOST';
    if (error.code === '28P01' || /password/i.test(error.message)) return 'Usuario o contraseña incorrectos (DB_USER / DB_PASSWORD)';
    if (/tenant|user not found/i.test(error.message)) return 'Revisa DB_USER (postgres.<id del proyecto>)';
    return 'Revisa DB_HOST, DB_PORT y DB_SSL';
}

const app = express();

app.disable('x-powered-by');

app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
});

// Comprueba que la API responde y que el pool conecta con PostgreSQL (sin exponer datos).
app.get('/api/salud', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.status(200).json({ estado: 'ok', baseDatos: 'conectada' });
    } catch (error) {
        console.error('Salud: error de base de datos:', error.message);
        res.status(503).json({ estado: 'ok', baseDatos: 'sin conexión', detalle: motivoConexion(error) });
    }
});

app.use('/', productoRoutes);

app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// En local, Express también sirve la tienda compilada (Vista: componentes React en src/vistas → dist).
app.use(express.static(path.join(__dirname, '..', 'dist'), { extensions: ['html'] }));

// JSON mal formado u otros errores no controlados.
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
    }
    console.error(error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;
