require('dotenv').config({ quiet: true });

// Valores públicos del proyecto (los mismos que usa el navegador); se pueden sobrescribir en .env.
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://ocprgekkwykgvghrsfrd.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_D4X7-HnT-UhroKxkhPp6gQ_79YkVxCp';

const SesionModelo = {

    // Pregunta a Supabase Auth de quién es el token. Devuelve null si no es válido o expiró.
    async usuarioDeToken(token) {
        const respuesta = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
            headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}` }
        });
        if (respuesta.status === 401 || respuesta.status === 403) return null;
        if (!respuesta.ok) throw new Error(`Supabase Auth respondió ${respuesta.status}`);
        const usuario = await respuesta.json();
        return usuario?.id ? { id: usuario.id, email: usuario.email } : null;
    }
};

module.exports = SesionModelo;
