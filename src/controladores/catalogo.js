import { estado, actualizarEstado, crearFiltrosIniciales } from '../modelos/estado.js';
import { obtenerRuta } from '../modelos/rutas.js';
import { resultadosCatalogo, totalPaginas } from '../modelos/filtros.js';
import { anunciar } from './mensajes.js';
import { irA } from './navegacion.js';

const BUSQUEDAS_SUBCATEGORIA = { Especial: 'especial', Packs: 'Pack' };

export function anunciarCatalogo() {
  const cantidad = resultadosCatalogo(obtenerRuta()).length;
  const pagina = Math.min(estado.page, totalPaginas(cantidad));
  anunciar(`${cantidad} productos encontrados. Página ${pagina}.`);
}

function refrescarCatalogo(cambios) {
  actualizarEstado(cambios);
  anunciarCatalogo();
}

export function alternarFiltros(abiertoActual) {
  actualizarEstado({ filtrosAbiertos: !abiertoActual });
}

export function limpiarFiltros(reiniciarCatalogo = false) {
  if (reiniciarCatalogo) { irA('tienda'); return; }
  refrescarCatalogo({ filters: crearFiltrosIniciales(), page: 1 });
}

export function cambiarPagina(pagina) {
  refrescarCatalogo({ page: pagina });
  window.scrollTo({ top: 200, behavior: 'smooth' });
}

export function cambiarSubcategoria(categoria) {
  if (BUSQUEDAS_SUBCATEGORIA[categoria]) {
    irA('busqueda?q=' + encodeURIComponent(BUSQUEDAS_SUBCATEGORIA[categoria]));
    return;
  }
  const presentation = estado.filters.presentation === categoria ? '' : categoria;
  refrescarCatalogo({ filters: { ...estado.filters, presentation }, page: 1 });
}

export function valorDeFiltro(nombre, control) {
  if (nombre === 'stock') return control.checked;
  if (nombre === 'price') return Number(control.value);
  return control.value;
}

export function aplicarFiltro(nombre, valor) {
  refrescarCatalogo({ filters: { ...estado.filters, [nombre]: valor }, page: 1 });
}

export function cambiarOrden(valor) {
  refrescarCatalogo({ sort: valor, page: 1 });
}

export function buscarProductos(datos) {
  irA('busqueda?q=' + encodeURIComponent(datos.q.trim()));
}
