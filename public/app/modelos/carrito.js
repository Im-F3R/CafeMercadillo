'use strict';

const precioLinea = (linea) => linea.unitPrice ?? buscarProducto(linea.id)?.price ?? 0;

const subtotalCarrito = () => cart.reduce((suma, linea) => suma + precioLinea(linea) * linea.qty, 0);

const cantidadArticulos = () => cart.reduce((suma, linea) => suma + linea.qty, 0);

function costoEnvio(subtotal = subtotalCarrito()) {
  return subtotal >= TIENDA.envioGratisDesde || !cart.length ? 0 : TIENDA.costoEnvio;
}

function totalCarrito() {
  const subtotal = subtotalCarrito();
  return subtotal + costoEnvio(subtotal);
}

function cantidadEnCarrito(presentacion) {
  return cart.find((linea) => linea.variant === presentacion)?.qty || 0;
}
