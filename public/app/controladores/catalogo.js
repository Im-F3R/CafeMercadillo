'use strict';

const BUSQUEDAS_SUBCATEGORIA = { Especial: 'especial', Packs: 'Pack' };

function anunciarCatalogo() {
  const resultados = $('#catalog-count');
  if (resultados) anunciar(resultados.textContent.trim() + '. Página ' + page + '.');
}

function refrescarCatalogo() {
  mostrarPagina();
  anunciarCatalogo();
}

function alternarMenu(boton) {
  const navegacion = $('.navlinks');
  navegacion.classList.toggle('open');
  boton.setAttribute('aria-expanded', navegacion.classList.contains('open'));
}

function alternarFiltros() {
  filtrosAbiertos = $('#filters').hidden;
  actualizarPanelFiltros();
}

function limpiarFiltros(boton) {
  filters = crearFiltrosIniciales();
  page = 1;
  if (boton.dataset.action === 'reset-catalog') { irA('tienda'); return; }
  refrescarCatalogo();
}

function cambiarPagina(boton) {
  page = Number(boton.dataset.value);
  refrescarCatalogo();
  window.scrollTo({ top: 200, behavior: 'smooth' });
}

function cambiarSubcategoria(boton) {
  const categoria = boton.dataset.value;
  if (BUSQUEDAS_SUBCATEGORIA[categoria]) {
    irA('busqueda?q=' + encodeURIComponent(BUSQUEDAS_SUBCATEGORIA[categoria]));
    return;
  }
  filters.presentation = filters.presentation === categoria ? '' : categoria;
  page = 1;
  refrescarCatalogo();
}

function valorDeFiltro(control) {
  if (control.dataset.filter === 'stock') return control.checked;
  if (control.dataset.filter === 'price') return Number(control.value);
  return control.value;
}

function aplicarFiltro(control) {
  filters[control.dataset.filter] = valorDeFiltro(control);
  page = 1;
  refrescarCatalogo();
}

function cambiarOrden(control) {
  sort = control.value;
  page = 1;
  refrescarCatalogo();
}

function buscarProductos(datos) {
  irA('busqueda?q=' + encodeURIComponent(datos.q.trim()));
}
