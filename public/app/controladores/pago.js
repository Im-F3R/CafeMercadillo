'use strict';

let solicitudPedido = null;

const PASO_POR_CAMPO = {
  province: 'entrega', city: 'entrega', address: 'entrega', reference: 'entrega', delivery: 'entrega',
  payment: 'pago', terms: 'pago', cardName: 'pago', cardNumber: 'pago', cardExpiry: 'pago', cardCvv: 'pago',
};

const FORMATEADORES_TARJETA = {
  cardNumber: formatearNumeroTarjeta,
  cardExpiry: formatearVencimiento,
  cardCvv: (valor) => soloDigitos(valor).slice(0, 4),
  cardName: (valor) => valor.toUpperCase(),
};

function tarjetaSeleccionada() {
  return $('[name="payment"]:checked')?.value === TIENDA.metodoTarjeta;
}

function actualizarMetodoPago() {
  const tarjeta = $('#card-demo');
  if (!tarjeta) return;
  const activa = tarjetaSeleccionada();
  tarjeta.hidden = !activa;
  tarjeta.disabled = !activa;
}

function marcarPasoCheckout(actual) {
  document.querySelectorAll('[data-checkout-step]').forEach((paso) => {
    const seleccionado = paso.dataset.checkoutStep === actual;
    paso.classList.toggle('active', seleccionado);
    if (seleccionado) paso.setAttribute('aria-current', 'step');
    else paso.removeAttribute('aria-current');
  });
}

function actualizarPasoCheckout(evento) {
  const control = evento.target;
  if (!control.closest?.('#checkout-form')) return;
  marcarPasoCheckout(PASO_POR_CAMPO[control.name] || 'informacion');
}

function textoVistaPrevia(id, texto) {
  const elemento = document.getElementById(id);
  if (elemento) elemento.textContent = texto;
}

function numeroEnmascarado(numero) {
  const digitos = soloDigitos(numero);
  if (!digitos) return '•••• •••• •••• ••••';
  const visibles = Math.max(0, digitos.length - 4);
  return formatearNumeroTarjeta(digitos).replace(/\d/g, (digito, posicion, texto) =>
    texto.slice(0, posicion).replace(/\D/g, '').length < visibles ? '•' : digito);
}

function actualizarVistaPreviaTarjeta(formulario) {
  const { cardName, cardNumber, cardExpiry } = formulario.elements;
  textoVistaPrevia('card-preview-brand', detectarMarca(cardNumber.value)?.nombre || 'Tarjeta');
  textoVistaPrevia('card-preview-number', numeroEnmascarado(cardNumber.value));
  textoVistaPrevia('card-preview-name', cardName.value.trim() || 'NOMBRE DEL TITULAR');
  textoVistaPrevia('card-preview-expiry', cardExpiry.value || 'MM/AA');
}

function formatearCampoTarjeta(control) {
  const formatear = FORMATEADORES_TARJETA[control.name];
  if (!formatear || !control.closest('#card-demo')) return false;
  control.value = formatear(control.value);
  actualizarVistaPreviaTarjeta(control.form);
  return true;
}

function actualizarCiudades(provincia) {
  const ciudad = $('#city');
  ciudad.innerHTML = crearOpcionesCiudad(provincia);
  ciudad.disabled = !provincia;
  limpiarErrorControl(ciudad);
  anunciar(provincia ? 'Ciudades actualizadas. Selecciona una ciudad.' : 'Selecciona una provincia para habilitar las ciudades.');
}

function cargarDireccionCompra(codigo) {
  const direccion = addresses.find((item) => item.code === codigo);
  $('#province').value = direccion?.province || '';
  actualizarCiudades($('#province').value);
  $('#city').value = direccion?.city || '';
  $('[name="address"]').value = direccion?.address || '';
  $('[name="reference"]').value = direccion?.reference || '';
}

function datosDeEntregaValidos(datos) {
  return CORREO_VALIDO.test(datos.email) && /^\d{10}$/.test(datos.phone) && Boolean(provinceCities[datos.province]?.includes(datos.city));
}

function informarEstadoPago(texto) {
  const estado = $('#payment-status');
  if (estado) estado.textContent = texto;
}

function bloquearBotonPago(bloqueado) {
  const boton = $('[form="checkout-form"]');
  if (boton?.isConnected) boton.disabled = bloqueado;
}

function datosPedido(datos, simulacion) {
  return {
    solicitud: solicitudPedido, nombre: `${datos.name} ${datos.surname}`.trim(), telefono: datos.phone,
    provincia: datos.province, ciudad: datos.city, direccion: datos.address, referencia: datos.reference,
    metodo: datos.payment, simulacion,
  };
}

function comprobanteTarjeta(numero) {
  return { marca: detectarMarca(numero)?.nombre || 'Tarjeta', ultimos: ultimosDigitos(numero) };
}

function rechazarPago(motivo) {
  throw new Error(`${motivo} No se creó ningún pedido ni se descontó stock. Revisa los datos o usa otra tarjeta.`);
}

async function registrarPedido(datos) {
  const resultado = await operacionRemota('pedido', datosPedido(datos, 'APROBADO'));
  solicitudPedido = null;
  guardarPendiente('comprobante', comprobanteTarjeta(datos.cardNumber));
  return resultado.pedido;
}

async function procesarPago(datos) {
  const simulacion = resultadoSimulacionTarjeta(datos.cardNumber);
  if (simulacion.estado === 'RECHAZADO') rechazarPago(simulacion.motivo);
  solicitudPedido ||= crypto.randomUUID();
  const pedido = await registrarPedido(datos);
  irA('confirmacion?id=' + encodeURIComponent(pedido));
}

async function pedidoRemoto(datos) {
  if (!solicitarSesion('checkout')) return;
  if (!datosDeEntregaValidos(datos)) throw new Error('Revisa el teléfono, provincia y ciudad');
  if (datos.payment !== TIENDA.metodoTarjeta) throw new Error('Selecciona el pago con tarjeta');
  bloquearBotonPago(true);
  informarEstadoPago('Procesando el pago con tarjeta… No se realizará ningún cargo real.');
  try {
    await procesarPago(datos);
  } catch (error) {
    informarEstadoPago(error.message);
    throw error;
  } finally {
    bloquearBotonPago(false);
  }
}
