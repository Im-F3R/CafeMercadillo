import { estado, actualizarEstado } from '../modelos/estado.js';

let temporizadorMensaje;
let temporizadorAnuncio;

export function mostrarMensaje(texto) {
  clearTimeout(temporizadorMensaje);
  actualizarEstado({ mensaje: { texto, visible: true, id: estado.mensaje.id + 1 } });
  temporizadorMensaje = setTimeout(() => actualizarEstado({ mensaje: { ...estado.mensaje, visible: false } }), 4000);
}

// Región viva para lectores de pantalla: se vacía y se rellena para que el anuncio se repita.
export function anunciar(texto) {
  clearTimeout(temporizadorAnuncio);
  actualizarEstado({ anuncio: '' });
  temporizadorAnuncio = setTimeout(() => actualizarEstado({ anuncio: texto }), 60);
}

export function enfocar(elemento, mantenerPosicion = true) {
  if (!elemento) return;
  if (!elemento.matches?.('a, button, input, select, textarea, [tabindex]')) elemento.setAttribute('tabindex', '-1');
  elemento.focus?.({ preventScroll: mantenerPosicion });
}

// Error asociado a un campo concreto del formulario (se muestra junto al control).
export class ErrorCampo extends Error {
  constructor(campo, mensaje) {
    super(mensaje);
    this.campo = campo;
  }
}
