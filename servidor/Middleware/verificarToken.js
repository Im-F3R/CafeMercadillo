const SesionModelo = require('../Modelo/sesionModelo');
const UsuarioModelo = require('../Modelo/usuarioModelo');

// El token es el de la sesión de Supabase del usuario (Authorization: Bearer <token>).
// No hay un token fijo en el navegador: cada petición se valida contra Supabase Auth.
const verificarToken = async (req, res, next) => {

    const coincidencia = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization || '');

    if (!coincidencia) {
        return res.status(401).json({
            error: 'Acceso denegado: inicia sesión para continuar'
        });
    }

    try {
        const usuario = await SesionModelo.usuarioDeToken(coincidencia[1]);
        if (!usuario) {
            return res.status(401).json({
                error: 'Acceso denegado: tu sesión expiró, vuelve a iniciar sesión'
            });
        }
        req.usuario = usuario;
        next();
    } catch (error) {
        console.error(error.message);
        res.status(503).json({ error: 'No se pudo verificar la sesión. Inténtalo de nuevo.' });
    }
};

// Comprueba en la base de datos que la cuenta del token tiene alguno de los roles indicados.
const requiereRol = (...roles) => async (req, res, next) => {
    try {
        const asignados = await UsuarioModelo.rolesPorAuthId(req.usuario.id);
        if (!roles.some((rol) => asignados.includes(rol))) {
            return res.status(403).json({ error: 'Esta sección es solo para administradores' });
        }
        req.usuario.roles = asignados;
        next();
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: 'No se pudieron comprobar los permisos' });
    }
};

module.exports = verificarToken;
module.exports.requiereRol = requiereRol;
