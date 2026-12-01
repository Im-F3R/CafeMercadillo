'use strict';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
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

function mensajeValidacion(control) {
  if (control.validity.valueMissing) return mensajeCampoVacio(control);
  const validador = VALIDADORES_POR_NOMBRE[control.name];
  if (validador) return validador(control);
  if (control.value.trim()) {
    const formato = mensajeFormato(control);
    if (formato) return formato;
  }
  return control.validity.valid ? '' : 'Revisa el formato y los límites indicados para este campo.';
}

function idErrorDe(control) {
  return control.id + '-error';
}

function crearContenedorError(control) {
  const error = document.createElement('span');
  error.id = idErrorDe(control);
  error.className = 'field-error';
  error.hidden = true;
  (control.closest('label') || control.parentElement).append(error);
}

function prepararControl(control, formulario, indice) {
  if (TIPOS_SIN_VALIDACION.includes(control.type)) return;
  if (!control.id) control.id = `${formulario.dataset.form}-${control.name || 'campo'}-${indice}`;
  if (!document.getElementById(idErrorDe(control))) crearContenedorError(control);
}

function prepararFormularios() {
  document.querySelectorAll('form[data-form]').forEach((formulario) => {
    formulario.noValidate = true;
    formulario.querySelectorAll(CONTROLES_FORMULARIO).forEach((control, indice) => prepararControl(control, formulario, indice));
  });
}

function referenciasDescritas(control) {
  return (control.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
}

function asignarReferencias(control, referencias) {
  if (referencias.length) control.setAttribute('aria-describedby', referencias.join(' '));
  else control.removeAttribute('aria-describedby');
}

function limpiarErrorControl(control) {
  if (!control?.id) return;
  control.removeAttribute('aria-invalid');
  const error = document.getElementById(idErrorDe(control));
  if (error) { error.textContent = ''; error.hidden = true; }
  asignarReferencias(control, referenciasDescritas(control).filter((id) => id !== idErrorDe(control)));
}

function errorEnControl(control, mensaje) {
  if (!control) return;
  control.setAttribute('aria-invalid', 'true');
  const error = document.getElementById(idErrorDe(control));
  if (error) { error.textContent = mensaje; error.hidden = false; }
  asignarReferencias(control, [...new Set([...referenciasDescritas(control), idErrorDe(control)])]);
}

function debeValidarse(control) {
  return !control.disabled && !control.closest('[disabled]') && !TIPOS_SIN_VALIDACION.includes(control.type);
}

function validarControl(control) {
  limpiarErrorControl(control);
  if (!debeValidarse(control)) return true;
  const mensaje = mensajeValidacion(control);
  if (mensaje) errorEnControl(control, mensaje);
  return !mensaje;
}

function validarFormulario(formulario) {
  const invalidos = Array.from(formulario.querySelectorAll(CONTROLES_FORMULARIO)).filter((control) => !validarControl(control));
  if (!invalidos.length) return true;
  enfocar(invalidos[0], false);
  anunciar('Hay errores en el formulario. Revisa el campo seleccionado.');
  return false;
}

function errorFormulario(formulario, campo, mensaje) {
  const control = formulario?.elements?.namedItem(campo);
  if (!control) { mostrarMensaje(mensaje); return; }
  errorEnControl(control, mensaje);
  enfocar(control, false);
  anunciar(mensaje);
}
