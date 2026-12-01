const fs = require('node:fs');
const path = require('node:path');
const { RAIZ, compilarNavegador } = require('./compilar-react.cjs');
const generarPaginas = require('./generar-paginas.cjs');

const SALIDA = path.join(RAIZ, 'dist');

function copiarRecursosPublicos() {
  fs.rmSync(SALIDA, { recursive: true, force: true });
  fs.cpSync(path.join(RAIZ, 'public'), SALIDA, { recursive: true });
}

async function compilar() {
  copiarRecursosPublicos();
  await compilarNavegador(SALIDA);
  await generarPaginas(SALIDA);
}

compilar().catch((error) => { console.error(error); process.exitCode = 1; });
