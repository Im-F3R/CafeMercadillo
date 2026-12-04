import { productosLocales } from './datos-locales.js';

// Estado de la sesión en memoria. Los datos persistentes viven en Supabase.
// React se suscribe a este almacén (useSyncExternalStore) y se vuelve a dibujar con cada cambio.

export const crearFiltrosIniciales = () => ({
  category: '', price: 50, presentation: '', origin: '', stock: false, roast: '', weight: '',
});

const almacenamiento = () => (typeof window === 'undefined' ? null : window.sessionStorage);

export const estado = {
  cart: [], favorites: [], profile: null, orders: [], addresses: [], savedCards: [], lastOrder: null,
  authTab: 'login', orderFilter: 'Todos', helpCategory: '', page: 1, sort: 'recommended',
  filters: crearFiltrosIniciales(), filtrosAbiertos: null, favoritoPendiente: null,
  returnTo: almacenamiento()?.getItem('mercadillo-retorno') || 'cuenta',
  products: [...productosLocales], metodosPago: [], catalogoRemoto: false,
  soporte: { roles: [], sinLeerCliente: 0, sinLeerSoporte: 0 },
  mensaje: { texto: '', visible: false, id: 0 }, anuncio: '',
};

let version = 0;
const oyentes = new Set();

export function actualizarEstado(cambios) {
  Object.assign(estado, cambios);
  version += 1;
  oyentes.forEach((oyente) => oyente());
}

export function suscribir(oyente) {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}

export const obtenerVersion = () => version;

export function reiniciarDatosCuenta() {
  actualizarEstado({
    profile: null, favorites: [], cart: [], orders: [], addresses: [], savedCards: [], lastOrder: null,
    soporte: { roles: [], sinLeerCliente: 0, sinLeerSoporte: 0 },
  });
}

export function reiniciarNavegacion() {
  actualizarEstado({ page: 1, helpCategory: '', filters: crearFiltrosIniciales(), filtrosAbiertos: null });
}

export function guardarPendiente(clave, valor) {
  const sesion = almacenamiento();
  if (!sesion) return;
  if (valor === null || valor === undefined) sesion.removeItem('mercadillo-' + clave);
  else sesion.setItem('mercadillo-' + clave, JSON.stringify(valor));
}

export function leerPendiente(clave) {
  const sesion = almacenamiento();
  if (!sesion) return null;
  const valor = JSON.parse(sesion.getItem('mercadillo-' + clave) || 'null');
  sesion.removeItem('mercadillo-' + clave);
  return valor;
}

export function consultarPendiente(clave) {
  return JSON.parse(almacenamiento()?.getItem('mercadillo-' + clave) || 'null');
}
