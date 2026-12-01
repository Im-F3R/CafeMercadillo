import { actualizarEstado } from '../modelos/estado.js';
import { faqs } from '../modelos/datos-locales.js';
import { mostrarMensaje } from './mensajes.js';

function preguntaCoincide([categoria, titulo, respuesta], consulta, filtro) {
  return (!filtro || categoria === filtro) && `${titulo} ${respuesta}`.toLowerCase().includes(consulta.toLowerCase());
}

export function filtrarPreguntas(consulta, filtro) {
  return faqs.filter((faq) => preguntaCoincide(faq, consulta, filtro));
}

export function filtrarAyuda(categoria) {
  actualizarEstado({ helpCategory: categoria });
}

export function restablecerAyuda() {
  actualizarEstado({ helpCategory: '' });
}

export function enviarContacto() {
  mostrarMensaje('Mensaje de prueba registrado. No se ha enviado ningún correo.');
}
