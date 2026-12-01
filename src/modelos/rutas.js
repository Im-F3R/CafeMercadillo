import { PAGINAS } from '../configuracion.js';

export function nombreDeArchivo(pathname) {
  const archivo = pathname.split('/').pop().replace(/\.html$/, '');
  return !archivo || archivo === 'index' ? 'inicio' : archivo;
}

export function obtenerRuta(ubicacion = window.location) {
  return { name: nombreDeArchivo(ubicacion.pathname), params: new URLSearchParams(ubicacion.search) };
}

export function archivoDePagina(nombre) {
  if (!(nombre in PAGINAS) || nombre === 'inicio') return 'index';
  return nombre;
}

export function urlPagina(ruta) {
  const [nombre, consulta] = ruta.split('?');
  return archivoDePagina(nombre) + '.html' + (consulta ? '?' + consulta : '');
}
