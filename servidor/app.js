const express = require('express');
const path = require('path');
require('dotenv').config({ quiet: true });

const productoRoutes = require('./Routes/productoRutas');

const app = express();

app.disable('x-powered-by');

app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
});

app.get('/api/salud', (req, res) => {
    res.status(200).json({ estado: 'ok' });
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
