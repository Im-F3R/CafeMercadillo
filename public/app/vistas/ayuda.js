'use strict';

const CATEGORIAS_AYUDA = ['Compras', 'Envíos', 'Pagos', 'Cuenta'];

function preguntaCoincide([categoria, titulo, respuesta], consulta, filtro) {
  return (!filtro || categoria === filtro) && `${titulo} ${respuesta}`.toLowerCase().includes(consulta.toLowerCase());
}

function crearPregunta([, titulo, respuesta]) {
  return html`<details><summary>${titulo}</summary><p>${respuesta}</p></details>`;
}

function crearPreguntas(consulta, filtro) {
  return lista(faqs.filter((faq) => preguntaCoincide(faq, consulta, filtro)), crearPregunta) ||
    '<p>No encontramos preguntas. Prueba otra consulta.</p>';
}

function mostrarAyuda(ruta) {
  helpCategory = ruta.params.get('tema') || helpCategory;
  return plantilla('ayuda', {
    ruta: crearRuta('Ayuda'),
    categorias: lista(CATEGORIAS_AYUDA, (c) => html`<button data-action="help-category" data-value="${c}">${c}</button>`),
    preguntas: crearPreguntas('', helpCategory),
    nombre: crearCampo('Nombre', 'name'),
    correo: crearCampo('Correo', 'email', 'email'),
    asunto: crearCampo('Asunto', 'subject'),
  });
}
