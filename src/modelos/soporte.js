// Acceso a las funciones de soporte en Supabase. Toda la autorización se comprueba en el servidor.
import { SOPORTE } from '../configuracion.js';
import { estado, actualizarEstado } from './estado.js';
import { obtenerBaseDatos, resultadoConsulta } from './supabase.js';

const SIN_SOPORTE = { roles: [], sinLeerCliente: 0, sinLeerSoporte: 0 };

const llamar = (funcion, parametros) => resultadoConsulta(obtenerBaseDatos().rpc(funcion, parametros));

function resumenVista(datos) {
  return {
    roles: datos?.roles || [],
    sinLeerCliente: Number(datos?.sin_leer_cliente || 0),
    sinLeerSoporte: Number(datos?.sin_leer_soporte || 0),
  };
}

export function incidenciaVista(i) {
  return {
    numero: i.numero, asunto: i.asunto, categoria: i.categoria, estado: i.estado,
    nombre: i.nombre, correo: i.correo, creada: i.creada, actualizada: i.actualizada,
    sinLeer: Boolean(i.sin_leer), vista: i.vista || null,
    mensajes: (i.mensajes || []).map((m) => ({ autor: m.autor, texto: m.texto, creado: m.creado })),
  };
}

export const esTecnico = (roles = estado.soporte.roles) => roles.some((rol) => SOPORTE.rolesTecnicos.includes(rol));

export const esAdministrador = (roles = estado.soporte.roles) => roles.includes('ADMIN');

// Si la migración de soporte aún no está aplicada, la tienda sigue funcionando sin estas secciones.
export async function cargarResumenSoporte() {
  try {
    actualizarEstado({ soporte: resumenVista(await llamar('soporte_resumen')) });
  } catch (error) {
    console.warn('Soporte no disponible:', error.message);
    actualizarEstado({ soporte: SIN_SOPORTE });
  }
}

export async function crearIncidencia({ solicitud, asunto, categoria, descripcion }) {
  return (await llamar('soporte_crear_incidencia', { p_datos: { solicitud, asunto, categoria, descripcion } })).numero;
}

export async function misIncidencias() {
  return (await llamar('soporte_mis_incidencias')).map(incidenciaVista);
}

export async function abrirIncidencia(numero) {
  return incidenciaVista(await llamar('soporte_incidencia', { p_numero: numero }));
}

export async function responderComoCliente({ solicitud, numero, texto }) {
  return incidenciaVista(await llamar('soporte_responder_cliente', { p_datos: { solicitud, numero, texto } }));
}

export async function bandejaSoporte(filtro = '') {
  const datos = await llamar('soporte_bandeja', { p_filtro: filtro });
  return { incidencias: datos.incidencias.map(incidenciaVista), resumen: datos.resumen };
}

export async function atenderIncidencia({ solicitud, numero, texto, estado: nuevoEstado }) {
  return incidenciaVista(await llamar('soporte_atender', { p_datos: { solicitud, numero, texto, estado: nuevoEstado } }));
}

function equipoVista(datos) {
  return {
    miembros: datos.miembros.map((m) => ({ codigo: m.codigo, nombre: m.nombre, correo: m.correo, roles: m.roles })),
    auditoria: datos.auditoria.map((a) => ({ usuario: a.usuario, rol: a.rol, concedido: a.concedido, creada: a.creada })),
  };
}

export async function equipoSoporte() {
  return equipoVista(await llamar('soporte_equipo'));
}

export async function cambiarRol({ correo, rol, conceder }) {
  return equipoVista(await llamar('soporte_cambiar_rol', { p_correo: correo, p_rol: rol, p_conceder: conceder }));
}

// Pide a la Edge Function que envíe los correos pendientes. Si falla, la cola los reintenta después.
export async function procesarAvisosPendientes() {
  try {
    const { error } = await obtenerBaseDatos().functions.invoke(SOPORTE.funcionCorreo, { body: {} });
    if (error) throw error;
  } catch (error) {
    console.warn('Los avisos por correo quedaron en cola:', error?.message || error);
  }
}
