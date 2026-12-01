import { TIENDA } from '../configuracion.js';
import { estado } from './estado.js';

const COMPARADORES_ORDEN = {
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function contextoCatalogo(ruta) {
  return {
    ruta,
    categoria: ruta.name === 'categoria' ? ruta.params.get('tipo') || 'Café' : '',
    consulta: ruta.name === 'busqueda' ? ruta.params.get('q') || '' : '',
  };
}

function coincideBusqueda(producto, consulta) {
  return !consulta || `${producto.name} ${producto.category} ${producto.origin}`.toLowerCase().includes(consulta.toLowerCase());
}

function cumpleFiltros(producto, filters) {
  return (!filters.category || producto.category === filters.category) &&
    producto.price <= filters.price &&
    (!filters.presentation || producto.presentation === filters.presentation) &&
    (!filters.origin || producto.origin === filters.origin) &&
    (!filters.roast || producto.roast === filters.roast) &&
    (!filters.weight || producto.category === 'Café') &&
    (!filters.stock || producto.stock);
}

export function filtrarCatalogo({ categoria, consulta }) {
  return estado.products.filter((p) => (!categoria || p.category === categoria) && coincideBusqueda(p, consulta) && cumpleFiltros(p, estado.filters));
}

export function ordenarCatalogo(productos) {
  const comparar = COMPARADORES_ORDEN[estado.sort];
  return comparar ? [...productos].sort(comparar) : productos;
}

export function resultadosCatalogo(ruta) {
  return ordenarCatalogo(filtrarCatalogo(contextoCatalogo(ruta)));
}

export function totalPaginas(cantidad) {
  return Math.max(1, Math.ceil(cantidad / TIENDA.productosPorPagina));
}

export function productosDePagina(productos, pagina) {
  const inicio = (pagina - 1) * TIENDA.productosPorPagina;
  return productos.slice(inicio, inicio + TIENDA.productosPorPagina);
}
