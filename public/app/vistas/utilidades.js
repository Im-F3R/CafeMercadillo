'use strict';

const plantillas = new Map();

const $ = (selector) => document.querySelector(selector);

const formatearPrecio = (n) => new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' }).format(n);

const ENTIDADES_HTML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const escaparTexto = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ENTIDADES_HTML[c]);

function enlacesPaginas(contenido) {
  return contenido.replace(/href="#(?!app")([^"]+)"/g, (_, ruta) => `href="${urlPagina(ruta)}"`);
}

function html(fragmentos, ...valores) {
  const contenido = fragmentos.reduce((resultado, texto, indice) => resultado + texto + (valores[indice] ?? ''), '');
  return enlacesPaginas(contenido);
}

function plantilla(nombre, valores = {}) {
  const contenido = plantillas.get(nombre);
  if (contenido === undefined) throw new Error('No se ha cargado la plantilla ' + nombre);
  return enlacesPaginas(contenido.replace(/{{(\w+)}}/g, (_, clave) => String(valores[clave] ?? '')));
}

const lista = (elementos, crear) => elementos.map(crear).join('');

function mostrarMensaje(texto) {
  const aviso = $('#toast');
  aviso.textContent = texto;
  aviso.classList.add('visible');
  clearTimeout(mostrarMensaje.temporizador);
  mostrarMensaje.temporizador = setTimeout(() => aviso.classList.remove('visible'), 4000);
}

function crearBoton(texto, destino, secundario = false, nombreAccesible = '') {
  const etiqueta = nombreAccesible ? `aria-label="${escaparTexto(nombreAccesible)}"` : '';
  return html`<a class="btn ${secundario ? 'secondary' : ''}" href="#${destino}" ${etiqueta}>${texto}</a>`;
}

function crearNivelRuta(nivel, esUltimo) {
  return esUltimo ? `<span aria-current="page">${nivel.replace(/<[^>]*>/g, '')}</span>` : nivel;
}

function crearRuta(texto) {
  const niveles = texto.split(/\s+\/\s+/).map((nivel) => nivel.trim());
  return html`
    <nav class="crumb" aria-label="Migas de pan">
      <ol>
        <li><a href="#inicio">Inicio</a></li>
        ${lista(niveles, (nivel, indice) => `<li>${crearNivelRuta(nivel, indice === niveles.length - 1)}</li>`)}
      </ol>
    </nav>
  `;
}

const AUTOCOMPLETAR = {
  name: 'given-name', surname: 'family-name', email: 'email', phone: 'tel',
  address: 'street-address', city: 'address-level2', province: 'address-level1',
};

const AYUDAS_CAMPO = { password: 'Mínimo 6 caracteres.', tel: '10 dígitos, sin letras ni espacios.' };

const RESTRICCIONES_CAMPO = {
  email: 'pattern="[^\\s@]+@[^\\s@]+[.][^\\s@]+"',
  tel: 'pattern="[0-9]{10}" inputmode="numeric" minlength="10"',
  password: 'minlength="6"',
};

const LONGITUD_CAMPO = { tel: 10, password: 100 };

function autocompletarCampo(name, type) {
  if (type === 'password') return authTab === 'register' ? 'new-password' : 'current-password';
  return AUTOCOMPLETAR[name] || 'off';
}

function crearAyudaCampo(name, ayuda) {
  return ayuda ? `<span id="campo-${name}-hint" class="field-hint">${ayuda}</span>` : '';
}

function crearCampo(label, name, type = 'text', value = '', required = true) {
  const ayuda = AYUDAS_CAMPO[type] || '';
  return html`
    <label>
      ${label}
      <input id="campo-${name}" name="${name}" type="${type}" value="${escaparTexto(value)}"
        ${required ? 'required' : ''} autocomplete="${autocompletarCampo(name, type)}"
        ${RESTRICCIONES_CAMPO[type] || ''} ${ayuda ? `aria-describedby="campo-${name}-hint"` : ''}
        maxlength="${LONGITUD_CAMPO[type] || 150}" />
      ${crearAyudaCampo(name, ayuda)}
    </label>
  `;
}
