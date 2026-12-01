// Empaqueta la aplicación React con esbuild: una versión para el navegador y otra para el prerender en Node.
const path = require('node:path');
const esbuild = require('esbuild');

const RAIZ = path.resolve(__dirname, '..');

const OPCIONES_COMUNES = {
  bundle: true,
  jsx: 'automatic',
  loader: { '.js': 'jsx' },
  logLevel: 'warning',
};

function compilarNavegador(salida) {
  return esbuild.build({
    ...OPCIONES_COMUNES,
    entryPoints: [path.join(RAIZ, 'src/main.jsx')],
    outfile: path.join(salida, 'app/app.js'),
    platform: 'browser',
    format: 'iife',
    minify: true,
    sourcemap: true,
    target: ['es2020'],
    define: { 'process.env.NODE_ENV': '"production"' },
  });
}

function compilarParaNode(entrada, salida, produccion = true) {
  return esbuild.build({
    ...OPCIONES_COMUNES,
    entryPoints: [entrada],
    outfile: salida,
    platform: 'node',
    format: 'cjs',
    packages: 'external',
    define: produccion ? { 'process.env.NODE_ENV': '"production"' } : {},
  });
}

// Los paquetes de node_modules quedan externos, así que la salida debe vivir dentro del proyecto.
const CACHE = path.join(RAIZ, '.cache');

module.exports = { RAIZ, CACHE, compilarNavegador, compilarParaNode };
