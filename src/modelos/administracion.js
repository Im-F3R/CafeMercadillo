// Peticiones a la API Express de administración (servidor/). El token es el de la sesión de Supabase.
import { obtenerBaseDatos } from './supabase.js';

export class ErrorApi extends Error {
  constructor(mensaje, detalles) {
    super(mensaje);
    if (detalles) this.detalles = detalles;
  }
}

const MENSAJES_ESTADO = {
  401: 'Tu sesión expiró. Vuelve a iniciar sesión.',
  403: 'Esta sección es solo para administradores.',
  404: 'No encontramos ese producto.',
};

async function tokenDeSesion() {
  const { data } = await obtenerBaseDatos().auth.getSession();
  if (!data?.session?.access_token) throw new ErrorApi(MENSAJES_ESTADO[401]);
  return data.session.access_token;
}

async function leerRespuesta(respuesta) {
  try { return await respuesta.json(); } catch { return {}; }
}

async function pedirApi(metodo, ruta, cuerpo) {
  const respuesta = await window.fetch(ruta, {
    method: metodo,
    headers: { Authorization: `Bearer ${await tokenDeSesion()}`, 'Content-Type': 'application/json' },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  const datos = await leerRespuesta(respuesta);
  if (!respuesta.ok) {
    throw new ErrorApi(datos.error || MENSAJES_ESTADO[respuesta.status] || 'No se pudo completar la operación. Inténtalo de nuevo.', datos.detalles);
  }
  return datos;
}

export const listarProductosAdmin = () => pedirApi('GET', '/api/admin/productos');

export const crearProductoAdmin = (producto) => pedirApi('POST', '/api/admin/productos', producto);

export const actualizarPresentacionAdmin = (codigo, cambios) => pedirApi('PATCH', `/api/admin/presentaciones/${encodeURIComponent(codigo)}`, cambios);

export const eliminarProductoAdmin = (codigo) => pedirApi('DELETE', `/api/admin/productos/${encodeURIComponent(codigo)}`);

export const cambiarEstadoProductoAdmin = (codigo, activo) => pedirApi('PATCH', `/api/admin/productos/${encodeURIComponent(codigo)}/estado`, { activo });
