const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const { PUBLICA } = require('./cargar-aplicacion.cjs');
const generarPaginas = require('./generar-paginas.cjs');

const SALIDA = path.resolve(__dirname, '../dist');

function copiarRecursosPublicos() {
  fs.rmSync(SALIDA, { recursive: true, force: true });
  fs.cpSync(PUBLICA, SALIDA, { recursive: true });
}

function empaquetarSupabase() {
  esbuild.buildSync({
    entryPoints: [path.join(__dirname, 'sdk.js')], bundle: true, minify: true, platform: 'browser', format: 'iife',
    outfile: path.join(SALIDA, 'app/vendor/supabase-sdk.js'),
  });
}

async function compilar() {
  copiarRecursosPublicos();
  empaquetarSupabase();
  await generarPaginas(SALIDA);
}

compilar().catch((error) => { console.error(error); process.exitCode = 1; });
