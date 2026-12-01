import { TIENDA } from '../configuracion.js';
import { estado } from './estado.js';
import { buscarProducto } from './catalogo.js';


export const precioLinea = (linea) => linea.unitPrice ?? buscarProducto(linea.id)?.price ?? 0;

export const subtotalCarrito = () => estado.cart.reduce((suma, linea) => suma + precioLinea(linea) * linea.qty, 0);

export const cantidadArticulos = () => estado.cart.reduce((suma, linea) => suma + linea.qty, 0);

export function costoEnvio(subtotal = subtotalCarrito()) {
  return subtotal >= TIENDA.envioGratisDesde || !estado.cart.length ? 0 : TIENDA.costoEnvio;
}

export function totalCarrito() {
  const subtotal = subtotalCarrito();
  return subtotal + costoEnvio(subtotal);
}

export function cantidadEnCarrito(presentacion) {
  return estado.cart.find((linea) => linea.variant === presentacion)?.qty || 0;
}
