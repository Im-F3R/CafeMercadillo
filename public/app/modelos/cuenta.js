'use strict';

function perfilVista(p) {
  return { code: p.codigo, name: p.nombre || '', surname: p.apellido || '', email: p.correo, phone: p.telefono || '' };
}

function direccionVista(d) {
  return { code: d.dir_codigo__, province: d.dir_provincia__, city: d.dir_ciudad__, address: d.dir_calle_principal__, reference: d.dir_referencia__ || '' };
}

function nombreMetodoPago(codigo) {
  return metodosPago.find((m) => m.met_codigo__ === codigo)?.met_nombre__ || 'Pendiente';
}

function itemPedidoVista(i) {
  return {
    id: idProducto(i.producto), name: i.nombre, image: imagenSegura(i.imagen), qty: i.cantidad,
    unitPrice: i.precio, weight: pesoDeUnidad(i.unidad, i.contenido), presentation: presentacionDeMolienda(i.molienda),
  };
}

function pedidoVista(o, correo) {
  return {
    number: o.codigo, date: o.fecha, status: o.estado, total: Number(o.total),
    owner: correo.toLowerCase(), email: correo,
    address: o.resumen?.direccion || '', city: o.resumen?.ciudad || '',
    payment: nombreMetodoPago(o.resumen?.metodo),
    paymentStatus: o.pagos?.[0]?.estado || 'PENDIENTE',
    tracking: o.seguimiento || [],
    items: (o.resumen?.items || []).map(itemPedidoVista),
  };
}

async function cargarCuentaRemota() {
  const datos = await resultadoConsulta(baseDatos.rpc('tienda_cuenta'));
  profile = perfilVista(datos.perfil);
  favorites = datos.favoritos.map(idProducto);
  addresses = datos.direcciones.map(direccionVista);
  cart = datos.carrito.map((c) => lineaDesdeVariante(c.pre_codigo__, Number(c.dca_cantidad__))).filter(Boolean);
  orders = datos.pedidos.map((o) => pedidoVista(o, profile.email));
}

async function operacionRemota(accion, datos) {
  if (!profile) throw new Error('Inicia sesión para continuar');
  const respuesta = await resultadoConsulta(baseDatos.rpc('tienda_operacion', { p_accion: accion, p_datos: datos }));
  await cargarCuentaRemota();
  return respuesta;
}

function pedidosDelUsuario() {
  return orders.filter((o) => o.owner === profile.email.toLowerCase());
}

function buscarPedido(numero, correo) {
  return orders.find((o) => String(o.number).toUpperCase() === numero.toUpperCase() && o.email.toLowerCase() === correo.toLowerCase());
}
