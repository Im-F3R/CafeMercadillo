'use strict';

function descripcionLinea(linea, producto) {
  return `${linea.presentation} · ${linea.weight || producto.weight}${linea.grind ? ' · ' + linea.grind : ''}`;
}

function etiquetaLinea(linea, producto) {
  return escaparTexto(`${producto.name}, ${linea.weight || producto.weight}, ${linea.presentation}`);
}

function crearFilaCarrito(linea, indice) {
  const p = buscarProducto(linea.id);
  const etiqueta = etiquetaLinea(linea, p);
  return html`
    <article class="cart-row">
      <img src="${escaparTexto(imagenProducto(p, linea.presentation, linea.weight))}" alt="${escaparTexto(p.name)}" />
      <div class="info">
        <h3 class="cart-product-title"><a href="#producto?id=${p.id}">${escaparTexto(p.name)}</a></h3>
        <p class="cart-product-description">${escaparTexto(descripcionLinea(linea, p))}</p>
        <button class="chip" data-action="remove-cart" data-index="${indice}" aria-label="Eliminar ${etiqueta}">Eliminar</button>
      </div>
      <div class="qty">
        <button data-action="quantity" data-index="${indice}" data-value="-1" aria-label="Reducir cantidad de ${etiqueta}">−</button>
        <span>${linea.qty}</span>
        <button data-action="quantity" data-index="${indice}" data-value="1" aria-label="Aumentar cantidad de ${etiqueta}">+</button>
      </div>
      <strong>${formatearPrecio(precioLinea(linea) * linea.qty)}</strong>
    </article>
  `;
}

function crearLineaResumen(linea) {
  const nombre = escaparTexto(buscarProducto(linea.id)?.name || 'Producto');
  return `<div class="sumrow"><span>${nombre} × ${linea.qty}</span><span>${formatearPrecio(precioLinea(linea) * linea.qty)}</span></div>`;
}

function crearAccionesCarrito() {
  return html`
    <div class="buttons">${crearBoton('Continuar al pago →', 'checkout')}${crearBoton('Seguir comprando', 'tienda', true)}</div>
    <p class="demo-note">Los precios y existencias se confirman al registrar el pedido.</p>
  `;
}

function crearBotonPagar() {
  return `<button class="btn full" type="submit" form="checkout-form">Pagar ${formatearPrecio(totalCarrito())} →</button>`;
}

function crearResumen(enPago = false) {
  const subtotal = subtotalCarrito();
  const envio = costoEnvio(subtotal);
  return plantilla('resumen', {
    titulo: enPago ? 'Tu pedido' : 'Resumen de compra',
    productos: enPago ? lista(cart, crearLineaResumen) : '',
    subtotal: formatearPrecio(subtotal),
    envio: envio ? formatearPrecio(envio) : 'Gratis',
    total: formatearPrecio(subtotal + envio),
    acciones: enPago ? crearBotonPagar() : crearAccionesCarrito(),
  });
}

function crearCarritoVacio() {
  return crearVacio({
    icono: '♧',
    titulo: 'Tu próxima taza te espera',
    texto: 'Aún no tienes productos en tu carrito.',
    accion: crearBoton('Explorar productos', 'tienda'),
  });
}

function crearCarritoConProductos() {
  return html`
    <div class="two-col">
      <div>
        <h2>Productos en tu carrito</h2>
        ${lista(cart, crearFilaCarrito)}
      </div>
      ${crearResumen()}
    </div>
  `;
}

function mostrarCarrito() {
  return plantilla('carrito', {
    ruta: crearRuta('Carrito'),
    contenido: cart.length ? crearCarritoConProductos() : crearCarritoVacio(),
  });
}
