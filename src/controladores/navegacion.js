import { estado, actualizarEstado, guardarPendiente } from '../modelos/estado.js';
import { obtenerRuta, urlPagina } from '../modelos/rutas.js';
import { mostrarMensaje } from './mensajes.js';

let navegador = (url) => window.location.assign(url);

// Permite a las pruebas observar la navegación sin cambiar de documento.
export function establecerNavegador(funcion) {
  navegador = funcion;
}

export function irA(ruta) {
  navegador(urlPagina(ruta));
}

function rutaActualCompleta() {
  return obtenerRuta().name + (window.location.search || '');
}

// Guarda a dónde volver y lo pendiente (carrito o favorito) antes de pedir acceso.
export function solicitarSesion(destino, lineaCarrito) {
  if (estado.profile) return true;
  const returnTo = destino || rutaActualCompleta();
  actualizarEstado({ returnTo });
  window.sessionStorage.setItem('mercadillo-retorno', returnTo);
  guardarPendiente('carrito-pendiente', lineaCarrito || null);
  guardarPendiente('favorito-pendiente', estado.favoritoPendiente);
  irA('login');
  mostrarMensaje('Inicia sesión para continuar');
  return false;
}
