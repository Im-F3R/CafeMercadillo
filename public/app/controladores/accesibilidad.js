'use strict';

let temporizadorAnuncio;

const CONTROLES_ENFOCABLES = 'a, button, input, select, textarea';

function anunciar(texto) {
  const region = $('#accessibility-status');
  if (!region) return;
  clearTimeout(temporizadorAnuncio);
  region.textContent = '';
  temporizadorAnuncio = setTimeout(() => { region.textContent = texto; }, 60);
}

function enfocar(elemento, mantenerPosicion = true) {
  if (!elemento) return;
  if (!elemento.matches?.(CONTROLES_ENFOCABLES + ', [tabindex]')) elemento.setAttribute('tabindex', '-1');
  elemento.focus?.({ preventScroll: mantenerPosicion });
}

function enfocarTitulo() {
  enfocar($('#app h1') || $('#app'));
}

function capturarFoco() {
  const control = document.activeElement;
  if (!control || control === document.body) return null;
  return {
    id: control.id,
    nombre: control.getAttribute('name'),
    etiqueta: control.tagName,
    accion: control.dataset.action,
    indice: control.dataset.index,
    valor: control.dataset.value,
    producto: control.dataset.id,
    filtro: control.dataset.filter,
    destino: control.getAttribute('href'),
    seleccionInicio: control.selectionStart,
    seleccionFin: control.selectionEnd,
  };
}

function coincideAccion(actual, anterior) {
  return actual.dataset.action === anterior.accion && actual.dataset.index === anterior.indice &&
    actual.dataset.value === anterior.valor && actual.dataset.id === anterior.producto;
}

function coincideControl(actual, anterior) {
  if (anterior.id) return actual.id === anterior.id;
  if (anterior.filtro) return actual.dataset.filter === anterior.filtro;
  if (anterior.nombre) return actual.name === anterior.nombre && actual.tagName === anterior.etiqueta;
  if (anterior.accion) return coincideAccion(actual, anterior);
  return Boolean(anterior.destino) && actual.getAttribute('href') === anterior.destino;
}

function buscarControlEquivalente(anterior) {
  const controles = Array.from(document.querySelectorAll(CONTROLES_ENFOCABLES));
  const control = controles.find((actual) => coincideControl(actual, anterior));
  if (control || anterior.indice === undefined) return control;
  return controles.filter((actual) => actual.dataset.action === anterior.accion).at(-1);
}

function restaurarSeleccion(control, anterior) {
  if (typeof anterior.seleccionInicio !== 'number' || !control.setSelectionRange) return;
  try { control.setSelectionRange(anterior.seleccionInicio, anterior.seleccionFin); } catch { /* controles sin selección */ }
}

function restaurarFoco(anterior) {
  if (!anterior) return;
  const control = buscarControlEquivalente(anterior);
  if (!control || control.disabled || control.closest('[hidden], .hidden')) {
    enfocarTitulo();
    return;
  }
  enfocar(control);
  restaurarSeleccion(control, anterior);
}

function actualizarPanelFiltros() {
  const panel = $('#filters');
  const boton = $('[data-action="filters"]');
  if (!panel || !boton) return;
  const abierto = filtrosAbiertos ?? window.matchMedia('(min-width: 60rem)').matches;
  panel.hidden = !abierto;
  panel.classList.toggle('open', abierto);
  boton.setAttribute('aria-expanded', String(abierto));
  $('.catalog')?.classList.toggle('filters-hidden', !abierto);
}

function marcarBotonesPresionados(selector, presionado) {
  document.querySelectorAll(selector).forEach((boton) => boton.setAttribute('aria-pressed', String(presionado(boton))));
}

function prepararAccesibilidad() {
  actualizarPanelFiltros();
  prepararFormularios();
  $('#app h1')?.setAttribute('tabindex', '-1');
  marcarBotonesPresionados('[data-action="favorite"]', (b) => favorites.includes(Number(b.dataset.id)));
  marcarBotonesPresionados('[data-action="auth-tab"]', (b) => b.dataset.value === authTab);
}
