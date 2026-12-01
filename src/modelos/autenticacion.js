import { obtenerBaseDatos, traducirErrorServicio } from './supabase.js';


export const LIMITE_INTENTOS = 'Has realizado demasiados intentos. Espera un minuto antes de volver a intentarlo.';

export const MENSAJES_REGISTRO = {
  over_email_send_rate_limit: 'El servicio alcanzó el límite de envío de correos. Espera unos minutos antes de volver a intentarlo.',
  email_address_invalid: 'El servicio de acceso rechazó esta dirección de correo. Revisa que esté escrita correctamente.',
  email_address_not_authorized: 'El servicio de correo no tiene autorizado enviar a esta dirección. Contacta al administrador de la demostración.',
  over_request_rate_limit: LIMITE_INTENTOS,
  user_already_exists: 'No se puede crear la cuenta porque este correo ya está registrado. Inicia sesión con tu contraseña.',
  email_exists: 'No se puede crear la cuenta porque este correo ya está registrado. Inicia sesión con tu contraseña.',
  weak_password: 'La contraseña no cumple los requisitos de seguridad. Usa al menos 6 caracteres.',
  predeterminado: 'No se pudo crear la cuenta. Inténtalo nuevamente en unos momentos.',
};

export const MENSAJES_ACCESO = {
  usuario_inexistente: 'El usuario no existe. No hay ninguna cuenta registrada con este correo; selecciona «Crear cuenta» para registrarte.',
  contrasena_incorrecta: 'La contraseña es incorrecta. Revísala e inténtalo nuevamente o usa «¿Olvidaste tu contraseña?».',
  invalid_credentials: 'El correo o la contraseña son incorrectos. Revisa tus datos e inténtalo nuevamente.',
  email_not_confirmed: 'Esta cuenta tiene pendiente la confirmación. Contacta al administrador de la demostración para habilitarla.',
  over_request_rate_limit: LIMITE_INTENTOS,
  user_banned: 'Esta cuenta no está habilitada. Contacta al administrador.',
  predeterminado: 'No se pudo conectar con el servicio de acceso. Inténtalo nuevamente en unos momentos.',
};

export const MENSAJES_RECUPERACION = {
  usuario_inexistente: 'El usuario no existe. No hay ninguna cuenta registrada con este correo.',
  over_email_send_rate_limit: 'Ya enviamos un correo de recuperación hace poco. Por seguridad, espera 60 segundos antes de solicitar otro.',
  over_request_rate_limit: 'Ya enviamos un correo de recuperación hace poco. Por seguridad, espera 60 segundos antes de solicitar otro.',
  email_address_invalid: 'Revisa que el correo esté escrito correctamente.',
  predeterminado: 'No se pudo enviar el correo de recuperación. Inténtalo nuevamente en unos momentos.',
};

export const MENSAJES_CONTRASENA = {
  same_password: 'La nueva contraseña debe ser diferente de la anterior.',
  weak_password: 'La contraseña no cumple los requisitos de seguridad. Usa al menos 6 caracteres.',
  session_not_found: 'El enlace de recuperación caducó. Solicita uno nuevo desde «¿Olvidaste tu contraseña?».',
  predeterminado: 'No se pudo guardar la contraseña. Inténtalo nuevamente.',
};

export function errorTraducido(error, mensajes) {
  return new Error(traducirErrorServicio(error, mensajes));
}

export async function obtenerSesion() {
  const { data, error } = await obtenerBaseDatos().auth.getSession();
  if (error) throw errorTraducido(error, MENSAJES_ACCESO);
  return data.session;
}

// Devuelve true/false si el servicio puede comprobarlo y null si no está disponible.
export async function correoRegistrado(correo) {
  try {
    const { data, error } = await obtenerBaseDatos().rpc('tienda_correo_registrado', { p_correo: correo });
    return error || typeof data !== 'boolean' ? null : data;
  } catch {
    return null;
  }
}

export async function motivoCredencialesInvalidas(correo) {
  const registrado = await correoRegistrado(correo);
  if (registrado === false) return MENSAJES_ACCESO.usuario_inexistente;
  if (registrado === true) return MENSAJES_ACCESO.contrasena_incorrecta;
  return MENSAJES_ACCESO.invalid_credentials;
}

export async function iniciarSesion(correo, contrasena) {
  const { error } = await obtenerBaseDatos().auth.signInWithPassword({ email: correo, password: contrasena });
  if (!error) return;
  if (error.code === 'invalid_credentials') throw new Error(await motivoCredencialesInvalidas(correo));
  throw errorTraducido(error, MENSAJES_ACCESO);
}

export function comprobarRegistro(data) {
  if (data.user?.identities?.length === 0) throw new Error(MENSAJES_REGISTRO.email_exists);
  if (!data.user) throw new Error('No se pudo comprobar la creación de la cuenta. Inténtalo nuevamente.');
  if (!data.session) throw new Error('La cuenta se creó, pero no se pudo iniciar la sesión automáticamente. Intenta iniciar sesión con tu correo y contraseña.');
}

export async function registrarCuenta({ correo, contrasena, nombre, apellido }) {
  const { data, error } = await obtenerBaseDatos().auth.signUp({
    email: correo, password: contrasena, options: { data: { nombre, apellido } },
  });
  if (error) throw errorTraducido(error, MENSAJES_REGISTRO);
  comprobarRegistro(data);
}

export async function solicitarRecuperacion(correo) {
  if (await correoRegistrado(correo) === false) throw new Error(MENSAJES_RECUPERACION.usuario_inexistente);
  const { error } = await obtenerBaseDatos().auth.resetPasswordForEmail(correo, { redirectTo: window.location.origin + '/' });
  if (error) throw errorTraducido(error, MENSAJES_RECUPERACION);
}

export async function cambiarContrasena(contrasena) {
  const { error } = await obtenerBaseDatos().auth.updateUser({ password: contrasena });
  if (error) throw errorTraducido(error, MENSAJES_CONTRASENA);
}

export async function cerrarSesion() {
  const { error } = await obtenerBaseDatos().auth.signOut();
  if (error) throw errorTraducido(error, {});
}
