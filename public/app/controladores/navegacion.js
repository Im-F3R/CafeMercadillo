'use strict';

const VISTAS = {
  inicio: mostrarInicio,
  tienda: mostrarCatalogo,
  categoria: mostrarCatalogo,
  busqueda: mostrarCatalogo,
  producto: (ruta) => mostrarProducto(ruta.params.get('id') || 1),
  carrito: mostrarCarrito,
  checkout: mostrarPago,
  confirmacion: mostrarConfirmacion,
  login: mostrarAcceso,
  recuperar: mostrarRecuperacion,
  cuenta: () => mostrarCuenta(false),
  direcciones: () => mostrarCuenta(true),
  pedidos: mostrarPedidos,
  seguimiento: mostrarSeguimiento,
  favoritos: mostrarFavoritos,
  nosotros: mostrarNosotros,
  ayuda: mostrarAyuda,
};

function irA(ruta) {
  location.assign(urlPagina(ruta));
}

function renderizarVista(ruta) {
  const vista = VISTAS[ruta.name] || mostrarInicio;
  $('#app').innerHTML = vista(ruta);
}

function actualizarTitulo(ruta) {
  document.title = (PAGINAS[ruta.name] || PAGINAS.inicio) + ' | Café Mercadillo';
}

function sincronizarVista() {
  actualizarSeleccion();
  actualizarMetodoPago();
  actualizarCategoriasAyuda();
  prepararAccesibilidad();
  actualizarResumenAyuda();
  cargarOpinionesRemotas();
}

function mostrarPagina(conservarFoco = true) {
  const focoAnterior = conservarFoco ? capturarFoco() : null;
  const ruta = obtenerRuta();
  mostrarEncabezado();
  mostrarPie();
  renderizarVista(ruta);
  sincronizarVista();
  restaurarFoco(focoAnterior);
  $('#app').setAttribute('aria-busy', 'false');
  actualizarTitulo(ruta);
}

function cambiarRuta() {
  if (location.hash === '#app') { enfocar($('#app')); return; }
  reiniciarNavegacion();
  mostrarPagina(false);
  enfocarTitulo();
  window.scrollTo(0, 0);
}

function rutaActualCompleta() {
  return obtenerRuta().name + (location.search || '');
}

// Guarda a dónde volver y lo pendiente (carrito o favorito) antes de pedir acceso.
function solicitarSesion(destino, lineaCarrito) {
  if (profile) return true;
  returnTo = destino || rutaActualCompleta();
  sessionStorage.setItem('mercadillo-retorno', returnTo);
  guardarPendiente('carrito-pendiente', lineaCarrito || null);
  guardarPendiente('favorito-pendiente', favoritoPendiente);
  irA('login');
  mostrarMensaje('Inicia sesión para continuar');
  return false;
}
