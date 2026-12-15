const pool = require('./conexion');

const UsuarioModelo = {

    async rolesPorAuthId(authId) {
        const resultado = await pool.query(
            `SELECT upper(r.rol_nombre) AS rol
             FROM public.usuario u
             JOIN public.usuario_rol ur ON ur.usr_codigo = u.usr_codigo
             JOIN public.rol r ON r.rol_codigo = ur.rol_codigo
             WHERE u.usr_auth_id = $1 AND u.usr_estado = 'A' AND r.rol_estado = 'A'`,
            [authId]
        );
        return resultado.rows.map((fila) => fila.rol);
    }
};

module.exports = UsuarioModelo;
