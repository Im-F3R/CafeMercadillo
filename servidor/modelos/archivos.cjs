const fs = require('node:fs/promises');
const path = require('node:path');
const { carpetaPublica, tiposContenido } = require('../configuracion.cjs');

// Solo se sirven rutas con caracteres seguros y extensiones conocidas dentro de dist.
const RUTA_SEGURA = /^[A-Za-z0-9_\-/]+\.[a-z0-9]+$/;

function rutaSolicitada(url) {
  const nombre = decodeURIComponent(new URL(url, 'http://localhost').pathname).slice(1);
  return nombre || 'index.html';
}

function tipoDeArchivo(nombre) {
  return tiposContenido[path.extname(nombre).toLowerCase()] || null;
}

function resolverArchivo(nombre) {
  if (!RUTA_SEGURA.test(nombre) || nombre.includes('..') || !tipoDeArchivo(nombre)) return null;
  const absoluta = path.join(carpetaPublica, nombre);
  return absoluta.startsWith(carpetaPublica + path.sep) ? absoluta : null;
}

async function leerArchivo(absoluta) {
  try { return await fs.readFile(absoluta); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

module.exports = { rutaSolicitada, tipoDeArchivo, resolverArchivo, leerArchivo };
