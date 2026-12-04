require('dotenv').config({ quiet: true });

const { Pool } = require('pg');

// Supabase exige conexión cifrada. DB_SSL=false solo para una base local sin TLS.
function opcionesSsl() {
    if (process.env.DB_SSL === 'false') return false;
    return { rejectUnauthorized: process.env.DB_SSL_VERIFICAR === 'true' };
}

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: opcionesSsl(),
    max: Number(process.env.DB_POOL_MAX) || 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 8000
});

pool.on('error', (error) => {
    console.error('Error inesperado en el pool de PostgreSQL:', error.message);
});

// Ejecuta varias consultas en una sola transacción con un cliente del pool.
async function enTransaccion(trabajo) {
    const cliente = await pool.connect();
    try {
        await cliente.query('BEGIN');
        const resultado = await trabajo(cliente);
        await cliente.query('COMMIT');
        return resultado;
    } catch (error) {
        await cliente.query('ROLLBACK');
        throw error;
    } finally {
        cliente.release();
    }
}

module.exports = pool;
module.exports.enTransaccion = enTransaccion;
