// Prerender: React dibuja cada página en la compilación y el navegador la hidrata después.
const fs = require('node:fs');
const path = require('node:path');
const { RAIZ, CACHE, compilarParaNode } = require('./compilar-react.cjs');

const MARCADOR_RAIZ = '<div id="root"></div>';

function escaparJson(datos) {
  return JSON.stringify(datos).replace(/</g, '\\u003c');
}

async function cargarRenderizador() {
  const archivo = path.join(CACHE, 'servidor.cjs');
  await compilarParaNode(path.join(RAIZ, 'src/servidor.jsx'), archivo);
  return require(archivo);
}

function componerDocumento(plantilla, { nombre, contenido, datos, titulo }) {
  return plantilla
    .replace(/<title>.*<\/title>/, `<title>${titulo}</title>`)
    .replace('<html lang="es">', `<html lang="es" data-pagina="${nombre}">`)
    .replace(MARCADOR_RAIZ, `<div id="root">${contenido}</div>\n    <script id="datos-iniciales" type="application/json">${escaparJson(datos)}</script>`);
}

module.exports = async function generarPaginas(salida) {
  const renderizador = await cargarRenderizador();
  await renderizador.prepararCatalogo();
  const plantilla = fs.readFileSync(path.join(RAIZ, 'public/index.html'), 'utf8');
  const anio = new Date().getFullYear();
  const datos = { catalogo: renderizador.datosCatalogo(), anio };
  const rutas = Object.keys(renderizador.PAGINAS);
  for (const nombre of rutas) {
    const contenido = renderizador.renderizarPagina(nombre, anio);
    const documento = componerDocumento(plantilla, { nombre, contenido, datos, titulo: renderizador.tituloDocumento(nombre) });
    fs.writeFileSync(path.join(salida, renderizador.urlPagina(nombre)), documento);
  }
  console.log(`${rutas.length} páginas HTML prerenderizadas con React.`);
};
