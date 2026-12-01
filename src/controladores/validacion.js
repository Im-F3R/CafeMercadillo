import { errorTitular, errorNumeroTarjeta, errorVencimiento, errorCvv } from '../modelos/tarjeta.js';


export const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROLES_FORMULARIO = 'input, select, textarea';
const TIPOS_SIN_VALIDACION = ['hidden', 'submit', 'button'];

const VALIDADORES_POR_NOMBRE = {
  cardName: (control) => errorTitular(control.value),
  cardNumber: (control) => errorNumeroTarjeta(control.value),
  cardExpiry: (control) => errorVencimiento(control.value),
  cardCvv: (control) => errorCvv(control.value, control.form?.elements.cardNumber?.value),
};

const MENSAJES_OBLIGATORIOS = {
  province: 'Selecciona una provincia.',
  city: 'Selecciona una ciudad de la provincia elegida.',
};

function mensajeCampoVacio(control) {
  if (control.type === 'checkbox') return 'Marca esta casilla para continuar.';
  return MENSAJES_OBLIGATORIOS[control.name] || 'Completa este campo.';
}

function mensajeFormato(control) {
  const valor = control.value.trim();
  if (control.type === 'email' && !CORREO_VALIDO.test(valor)) return 'Ingresa un correo con formato nombre@dominio.com.';
  if (control.type === 'tel' && !/^\d{10}$/.test(valor)) return 'Ingresa exactamente 10 dígitos, sin letras ni espacios.';
  if (control.type === 'password' && valor.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
  return '';
}

export function mensajeValidacion(control) {
  if (control.validity.valueMissing) return mensajeCampoVacio(control);
  const validador = VALIDADORES_POR_NOMBRE[control.name];
  if (validador) return validador(control);
  if (control.value.trim()) {
    const formato = mensajeFormato(control);
    if (formato) return formato;
  }
  return control.validity.valid ? '' : 'Revisa el formato y los límites indicados para este campo.';
}

function debeValidarse(control) {
  return control.name && !control.disabled && !control.closest('[disabled]') && !TIPOS_SIN_VALIDACION.includes(control.type);
}

// Devuelve { nombreDelCampo: mensaje } con los errores del formulario.
export function validarFormulario(formulario) {
  const errores = {};
  formulario.querySelectorAll(CONTROLES_FORMULARIO).forEach((control) => {
    if (!debeValidarse(control) || errores[control.name]) return;
    const mensaje = mensajeValidacion(control);
    if (mensaje) errores[control.name] = mensaje;
  });
  return errores;
}

export function validarControl(control) {
  return debeValidarse(control) ? mensajeValidacion(control) : '';
}
