import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './vistas/App.jsx';
import { obtenerRuta } from './modelos/rutas.js';
import { restaurarCatalogo } from './modelos/catalogo.js';
import { conectarTienda } from './controladores/sesion.js';
import { mostrarMensaje } from './controladores/mensajes.js';

function leerDatosIniciales() {
  const nodo = document.getElementById('datos-iniciales');
  return nodo ? JSON.parse(nodo.textContent) : { catalogo: null, anio: new Date().getFullYear() };
}

// El prerender se hace sin parámetros de URL: solo se hidrata si la dirección coincide con lo prerenderizado.
function montar(aplicacion) {
  const raiz = document.getElementById('root');
  if (window.location.search) createRoot(raiz).render(aplicacion);
  else hydrateRoot(raiz, aplicacion);
}

function iniciar() {
  const datos = leerDatosIniciales();
  if (datos.catalogo) restaurarCatalogo(datos.catalogo);
  conectarTienda().catch((error) => {
    console.error(error);
    mostrarMensaje('No se pudo conectar con la tienda. Comprueba tu conexión y vuelve a cargar la página.');
  });
  montar(<App ruta={obtenerRuta()} anio={datos.anio} />);
  document.documentElement.dataset.conexion = 'lista';
}

iniciar();
