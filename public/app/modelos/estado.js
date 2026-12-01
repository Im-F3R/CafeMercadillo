'use strict';

// Estado de la sesión en memoria. Los datos persistentes viven en Supabase.
let cart = [], favorites = [], profile = null, orders = [], addresses = [], lastOrder = null,
  authTab = 'login', orderFilter = 'Todos', helpCategory = '', page = 1, sort = 'recommended';
let returnTo = sessionStorage.getItem('mercadillo-retorno') || 'cuenta';
let favoritoPendiente = null;
let filtrosAbiertos = null;

const crearFiltrosIniciales = () => ({
  category: '', price: 50, presentation: '', origin: '', stock: false, roast: '', weight: '',
});
let filters = crearFiltrosIniciales();

function reiniciarDatosCuenta() {
  profile = null;
  favorites = [];
  cart = [];
  orders = [];
  addresses = [];
  lastOrder = null;
}

function reiniciarNavegacion() {
  page = 1;
  helpCategory = '';
  filters = crearFiltrosIniciales();
  filtrosAbiertos = null;
}

function guardarPendiente(clave, valor) {
  if (valor === null || valor === undefined) sessionStorage.removeItem('mercadillo-' + clave);
  else sessionStorage.setItem('mercadillo-' + clave, JSON.stringify(valor));
}

function leerPendiente(clave) {
  const valor = JSON.parse(sessionStorage.getItem('mercadillo-' + clave) || 'null');
  sessionStorage.removeItem('mercadillo-' + clave);
  return valor;
}
