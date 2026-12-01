'use strict';

function crearOpcionMetodo(metodo, indice) {
  return html`
    <label class="radio-option">
      <input type="radio" name="payment" value="${escaparTexto(metodo.met_codigo__)}" ${indice === 0 ? 'checked' : ''} required />
      Tarjeta de crédito o débito · simulación sin cargos reales
    </label>
  `;
}

function crearMetodosPago() {
  const metodos = metodosDisponibles();
  if (!metodos.length) return '<p role="alert">El pago con tarjeta no está disponible en este momento. Inténtalo más tarde.</p>';
  return lista(metodos, crearOpcionMetodo);
}

function crearTarjetasPrueba() {
  return lista(TARJETAS_PRUEBA, (t) => `<li><code>${t.numero}</code> · ${t.resultado}</li>`);
}

function crearVistaPreviaTarjeta() {
  return html`
    <div class="card-preview" aria-hidden="true">
      <span class="card-preview-brand" id="card-preview-brand">Tarjeta</span>
      <span class="card-preview-number" id="card-preview-number">•••• •••• •••• ••••</span>
      <span class="card-preview-footer">
        <span id="card-preview-name">NOMBRE DEL TITULAR</span>
        <span id="card-preview-expiry">MM/AA</span>
      </span>
    </div>
  `;
}

function crearCampoTarjeta(etiqueta, nombre, atributos, ayuda = '') {
  const idAyuda = ayuda ? `campo-${nombre}-hint` : '';
  return html`
    <label class="card-field card-field-${nombre}">
      ${etiqueta}
      <input id="campo-${nombre}" name="${nombre}" type="text" required autocomplete="off" ${atributos}
        ${idAyuda ? `aria-describedby="${idAyuda}"` : ''} />
      ${ayuda ? `<span id="${idAyuda}" class="field-hint">${ayuda}</span>` : ''}
    </label>
  `;
}

function crearFormularioTarjeta() {
  return html`
    <fieldset id="card-demo" class="card-form">
      <legend>Datos de la tarjeta</legend>
      <p id="card-demo-help" class="demo-note">
        Simulación académica: no escribas los datos de una tarjeta real. Los datos se validan en tu navegador,
        no se envían ni se guardan, y no se realiza ningún cargo.
      </p>
      ${crearVistaPreviaTarjeta()}
      <div class="fields">
        ${crearCampoTarjeta('Titular de la tarjeta', 'cardName', 'maxlength="60" spellcheck="false"', 'Como aparece impreso en la tarjeta.')}
        ${crearCampoTarjeta('Número de tarjeta', 'cardNumber', 'inputmode="numeric" maxlength="23" placeholder="0000 0000 0000 0000"', 'Visa, Mastercard, American Express, Diners o Discover.')}
        ${crearCampoTarjeta('Vencimiento', 'cardExpiry', 'inputmode="numeric" maxlength="5" placeholder="MM/AA"', 'Mes y año, por ejemplo 08/29.')}
        ${crearCampoTarjeta('Código de seguridad (CVV)', 'cardCvv', 'inputmode="numeric" maxlength="4" placeholder="123"', '3 dígitos al reverso (4 al frente en American Express).')}
      </div>
      <details class="test-cards">
        <summary>Tarjetas de prueba disponibles</summary>
        <ul>${crearTarjetasPrueba()}</ul>
        <p class="field-hint">Usa cualquier titular, un vencimiento futuro y cualquier CVV.</p>
      </details>
    </fieldset>
  `;
}

function mostrarPago() {
  if (!profile) return plantilla('cuenta-vacio', { boton: crearBoton('Iniciar sesión para comprar', 'login') });
  if (!cart.length) return mostrarCarrito();
  return plantilla('pago', {
    ruta: crearRuta('Carrito / Pago'),
    nombre: crearCampo('Nombre', 'name', 'text', profile.name),
    apellido: crearCampo('Apellido', 'surname', 'text', profile.surname),
    correo: crearCampo('Correo electrónico', 'email', 'email', profile.email),
    telefono: crearCampo('Teléfono', 'phone', 'tel', profile.phone),
    direcciones: crearSelectorDireccion(),
    ubicacion: crearUbicacion(),
    direccion: crearCampo('Dirección', 'address'),
    referencia: crearCampo('Indicaciones de entrega (opcional)', 'reference', 'text', '', false),
    metodos: crearMetodosPago(),
    tarjeta: metodosDisponibles().length ? crearFormularioTarjeta() : '',
    resumen: crearResumen(true),
  });
}

function crearOpcionDireccion(direccion) {
  return `<option value="${escaparTexto(direccion.code)}">${escaparTexto(direccion.address + ' · ' + direccion.city)}</option>`;
}

function crearSelectorDireccion() {
  if (!addresses.length) return '';
  return html`
    <label>Dirección guardada
      <select id="checkout-address">
        <option value="">Selecciona una dirección o escribe una nueva</option>
        ${lista(addresses, crearOpcionDireccion)}
      </select>
    </label>
  `;
}

function crearUbicacion() {
  return html`
    <label>Provincia
      <select name="province" id="province" autocomplete="address-level1" required>
        <option value="">--Seleccione una provincia--</option>
        ${lista(Object.keys(provinceCities).sort(), (provincia) => `<option>${provincia}</option>`)}
      </select>
    </label>
    <label>Ciudad
      <select name="city" id="city" autocomplete="address-level2" required disabled>
        <option value="">--Seleccione una ciudad--</option>
      </select>
    </label>
  `;
}

function crearOpcionesCiudad(provincia) {
  return '<option value="">--Seleccione una ciudad--</option>' + lista(provinceCities[provincia] || [], (nombre) => `<option>${escaparTexto(nombre)}</option>`);
}
