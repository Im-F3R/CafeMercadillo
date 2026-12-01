import { createClient } from '@supabase/supabase-js';
import { configuracionSupabase } from '../configuracion.js';

let baseDatos = null;
let fabricaCliente = createClient;

const MENSAJE_SERVICIO_GENERICO = 'No se pudo completar la operación. Revisa tu conexión e inténtalo nuevamente.';

// Errores lanzados por las funciones de PostgreSQL (raise exception) ya están en español.
const CODIGO_ERROR_PROPIO = 'P0001';

// Permite a las pruebas sustituir el cliente real por uno simulado.
export function establecerFabricaCliente(fabrica) {
  fabricaCliente = fabrica;
}

export function crearClienteSupabase(opciones) {
  baseDatos = fabricaCliente(configuracionSupabase.url, configuracionSupabase.clave, opciones);
  return baseDatos;
}

export const obtenerBaseDatos = () => baseDatos;

export function traducirErrorServicio(error, mensajes = {}) {
  if (mensajes[error?.code]) return mensajes[error.code];
  if (error?.code === CODIGO_ERROR_PROPIO && error.message) return error.message;
  if (error?.status === 429) return mensajes.over_request_rate_limit || 'Has realizado demasiados intentos. Espera un minuto y vuelve a intentarlo.';
  return mensajes.predeterminado || MENSAJE_SERVICIO_GENERICO;
}

export async function resultadoConsulta(consulta) {
  const { data, error } = await consulta;
  if (error) throw new Error(traducirErrorServicio(error));
  return data;
}
