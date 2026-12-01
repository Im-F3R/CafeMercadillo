// Empaqueta la prueba de interfaz (JSX) con esbuild y la ejecuta en Node con JSDOM.
const path = require('node:path');
const { RAIZ, CACHE, compilarParaNode } = require('../scripts/compilar-react.cjs');

async function ejecutar() {
  const salida = path.join(CACHE, 'interfaz.prueba.cjs');
  await compilarParaNode(path.join(RAIZ, 'tests/interfaz.prueba.jsx'), salida, false);
  await require(salida).probar();
}

ejecutar().catch((error) => { console.error(error); process.exit(1); });
