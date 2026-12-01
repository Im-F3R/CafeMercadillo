import { estado, actualizarEstado } from '../modelos/estado.js';
import { buscarProducto, buscarVariante } from '../modelos/catalogo.js';
import { cantidadEnCarrito } from '../modelos/carrito.js';
import { operacionRemota } from '../modelos/cuenta.js';
import { mostrarMensaje } from './mensajes.js';
import { solicitarSesion } from './navegacion.js';

export async function sumarAlCarrito(presentacion, cantidad) {
  await operacionRemota('carrito', { presentacion, cantidad: cantidadEnCarrito(presentacion) + cantidad });
}

function varianteSeleccionada(producto, presentacion, peso, molienda) {
  const variante = buscarVariante(producto, presentacion || producto.presentation, peso || producto.weight, molienda);
  if (!variante || variante.price === null) throw new Error('Selecciona una presentación disponible');
  return variante;
}

export async function agregarRemoto(id, cantidad, presentacion, peso, molienda) {
  const variante = varianteSeleccionada(buscarProducto(id), presentacion, peso, molienda);
  const unidades = Number(cantidad);
  if (!solicitarSesion(undefined, { presentacion: variante.code, cantidad: unidades })) return;
  await sumarAlCarrito(variante.code, unidades);
  mostrarMensaje('Producto añadido al carrito');
}

export function agregarDesdeTarjeta(id) {
  const p = buscarProducto(id);
  return agregarRemoto(p.id, 1, p.presentation, p.weight);
}

export async function cambiarCantidad(indice, diferencia) {
  const linea = estado.cart[indice];
  await operacionRemota('carrito', { presentacion: linea.variant, cantidad: Math.max(0, linea.qty + diferencia) });
}

export async function eliminarDelCarrito(indice) {
  await operacionRemota('carrito', { presentacion: estado.cart[indice].variant, cantidad: 0 });
}

export async function favoritoRemoto(id) {
  const p = buscarProducto(id);
  if (!p) return;
  if (!estado.profile) actualizarEstado({ favoritoPendiente: p.id });
  if (!solicitarSesion()) return;
  await operacionRemota('favorito', { producto: p.code, guardar: !estado.favorites.includes(p.id) });
}
