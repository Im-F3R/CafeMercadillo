// Importes en centavos enteros para evitar errores de coma flotante (9,775 se guarda como 9,77499…).
// Redondea la mitad hacia arriba, igual que round() de PostgreSQL con importes positivos.

const BASE_PORCENTAJE = 10000; // 100 % expresado en centésimas de punto porcentual

export const aCentavos = (importe) => Math.round(Number(importe) * 100);

export const deCentavos = (centavos) => centavos / 100;

const enBase = (porcentaje) => Math.round(Number(porcentaje || 0) * 100);

// IVA en centavos de un importe en centavos: centavos × porcentaje, redondeado al centavo.
export function ivaEnCentavos(centavos, porcentaje) {
  return Math.round((centavos * enBase(porcentaje)) / BASE_PORCENTAJE);
}

export function conIvaEnCentavos(centavos, porcentaje) {
  return Math.round((centavos * (BASE_PORCENTAJE + enBase(porcentaje))) / BASE_PORCENTAJE);
}

export function sinIvaEnCentavos(centavos, porcentaje) {
  return Math.round((centavos * BASE_PORCENTAJE) / (BASE_PORCENTAJE + enBase(porcentaje)));
}
