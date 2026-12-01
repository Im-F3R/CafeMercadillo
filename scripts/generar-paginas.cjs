const fs = require('node:fs');
const path = require('node:path');
const { createClient } = require('@supabase/supabase-js');
const { cargarAplicacion } = require('./cargar-aplicacion.cjs');

const OPCIONES_SIN_SESION = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

function escribirPagina(app, salida, ruta) {
  const archivo = app.ejecutar('urlPagina')(ruta);
  app.ventana.history.replaceState(null, '', archivo);
  app.ejecutar('mostrarPagina(false)');
  app.ventana.document.documentElement.setAttribute('data-pagina', ruta);
  fs.writeFileSync(path.join(salida, archivo), app.pagina.serialize());
}

module.exports = async function generarPaginas(salida) {
  const app = cargarAplicacion({ url: 'https://cafe-mercadillo.vercel.app/', supabase: { createClient } });
  app.ejecutar('crearClienteSupabase')(OPCIONES_SIN_SESION);
  await app.ejecutar('cargarCatalogoRemoto()');
  app.ejecutar('cargarOpinionesRemotas = async () => {};');
  const rutas = Object.keys(app.ejecutar('PAGINAS'));
  rutas.forEach((ruta) => escribirPagina(app, salida, ruta));
  app.ventana.close();
  console.log(`${rutas.length} documentos HTML independientes generados con contenido inicial.`);
};
