
// Simulación académica: los datos de tarjeta se validan en el navegador y nunca se envían ni se guardan.

export const MARCAS_TARJETA = [
  { nombre: 'Visa', patron: /^4/, longitudes: [13, 16, 19], cvv: 3 },
  { nombre: 'Mastercard', patron: /^(5[1-5]|2[2-7])/, longitudes: [16], cvv: 3 },
  { nombre: 'American Express', patron: /^3[47]/, longitudes: [15], cvv: 4 },
  { nombre: 'Diners Club', patron: /^3(0[0-5]|[68])/, longitudes: [14], cvv: 3 },
  { nombre: 'Discover', patron: /^6(011|5)/, longitudes: [16], cvv: 3 },
];

export const TARJETAS_RECHAZADAS = {
  '4000000000000002': 'Pago rechazado por el banco emisor: fondos insuficientes.',
  '4000000000009995': 'Pago rechazado por el banco emisor: tarjeta bloqueada.',
  '5100000000000008': 'Pago rechazado por el banco emisor: límite de crédito superado.',
};

export const TARJETAS_PRUEBA = [
  { numero: '4242 4242 4242 4242', resultado: 'Aprobada' },
  { numero: '5555 5555 5555 4444', resultado: 'Aprobada' },
  { numero: '4000 0000 0000 0002', resultado: 'Rechazada · fondos insuficientes' },
];

export const soloDigitos = (texto) => String(texto || '').replace(/\D/g, '');

export function detectarMarca(numero) {
  const digitos = soloDigitos(numero);
  return MARCAS_TARJETA.find((marca) => marca.patron.test(digitos)) || null;
}

export function formatearNumeroTarjeta(numero) {
  const digitos = soloDigitos(numero).slice(0, 19);
  if (detectarMarca(digitos)?.nombre === 'American Express') {
    return [digitos.slice(0, 4), digitos.slice(4, 10), digitos.slice(10, 15)].filter(Boolean).join(' ');
  }
  return digitos.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatearVencimiento(texto) {
  const digitos = soloDigitos(texto).slice(0, 4);
  return digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos;
}

export function cumpleLuhn(digitos) {
  let suma = 0;
  [...digitos].reverse().forEach((caracter, indice) => {
    let valor = Number(caracter);
    if (indice % 2 === 1) valor = valor * 2 > 9 ? valor * 2 - 9 : valor * 2;
    suma += valor;
  });
  return suma % 10 === 0;
}

export function errorNumeroTarjeta(numero) {
  const digitos = soloDigitos(numero);
  const marca = detectarMarca(digitos);
  if (!digitos) return 'Ingresa el número de la tarjeta.';
  if (!marca) return 'No reconocemos la marca. Usa una tarjeta Visa, Mastercard, American Express, Diners o Discover.';
  if (!marca.longitudes.includes(digitos.length)) return `Una tarjeta ${marca.nombre} tiene ${marca.longitudes.join(' o ')} dígitos.`;
  if (!cumpleLuhn(digitos)) return 'El número de tarjeta no es válido. Revisa los dígitos.';
  return '';
}

export function errorVencimiento(texto, hoy = new Date()) {
  const coincidencia = /^(\d{2})\/(\d{2})$/.exec(texto || '');
  if (!coincidencia) return 'Escribe el vencimiento con el formato MM/AA.';
  const mes = Number(coincidencia[1]);
  const anio = 2000 + Number(coincidencia[2]);
  if (mes < 1 || mes > 12) return 'El mes de vencimiento debe estar entre 01 y 12.';
  const finDeMes = new Date(anio, mes, 0, 23, 59, 59);
  if (finDeMes < hoy) return 'La tarjeta está vencida.';
  if (anio > hoy.getFullYear() + 20) return 'Revisa el año de vencimiento.';
  return '';
}

export function errorCvv(cvv, numero) {
  const longitud = detectarMarca(numero)?.cvv || 3;
  return new RegExp(`^\\d{${longitud}}$`).test(cvv || '') ? '' : `El código de seguridad tiene ${longitud} dígitos.`;
}

export function errorTitular(nombre) {
  return /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]{3,60}$/.test((nombre || '').trim()) ? '' : 'Escribe el nombre como aparece en la tarjeta (solo letras).';
}

export function resultadoSimulacionTarjeta(numero) {
  const motivo = TARJETAS_RECHAZADAS[soloDigitos(numero)];
  return motivo ? { estado: 'RECHAZADO', motivo } : { estado: 'APROBADO', motivo: '' };
}

export function ultimosDigitos(numero) {
  return soloDigitos(numero).slice(-4);
}
