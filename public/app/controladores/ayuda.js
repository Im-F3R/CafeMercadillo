'use strict';

function actualizarResumenAyuda() {
  const resumen = $('#faq-count');
  if (!resumen) return;
  const cantidad = document.querySelectorAll('#faq-list details').length;
  resumen.textContent = `${cantidad} ${cantidad === 1 ? 'pregunta encontrada' : 'preguntas encontradas'}.`;
}

function actualizarCategoriasAyuda() {
  document.querySelectorAll('[data-action="help-category"]').forEach((boton) => {
    const seleccionada = boton.dataset.value === helpCategory;
    boton.classList.toggle('active', seleccionada);
    boton.setAttribute('aria-pressed', seleccionada);
  });
}

function vaciarBuscadorAyuda() {
  const buscador = $('[data-form="help-search"] input');
  if (buscador) buscador.value = '';
}

function mostrarPreguntas(consulta) {
  const preguntas = $('#faq-list');
  if (preguntas) preguntas.innerHTML = crearPreguntas(consulta, helpCategory);
  actualizarCategoriasAyuda();
  actualizarResumenAyuda();
}

function filtrarAyuda(boton) {
  helpCategory = boton.dataset.value;
  vaciarBuscadorAyuda();
  mostrarPreguntas('');
}

function restablecerAyuda() {
  helpCategory = '';
  vaciarBuscadorAyuda();
  mostrarPreguntas('');
}

function buscarAyuda(datos) {
  helpCategory = '';
  mostrarPreguntas(datos.q.trim());
}

function enviarContacto(_, formulario) {
  formulario.reset();
  mostrarMensaje('Mensaje de prueba registrado. No se ha enviado ningún correo.');
}
