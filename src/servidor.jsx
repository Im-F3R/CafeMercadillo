// Entrada usada solo en la compilación: dibuja cada página con React en el servidor (prerender).
import { renderToString } from 'react-dom/server';
import { App, tituloDocumento } from './vistas/App.jsx';
import { PAGINAS } from './configuracion.js';
import { urlPagina } from './modelos/rutas.js';
import { crearClienteSupabase } from './modelos/supabase.js';
import { cargarCatalogoRemoto, datosCatalogo } from './modelos/catalogo.js';

export { PAGINAS, urlPagina, tituloDocumento, datosCatalogo };

export async function prepararCatalogo() {
  crearClienteSupabase({ auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  await cargarCatalogoRemoto();
}

export function renderizarPagina(nombre, anio) {
  const ruta = { name: nombre, params: new URLSearchParams() };
  return renderToString(<App ruta={ruta} anio={anio} />);
}
