'use strict';

const PLANTILLAS = [
  'encabezado', 'pie', 'tarjeta-producto', 'inicio', 'catalogo', 'producto-vacio', 'producto', 'resumen',
  'carrito', 'pago', 'detalle-pedido', 'confirmacion-vacio', 'confirmacion', 'acceso', 'menu-cuenta',
  'cuenta-vacio', 'cuenta', 'pedidos', 'favoritos-vacio', 'favoritos', 'nosotros', 'ayuda',
];

const CLAVES_LOCALES_ANTIGUAS = ['accounts', 'profile', 'favoriteAccounts', 'favorites', 'orders', 'addresses', 'lastOrder', 'cart', 'coupon'];

async function cargarPlantilla(nombre) {
  const respuesta = await fetch('app/vistas/plantillas/' + nombre + '.html');
  if (!respuesta.ok) throw new Error('No se pudo cargar ' + nombre);
  plantillas.set(nombre, await respuesta.text());
}

function cargarPlantillas() {
  return Promise.all(PLANTILLAS.map(cargarPlantilla));
}

function borrarDatosLocalesAntiguos() {
  CLAVES_LOCALES_ANTIGUAS.forEach((clave) => localStorage.removeItem('mercadillo-' + clave));
}

function vieneDeRecuperacion() {
  return new URLSearchParams(location.hash.slice(1)).get('type') === 'recovery';
}

function escucharCambiosDeSesion() {
  baseDatos.auth.onAuthStateChange((evento) => {
    if (evento === 'PASSWORD_RECOVERY') setTimeout(() => irA('recuperar'), 0);
    if (evento === 'SIGNED_OUT') {
      reiniciarDatosCuenta();
      setTimeout(() => mostrarPagina(), 0);
    }
  });
}

async function conectarTienda() {
  const recuperando = vieneDeRecuperacion();
  crearClienteSupabase();
  reiniciarDatosCuenta();
  borrarDatosLocalesAntiguos();
  await cargarCatalogoRemoto();
  const sesion = await obtenerSesion();
  if (sesion) await cargarCuentaRemota();
  if (sesion && recuperando) irA('recuperar');
  escucharCambiosDeSesion();
}

function mostrarErrorInicial(error) {
  $('#app').setAttribute('aria-busy', 'false');
  $('#app').innerHTML = `
    <div class="wrap empty" role="alert">
      <h1 class="page-title">No se pudo abrir la tienda</h1>
      <p>Comprueba tu conexión y vuelve a cargar la página.</p>
      <a class="btn" href="">Volver a cargar</a>
    </div>
  `;
  console.error(error);
}

async function iniciarAplicacion() {
  try {
    await Promise.all([cargarPlantillas(), conectarTienda()]);
    mostrarPagina();
    document.documentElement.dataset.conexion = 'lista';
  } catch (error) {
    mostrarErrorInicial(error);
  }
}

iniciarAplicacion();
