import { estado } from '../modelos/estado.js';
import {
  crearIncidencia, responderComoCliente, atenderIncidencia, abrirIncidencia, cambiarRol,
  cargarResumenSoporte, procesarAvisosPendientes,
} from '../modelos/soporte.js';
import { SOPORTE } from '../configuracion.js';
import { anunciar, mostrarMensaje, ErrorCampo } from './mensajes.js';
import { solicitarSesion } from './navegacion.js';

export function nuevaSolicitud() {
  return crypto.randomUUID();
}

export function pedirAccesoParaSoporte() {
  solicitarSesion('ayuda');
}

function comprobarDescripcion(descripcion) {
  if (descripcion.trim().length < 10) throw new ErrorCampo('descripcion', 'Describe el problema con al menos 10 caracteres.');
}

function comprobarCategoria(categoria) {
  if (!SOPORTE.categorias.includes(categoria)) throw new ErrorCampo('categoria', 'Selecciona una categoría.');
}

export async function enviarConsulta(datos, solicitud) {
  if (!solicitarSesion('ayuda')) return null;
  comprobarCategoria(datos.categoria);
  comprobarDescripcion(datos.descripcion);
  const numero = await crearIncidencia({ solicitud, asunto: datos.asunto.trim(), categoria: datos.categoria, descripcion: datos.descripcion.trim() });
  procesarAvisosPendientes();
  mostrarMensaje(`Recibimos tu consulta ${numero}. Te avisaremos por correo cuando soporte responda.`);
  anunciar(`Consulta ${numero} registrada.`);
  return numero;
}

export async function verIncidencia(numero) {
  const incidencia = await abrirIncidencia(numero);
  cargarResumenSoporte();
  return incidencia;
}

export async function responderIncidencia(numero, datos, solicitud) {
  const incidencia = await responderComoCliente({ solicitud, numero, texto: datos.texto.trim() });
  procesarAvisosPendientes();
  mostrarMensaje('Mensaje enviado a soporte');
  return incidencia;
}

function comprobarAtencion(datos, estadoActual) {
  if (!datos.texto.trim() && datos.estado === estadoActual) {
    throw new ErrorCampo('texto', 'Escribe una respuesta o cambia el estado de la incidencia.');
  }
}

export async function atender(incidencia, datos, solicitud) {
  comprobarAtencion(datos, incidencia.estado);
  const actualizada = await atenderIncidencia({ solicitud, numero: incidencia.numero, texto: datos.texto.trim(), estado: datos.estado });
  if (datos.texto.trim()) procesarAvisosPendientes();
  cargarResumenSoporte();
  mostrarMensaje(datos.texto.trim() ? 'Respuesta enviada. El cliente recibirá un aviso por correo.' : `Estado actualizado: ${actualizada.estado}`);
  return actualizada;
}

export async function gestionarRol(datos, conceder) {
  if (!datos.correo?.trim()) throw new ErrorCampo('correo', 'Escribe el correo de la cuenta.');
  const equipo = await cambiarRol({ correo: datos.correo.trim(), rol: datos.rol, conceder });
  const accion = conceder ? 'asignado a' : 'retirado de';
  mostrarMensaje(`Rol ${datos.rol} ${accion} ${datos.correo.trim()}`);
  if (estado.profile?.email.toLowerCase() === datos.correo.trim().toLowerCase()) cargarResumenSoporte();
  return equipo;
}
