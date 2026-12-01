// Carga el cliente (public/) en JSDOM sin iniciarlo. Lo usan la compilación y las pruebas.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');

const PUBLICA = path.resolve(__dirname, '..', 'public');
const CARPETA_PLANTILLAS = path.join(PUBLICA, 'app/vistas/plantillas');

function prepararVentana(ventana, supabase) {
  ventana.scrollTo = () => {};
  ventana.HTMLElement.prototype.scrollIntoView = () => {};
  ventana.matchMedia = () => ({ matches: true });
  ventana.supabase = supabase;
}

function scriptsDeAplicacion(documento) {
  return [...documento.querySelectorAll('script[src]')]
    .map((script) => script.getAttribute('src'))
    .filter((archivo) => !archivo.includes('/vendor/'));
}

function ejecutarScripts(documento, ejecutar) {
  for (const archivo of scriptsDeAplicacion(documento)) {
    const codigo = fs.readFileSync(path.join(PUBLICA, archivo), 'utf8').replace(/iniciarAplicacion\(\);\s*$/, '');
    ejecutar(codigo, archivo);
  }
}

function cargarPlantillas(ejecutar) {
  for (const archivo of fs.readdirSync(CARPETA_PLANTILLAS)) {
    const contenido = fs.readFileSync(path.join(CARPETA_PLANTILLAS, archivo), 'utf8');
    ejecutar(`plantillas.set(${JSON.stringify(archivo.slice(0, -5))}, ${JSON.stringify(contenido)})`);
  }
}

function cargarAplicacion({ url, supabase, antesDeEjecutar = () => {} }) {
  const pagina = new JSDOM(fs.readFileSync(path.join(PUBLICA, 'index.html'), 'utf8'), { url, runScripts: 'outside-only', pretendToBeVisual: true });
  prepararVentana(pagina.window, supabase);
  antesDeEjecutar(pagina.window);
  const contexto = pagina.getInternalVMContext();
  const ejecutar = (codigo, archivo = 'evaluacion') => vm.runInContext(codigo, contexto, { filename: archivo });
  ejecutarScripts(pagina.window.document, ejecutar);
  cargarPlantillas(ejecutar);
  return { pagina, ventana: pagina.window, ejecutar };
}

module.exports = { cargarAplicacion, PUBLICA };
