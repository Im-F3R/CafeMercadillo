const pool = require('./conexion');

async function probarConexion() {
    try {
        const resultado = await pool.query(
            'SELECT current_database() AS nombre, (SELECT count(*) FROM public.producto) AS productos'
        );
        console.log('Conexión exitosa con PostgreSQL');
        console.log('Base de datos:', resultado.rows[0].nombre);
        console.log('Productos registrados:', resultado.rows[0].productos);
    } catch (error) {
        console.error('Error de conexión:', error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

probarConexion();
