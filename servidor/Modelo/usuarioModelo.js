const pool = require('./conexion');

const UsuarioModelo = {

    async rolesPorAuthId(authId) {
        const resultado = await pool.query(
            `SELECT upper(r.rol_nombre__) AS rol
             FROM public.usuario u
             JOIN public.usuario_rol ur ON ur.usr_codigo__ = u.usr_codigo__
             JOIN public.rol r ON r.rol_codigo__ = ur.rol_codigo__
             WHERE u.usr_auth_id = $1 AND u.usr_estado__ = 'A' AND r.rol_estado__ = 'A'`,
            [authId]
        );
        return resultado.rows.map((fila) => fila.rol);
    }
};

module.exports = UsuarioModelo;
