'use strict';

function nombreArchivoActual() {
  return location.pathname.split('/').pop().replace(/\.html$/, '');
}

function obtenerRuta() {
  const archivo = nombreArchivoActual();
  const nombre = !archivo || archivo === 'index' ? 'inicio' : archivo;
  return { name: nombre, params: new URLSearchParams(location.search) };
}

function archivoDePagina(nombre) {
  if (!(nombre in PAGINAS) || nombre === 'inicio') return 'index';
  return nombre;
}

function urlPagina(ruta) {
  const [nombre, consulta] = ruta.split('?');
  return archivoDePagina(nombre) + '.html' + (consulta ? '?' + consulta : '');
}
