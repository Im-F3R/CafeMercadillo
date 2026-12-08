import { TIENDA } from '../configuracion.js';
import { estado } from './estado.js';
import { buscarProducto } from './catalogo.js';
import { aCentavos, deCentavos } from './importes.js';

export const precioLinea = (linea) => linea.unitPrice ?? buscarProducto(linea.id)?.price ?? 0;

export const ivaPorcentaje = (linea) => buscarProducto(linea.id)?.iva ?? 0;

// Subtotal de los productos sin IVA (los precios del catálogo no lo incluyen).
export const subtotalCarrito = () => estado.cart.reduce((suma, linea) => suma + precioLinea(linea) * linea.qty, 0);

// IVA de cada producto sobre su precio; se suma sin redondear y se redondea al final, igual que en PostgreSQL.
export function ivaCarrito() {
  const ivaPorDiezMil = estado.cart.reduce(
    (suma, linea) => suma + aCentavos(precioLinea(linea)) * linea.qty * Math.round(ivaPorcentaje(linea) * 100), 0);
  return deCentavos(Math.round(ivaPorDiezMil / 10000));
}

export const cantidadArticulos = () => estado.cart.reduce((suma, linea) => suma + linea.qty, 0);

// El envío es gratuito cuando los productos con IVA llegan al mínimo.
export function costoEnvio(subtotal = subtotalCarrito(), iva = ivaCarrito()) {
  return subtotal + iva >= TIENDA.envioGratisDesde || !estado.cart.length ? 0 : TIENDA.costoEnvio;
}

export function totalCarrito() {
  const subtotal = subtotalCarrito();
  const iva = ivaCarrito();
  return deCentavos(aCentavos(subtotal) + aCentavos(iva) + aCentavos(costoEnvio(subtotal, iva)));
}

export function etiquetaIva() {
  const tasas = [...new Set(estado.cart.map(ivaPorcentaje).filter(Boolean))];
  return tasas.length === 1 ? `IVA (${tasas[0]} %)` : 'IVA';
}

export function cantidadEnCarrito(presentacion) {
  return estado.cart.find((linea) => linea.variant === presentacion)?.qty || 0;
}
