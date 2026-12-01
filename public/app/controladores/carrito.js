'use strict';

async function sumarAlCarrito(presentacion, cantidad) {
  await operacionRemota('carrito', { presentacion, cantidad: cantidadEnCarrito(presentacion) + cantidad });
}

function varianteSeleccionada(producto, presentacion, peso, molienda) {
  const variante = buscarVariante(producto, presentacion || producto.presentation, peso || producto.weight, molienda);
  if (!variante || variante.price === null) throw new Error('Selecciona una presentación disponible');
  return variante;
}

async function agregarRemoto(id, cantidad, presentacion, peso, molienda) {
  const variante = varianteSeleccionada(buscarProducto(id), presentacion, peso, molienda);
  const unidades = Number(cantidad);
  if (!solicitarSesion(undefined, { presentacion: variante.code, cantidad: unidades })) return;
  await sumarAlCarrito(variante.code, unidades);
  mostrarEncabezado();
  mostrarMensaje('Producto añadido al carrito');
}

function agregarDesdeTarjeta(boton) {
  const p = buscarProducto(boton.dataset.id);
  return agregarRemoto(p.id, 1, p.presentation, p.weight);
}

function agregarDesdeDetalle(boton) {
  if (!$('#product-qty').reportValidity()) return undefined;
  const seleccion = leerSeleccion();
  return agregarRemoto(boton.dataset.id, seleccion.cantidad, seleccion.presentacion, seleccion.peso, seleccion.molienda);
}

async function cambiarCantidad(boton) {
  const linea = cart[Number(boton.dataset.index)];
  await operacionRemota('carrito', { presentacion: linea.variant, cantidad: Math.max(0, linea.qty + Number(boton.dataset.value)) });
  mostrarPagina();
}

async function eliminarDelCarrito(boton) {
  await operacionRemota('carrito', { presentacion: cart[Number(boton.dataset.index)].variant, cantidad: 0 });
  mostrarPagina();
}

async function favoritoRemoto(boton) {
  const p = buscarProducto(boton.dataset.id);
  if (!p) return;
  if (!profile) favoritoPendiente = p.id;
  if (!solicitarSesion()) return;
  await operacionRemota('favorito', { producto: p.code, guardar: !favorites.includes(p.id) });
  mostrarPagina();
}
