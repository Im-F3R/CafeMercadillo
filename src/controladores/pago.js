import { TIENDA } from '../configuracion.js';
import { estado } from '../modelos/estado.js';
import { provinceCities } from '../modelos/datos-locales.js';
import { operacionRemota } from '../modelos/cuenta.js';
import { guardarPendiente } from '../modelos/estado.js';
import {
  soloDigitos, detectarMarca, formatearNumeroTarjeta, formatearVencimiento,
  resultadoSimulacionTarjeta, ultimosDigitos, errorVencimiento,
} from '../modelos/tarjeta.js';
import { CORREO_VALIDO } from './validacion.js';
import { irA, solicitarSesion } from './navegacion.js';

let solicitudPedido = null;

export const PASO_POR_CAMPO = {
  province: 'entrega', city: 'entrega', address: 'entrega', reference: 'entrega', delivery: 'entrega',
  payment: 'pago', terms: 'pago', cardName: 'pago', cardNumber: 'pago', cardExpiry: 'pago', cardCvv: 'pago',
  savedCard: 'pago', cardType: 'pago', saveCard: 'pago', savedAddress: 'entrega', defaultAddress: 'entrega',
};

const FORMATEADORES_TARJETA = {
  cardNumber: formatearNumeroTarjeta,
  cardExpiry: formatearVencimiento,
  cardCvv: (valor) => soloDigitos(valor).slice(0, 4),
  cardName: (valor) => valor.toUpperCase(),
};

export function pasoDeCampo(nombre) {
  return PASO_POR_CAMPO[nombre] || 'informacion';
}

export function formatearCampoTarjeta(nombre, valor) {
  return FORMATEADORES_TARJETA[nombre] ? FORMATEADORES_TARJETA[nombre](valor) : valor;
}

export function numeroEnmascarado(numero) {
  const digitos = soloDigitos(numero);
  if (!digitos) return '•••• •••• •••• ••••';
  const visibles = Math.max(0, digitos.length - 4);
  return formatearNumeroTarjeta(digitos).replace(/\d/g, (digito, posicion, texto) =>
    texto.slice(0, posicion).replace(/\D/g, '').length < visibles ? '•' : digito);
}

export function vistaPreviaTarjeta({ cardName, cardNumber, cardExpiry }) {
  return {
    marca: detectarMarca(cardNumber)?.nombre || 'Tarjeta',
    numero: numeroEnmascarado(cardNumber),
    titular: cardName.trim() || 'NOMBRE DEL TITULAR',
    vencimiento: cardExpiry || 'MM/AA',
  };
}

export function datosDeEntregaValidos(datos) {
  return CORREO_VALIDO.test(datos.email) && /^\d{10}$/.test(datos.phone) && Boolean(provinceCities[datos.province]?.includes(datos.city));
}

function datosPedido(datos, simulacion) {
  return {
    solicitud: solicitudPedido, nombre: `${datos.name} ${datos.surname}`.trim(), telefono: datos.phone,
    provincia: datos.province, ciudad: datos.city, direccion: datos.address, referencia: datos.reference,
    metodo: datos.payment, simulacion, direccion_codigo: datos.savedAddress || null,
    direccion_predeterminada: datos.defaultAddress === 'on', tarjeta_codigo: datos.savedCard || null,
    guardar_tarjeta: !datos.savedCard && datos.saveCard === 'on',
    ...(!datos.savedCard && datos.saveCard === 'on' ? { tarjeta: referenciaTarjeta(datos) } : {}),
  };
}

function referenciaTarjeta(datos) {
  const [mes, anio] = datos.cardExpiry.split('/').map(Number);
  return { marca: detectarMarca(datos.cardNumber)?.nombre, ultimos: ultimosDigitos(datos.cardNumber),
    mes, anio: 2000 + anio, tipo: datos.cardType || 'Crédito' };
}

function tarjetaGuardada(codigo) {
  const tarjeta = estado.savedCards.find((item) => item.codigo === codigo);
  if (!tarjeta) throw new Error('Selecciona una tarjeta de tu cuenta');
  const error = errorVencimiento(`${String(tarjeta.mes).padStart(2, '0')}/${String(tarjeta.anio).slice(-2)}`);
  if (error) throw new Error(`${error} Usa una nueva tarjeta.`);
  return tarjeta;
}

function comprobanteTarjeta(numero) {
  return { marca: detectarMarca(numero)?.nombre || 'Tarjeta', ultimos: ultimosDigitos(numero) };
}

function rechazarPago(motivo) {
  throw new Error(`${motivo} No se creó ningún pedido ni se descontó stock. Revisa los datos o usa otra tarjeta.`);
}

async function registrarPedido(datos) {
  const comprobante = datos.savedCard ? tarjetaGuardada(datos.savedCard) : comprobanteTarjeta(datos.cardNumber);
  const resultado = await operacionRemota('pedido', datosPedido(datos, 'APROBADO'));
  solicitudPedido = null;
  guardarPendiente('comprobante', { marca: comprobante.marca, ultimos: comprobante.ultimos });
  return resultado.pedido;
}

async function procesarPago(datos) {
  const simulacion = datos.savedCard ? { estado: 'APROBADO' } : resultadoSimulacionTarjeta(datos.cardNumber);
  if (simulacion.estado === 'RECHAZADO') rechazarPago(simulacion.motivo);
  solicitudPedido ||= crypto.randomUUID();
  const pedido = await registrarPedido(datos);
  irA('confirmacion?id=' + encodeURIComponent(pedido));
}

export async function pedidoRemoto(datos, informar = () => {}) {
  if (!solicitarSesion('checkout')) return;
  if (!datosDeEntregaValidos(datos)) throw new Error('Revisa el teléfono, provincia y ciudad');
  if (datos.payment !== TIENDA.metodoTarjeta) throw new Error('Selecciona el pago con tarjeta');
  informar('Procesando el pago con tarjeta… No se realizará ningún cargo real.');
  try {
    await procesarPago(datos);
  } catch (error) {
    informar(error.message);
    throw error;
  }
}
