import { estado, actualizarEstado, leerPendiente, guardarPendiente } from '../modelos/estado.js';
import { buscarProducto } from '../modelos/catalogo.js';
import { cargarCuentaRemota, operacionRemota } from '../modelos/cuenta.js';
import { iniciarSesion, registrarCuenta, solicitarRecuperacion, cambiarContrasena, cerrarSesion } from '../modelos/autenticacion.js';
import { anunciar, mostrarMensaje, ErrorCampo } from './mensajes.js';
import { sumarAlCarrito } from './carrito.js';
import { irA } from './navegacion.js';

export function cambiarPestanaAcceso(pestana) {
  actualizarEstado({ authTab: pestana });
  anunciar(pestana === 'register' ? 'Formulario para crear cuenta.' : 'Formulario para iniciar sesión.');
}

function comprobarContrasenas(datos) {
  if (datos.password !== datos.confirm) throw new ErrorCampo('confirm', 'Las contraseñas no coinciden');
}

function datosRegistro(datos) {
  return { correo: datos.email.trim(), contrasena: datos.password, nombre: datos.name.trim(), apellido: datos.surname.trim() };
}

async function restaurarCarritoPendiente() {
  const linea = leerPendiente('carrito-pendiente');
  if (linea) await sumarAlCarrito(linea.presentacion, linea.cantidad);
}

async function restaurarFavoritoPendiente() {
  const producto = buscarProducto(estado.favoritoPendiente ?? leerPendiente('favorito-pendiente'));
  actualizarEstado({ favoritoPendiente: null });
  guardarPendiente('favorito-pendiente', null);
  if (producto) await operacionRemota('favorito', { producto: producto.code, guardar: true });
}

function volverTrasAcceso(mensaje) {
  window.sessionStorage.removeItem('mercadillo-retorno');
  const destino = estado.returnTo;
  actualizarEstado({ returnTo: 'cuenta' });
  mostrarMensaje(mensaje);
  irA(destino);
}

async function completarAcceso(mensaje) {
  await cargarCuentaRemota();
  if (estado.soporte.roles.some(rol => ['BODEGA', 'REPARTIDOR'].includes(rol))) {
    guardarPendiente('carrito-pendiente', null);
    guardarPendiente('favorito-pendiente', null);
    actualizarEstado({ returnTo: 'cuenta', favoritoPendiente: null });
    return volverTrasAcceso(mensaje);
  }
  await restaurarCarritoPendiente();
  await restaurarFavoritoPendiente();
  volverTrasAcceso(mensaje);
}

export async function accesoRemoto(datos) {
  if (estado.authTab === 'register') {
    comprobarContrasenas(datos);
    await registrarCuenta(datosRegistro(datos));
    await completarAcceso('Cuenta creada correctamente');
    return;
  }
  await iniciarSesion(datos.email.trim(), datos.password);
  await completarAcceso('Sesión iniciada');
}

export async function recuperarContrasena(correo) {
  if (!correo.trim()) throw new ErrorCampo('email', 'Escribe tu correo para recuperar la contraseña.');
  await solicitarRecuperacion(correo.trim());
  mostrarMensaje('Te enviamos un correo con las instrucciones para recuperar tu contraseña.');
  anunciar('Correo de recuperación enviado.');
}

export async function guardarNuevaContrasena(datos) {
  await cambiarContrasena(datos.password);
  mostrarMensaje('Contraseña actualizada');
  irA('cuenta');
}

export async function salirDeCuenta() {
  await cerrarSesion();
  irA('login');
}
