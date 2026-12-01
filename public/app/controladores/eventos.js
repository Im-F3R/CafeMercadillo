'use strict';

// Despachador central: asocia cada data-action / data-form con su controlador.

const acciones = {
  menu: alternarMenu,
  filters: alternarFiltros,
  'clear-filters': limpiarFiltros,
  'reset-catalog': limpiarFiltros,
  page: cambiarPagina,
  subcategory: cambiarSubcategoria,
  'product-tab': seleccionarPestanaProducto,
  gallery: mostrarFotografiaGaleria,
  review: abrirOpinion,
  favorite: favoritoRemoto,
  add: agregarDesdeTarjeta,
  'add-detail': agregarDesdeDetalle,
  quantity: cambiarCantidad,
  'remove-cart': eliminarDelCarrito,
  'auth-tab': cambiarPestanaAcceso,
  recover: recuperarContrasena,
  logout: salirDeCuenta,
  'new-address': nuevaDireccion,
  'edit-address': editarDireccion,
  'delete-address': eliminarDireccion,
  'order-filter': filtrarPedidos,
  'help-category': filtrarAyuda,
  'help-clear': restablecerAyuda,
};

const formularios = {
  search: buscarProductos,
  auth: accesoRemoto,
  password: guardarNuevaContrasena,
  profile: guardarPerfil,
  address: guardarDireccion,
  checkout: pedidoRemoto,
  tracking: consultarPedido,
  review: guardarOpinion,
  contact: enviarContacto,
  'help-search': buscarAyuda,
};

const CAMBIOS_POR_ID = {
  presentation: actualizarSeleccion,
  weight: actualizarSeleccion,
  grind: actualizarSeleccion,
  'product-qty': actualizarSeleccion,
  province: (control) => actualizarCiudades(control.value),
  'checkout-address': (control) => cargarDireccionCompra(control.value),
  sort: cambiarOrden,
};

function informarError(error, predeterminado) {
  const mensaje = error?.message || predeterminado;
  mostrarMensaje(mensaje);
  anunciar(mensaje);
}

function saltarAContenido(evento) {
  if (!evento.target.closest('a[href="#app"]')) return false;
  evento.preventDefault();
  enfocar($('#app'));
  $('#app').scrollIntoView();
  return true;
}

function reiniciarAyudaEnPagina(evento) {
  if (!evento.target.closest('a[href="ayuda.html"]') || obtenerRuta().name !== 'ayuda') return false;
  evento.preventDefault();
  history.replaceState(null, '', 'ayuda.html');
  restablecerAyuda();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  return true;
}

async function ejecutarAccion(boton) {
  boton.disabled = true;
  try { await acciones[boton.dataset.action](boton); }
  catch (error) { informarError(error, 'No se pudo completar la operación'); }
  finally { if (boton.isConnected) boton.disabled = false; }
}

async function manejarClick(evento) {
  if (saltarAContenido(evento) || reiniciarAyudaEnPagina(evento)) return;
  const boton = evento.target.closest('[data-action]');
  if (boton && acciones[boton.dataset.action] && !boton.disabled) await ejecutarAccion(boton);
}

function manejarEntrada(evento) {
  const control = evento.target;
  if (control.type === 'tel') control.value = control.value.replace(/[^0-9]/g, '').slice(0, 10);
  formatearCampoTarjeta(control);
  limpiarErrorControl(control);
  if (control.id === 'product-qty') actualizarSeleccion();
}

function manejarCambio(evento) {
  const control = evento.target;
  limpiarErrorControl(control);
  CAMBIOS_POR_ID[control.id]?.(control);
  if (control.name === 'payment') actualizarMetodoPago();
  if (control.dataset.filter) aplicarFiltro(control);
}

function bloquearEnvio(formulario, bloqueado) {
  const enviar = formulario.querySelector('[type="submit"], button:not([type])');
  if (bloqueado) formulario.dataset.enviando = 'true';
  else delete formulario.dataset.enviando;
  if (enviar?.isConnected) enviar.disabled = bloqueado;
}

async function enviarFormulario(formulario, accion) {
  const datos = Object.fromEntries(new FormData(formulario));
  bloquearEnvio(formulario, true);
  try { await accion(datos, formulario); }
  catch (error) { informarError(error, 'No se pudo completar la operación. Inténtalo de nuevo.'); }
  finally { bloquearEnvio(formulario, false); }
}

async function manejarFormulario(evento) {
  const formulario = evento.target;
  const accion = formularios[formulario.dataset.form];
  if (!accion) return;
  evento.preventDefault();
  if (formulario.dataset.enviando || !validarFormulario(formulario)) return;
  await enviarFormulario(formulario, accion);
}

function registrarEventos() {
  document.addEventListener('click', manejarClick);
  document.addEventListener('input', manejarEntrada);
  document.addEventListener('change', manejarCambio);
  document.addEventListener('submit', manejarFormulario);
  document.addEventListener('keydown', manejarTecladoPestanas);
  document.addEventListener('focusin', actualizarPasoCheckout);
}

registrarEventos();
