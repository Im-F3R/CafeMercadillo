'use strict';

const ETAPAS_PEDIDO = ['Recibido', 'Preparando', 'Enviado', 'Entregado'];
const FILTROS_PEDIDOS = ['Todos', 'En proceso', 'Enviados', 'Entregados'];

function estadoPagoVisible(estado) {
  return estado === 'SIMULADO' ? 'Aprobado en simulación · Sin cargo real' : estado || 'PENDIENTE';
}

function fechaLocal(fecha) {
  return new Date(fecha).toLocaleDateString('es-EC');
}

function productoDeItem(item) {
  if (item.name) return { name: item.name, image: item.image, weight: item.weight };
  return buscarProducto(item.id) || { name: 'Producto', image: 'favicon.svg', weight: '' };
}

function crearItemPedido(item) {
  const p = productoDeItem(item);
  return html`
    <div class="cart-row">
      <img src="${escaparTexto(imagenProducto({ ...p, id: item.id }, item.presentation, item.weight))}" alt="${escaparTexto(p.name)}" />
      <div class="info">
        <strong>${escaparTexto(p.name)}</strong>
        <p>${escaparTexto(item.presentation)} · ${escaparTexto(item.weight || p.weight)} · Cantidad: ${item.qty}</p>
      </div>
      <strong>${formatearPrecio(precioLinea(item) * item.qty)}</strong>
    </div>
  `;
}

function estadoEtapa(indice, actual) {
  if (indice === actual) return 'Estado actual';
  return indice < actual ? 'Completado' : 'Pendiente';
}

function crearEtapaPedido(etapa, indice, actual) {
  const activa = indice === actual;
  return html`
    <li class="${activa ? 'active' : ''}" ${activa ? 'aria-current="step"' : ''}>
      ${etapa}<span class="sr-only">${estadoEtapa(indice, actual)}</span>
    </li>
  `;
}

function crearProgresoPedido(estado) {
  const actual = ETAPAS_PEDIDO.indexOf(estado);
  return html`
    <ol class="steps order-progress" aria-label="Seguimiento del pedido">
      ${lista(ETAPAS_PEDIDO, (etapa, indice) => crearEtapaPedido(etapa, indice, actual))}
    </ol>
  `;
}

function crearHistorialSeguimiento(seguimiento = []) {
  if (!seguimiento.length) return '';
  return '<ul>' + lista(seguimiento, (t) => `<li>${escaparTexto(t.fecha)}: ${escaparTexto(t.estado)}</li>`) + '</ul>';
}

function crearDetallePedido(o) {
  return plantilla('detalle-pedido', {
    numero: escaparTexto(o.number),
    estado: escaparTexto(o.status),
    fecha: fechaLocal(o.date),
    pago: escaparTexto(o.payment) + ' · Estado del pago: ' + escaparTexto(estadoPagoVisible(o.paymentStatus)),
    productos: lista(o.items, crearItemPedido),
    direccion: escaparTexto(o.address),
    ciudad: escaparTexto(o.city),
    total: formatearPrecio(o.total),
    progreso: crearProgresoPedido(o.status) + crearHistorialSeguimiento(o.tracking),
  });
}

function crearComprobanteTarjeta(comprobante) {
  if (!comprobante) return '';
  return `<p class="payment-receipt">Pago aprobado con ${escaparTexto(comprobante.marca)} terminada en ${escaparTexto(comprobante.ultimos)} · Simulación sin cargo real</p>`;
}

function mostrarConfirmacion() {
  lastOrder = orders.find((o) => o.number === obtenerRuta().params.get('id')) || lastOrder;
  if (!lastOrder) return plantilla('confirmacion-vacio', { boton: crearBoton('Explorar productos', 'tienda') });
  return plantilla('confirmacion', {
    numero: escaparTexto(lastOrder.number),
    comprobante: crearComprobanteTarjeta(leerPendiente('comprobante')),
    detalle: crearDetallePedido(lastOrder),
    botonPedido: crearBoton('Ver mi pedido', `pedidos?id=${lastOrder.number}`),
    botonTienda: crearBoton('Seguir comprando', 'tienda', true),
  });
}

const ESTADOS_POR_FILTRO = {
  Todos: null,
  'En proceso': ['Recibido', 'Preparando'],
  Enviados: ['Enviado'],
  Entregados: ['Entregado'],
};

function pedidoCumpleFiltro(pedido) {
  const estados = ESTADOS_POR_FILTRO[orderFilter];
  return !estados || estados.includes(pedido.status);
}

function crearChipFiltroPedido(filtro) {
  const activo = filtro === orderFilter;
  return html`<button class="chip ${activo ? 'active' : ''}" data-action="order-filter" data-value="${filtro}" aria-pressed="${activo}">${filtro}</button>`;
}

function crearResumenPedido(o) {
  return html`
    <article class="panel order">
      <div class="order-head">
        <h3>Pedido #${escaparTexto(o.number)}</h3>
        <span class="status">${escaparTexto(o.status)}</span>
      </div>
      <p>${fechaLocal(o.date)} · ${o.items.reduce((s, i) => s + i.qty, 0)} productos</p>
      <div class="order-head">
        <strong>Total: ${formatearPrecio(o.total)}</strong>
        ${crearBoton('Ver detalle', `pedidos?id=${o.number}`, true, `Ver detalle del pedido ${o.number}`)}
      </div>
    </article>
  `;
}

function crearSinPedidos() {
  return crearVacio({
    titulo: 'No hay pedidos en esta sección',
    texto: 'Tus pedidos aparecerán aquí cuando completes una compra de prueba.',
    accion: crearBoton('Explorar productos', 'tienda'),
  });
}

function crearListaPedidos(pedidos) {
  const filtrados = pedidos.filter(pedidoCumpleFiltro);
  return `<div class="chips">${lista(FILTROS_PEDIDOS, crearChipFiltroPedido)}</div>` +
    (filtrados.length ? lista(filtrados, crearResumenPedido) : crearSinPedidos());
}

function mostrarPedidos(ruta) {
  if (!profile) return mostrarSeguimiento(ruta);
  const pedidos = pedidosDelUsuario();
  const seleccionado = pedidos.find((o) => String(o.number) === ruta.params.get('id'));
  return plantilla('pedidos', {
    ruta: crearRuta('Mi cuenta / Mis pedidos'),
    menu: crearMenuCuenta('pedidos'),
    contenido: seleccionado
      ? crearBoton('← Todos los pedidos', 'pedidos', true) + crearDetallePedido(seleccionado)
      : crearListaPedidos(pedidos),
  });
}

function mostrarSeguimiento(ruta) {
  if (!profile) return plantilla('cuenta-vacio', { boton: crearBoton('Iniciar sesión para consultar pedidos', 'login') });
  return html`
    <div class="wrap narrow">
      ${crearRuta('Consultar pedido')}
      <h1 class="page-title">Consulta tu pedido</h1>
      <p>Consulta los pedidos de tu cuenta mediante su número y tu correo.</p>
      <form class="panel" data-form="tracking">
        ${crearCampo('Número de pedido', 'number', 'text', ruta.params.get('id') || '')}
        ${crearCampo('Correo de la compra', 'email', 'email')}
        <button class="btn full" type="submit">Consultar estado</button>
      </form>
      <p class="demo-note">Tus pedidos se guardan en tu cuenta y se pueden consultar desde otros dispositivos.</p>
      <p id="tracking-status" role="status" aria-live="polite" aria-atomic="true"></p>
      <div id="tracking-result"></div>
    </div>
  `;
}

function crearResultadoSeguimiento(pedido) {
  return pedido ? crearDetallePedido(pedido) : '<div class="panel"><p>No encontramos un pedido con esos datos en tu cuenta.</p></div>';
}
