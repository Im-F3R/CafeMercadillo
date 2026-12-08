import { estado, actualizarEstado } from './estado.js';
import { obtenerBaseDatos, resultadoConsulta } from './supabase.js';
import { idProducto, imagenSegura, pesoDeUnidad, presentacionDeMolienda, lineaDesdeVariante } from './catalogo.js';
import { cargarResumenSoporte } from './soporte.js';


export function perfilVista(p) {
  return { code: p.codigo, name: p.nombre || '', surname: p.apellido || '', email: p.correo, phone: p.telefono || '' };
}

export function direccionVista(d) {
  return { code: d.dir_codigo__, province: d.dir_provincia__, city: d.dir_ciudad__, address: d.dir_calle_principal__, reference: d.dir_referencia__ || '', isDefault: Boolean(d.dir_predeterminada) };
}

export function nombreMetodoPago(codigo) {
  if (codigo === 'TARJDEMO') return 'Tarjeta de crédito o débito';
  return estado.metodosPago.find((m) => m.met_codigo__ === codigo)?.met_nombre__ || 'Pendiente';
}

export function itemPedidoVista(i) {
  return {
    id: idProducto(i.producto), name: i.nombre, image: imagenSegura(i.imagen), qty: i.cantidad,
    unitPrice: i.precio, weight: pesoDeUnidad(i.unidad, i.contenido), presentation: presentacionDeMolienda(i.molienda),
  };
}

export function pedidoVista(o, correo) {
  return {
    number: o.codigo, date: o.fecha, status: o.estado, total: Number(o.total),
    owner: correo.toLowerCase(), email: correo,
    address: o.resumen?.direccion || '', city: o.resumen?.ciudad || '',
    payment: nombreMetodoPago(o.resumen?.metodo),
    paymentStatus: o.pagos?.[0]?.estado || 'PENDIENTE',
    tracking: o.seguimiento || [],
    items: (o.resumen?.items || []).map(itemPedidoVista),
    // Desglose guardado al pagar; los pedidos anteriores al IVA separado no tienen IVA.
    subtotal: o.resumen?.subtotal ?? null, iva: Number(o.resumen?.iva ?? 0), envio: o.resumen?.envio ?? null,
  };
}

export async function cargarCuentaRemota() {
  const datos = await resultadoConsulta(obtenerBaseDatos().rpc('tienda_cuenta'));
  const perfil = perfilVista(datos.perfil);
  actualizarEstado({
    profile: perfil,
    favorites: datos.favoritos.map(idProducto),
    addresses: datos.direcciones.map(direccionVista),
    savedCards: datos.tarjetas || [],
    cart: datos.carrito.map((c) => lineaDesdeVariante(c.pre_codigo__, Number(c.dca_cantidad__))).filter(Boolean),
    orders: datos.pedidos.map((o) => pedidoVista(o, perfil.email)),
  });
  await cargarResumenSoporte();
}

export async function operacionRemota(accion, datos) {
  if (!estado.profile) throw new Error('Inicia sesión para continuar');
  const respuesta = await resultadoConsulta(obtenerBaseDatos().rpc('tienda_operacion', { p_accion: accion, p_datos: datos }));
  await cargarCuentaRemota();
  return respuesta;
}

export function pedidosDelUsuario() {
  return estado.orders.filter((o) => o.owner === estado.profile.email.toLowerCase());
}

export function buscarPedido(numero, correo) {
  return estado.orders.find((o) => String(o.number).toUpperCase() === numero.toUpperCase() && o.email.toLowerCase() === correo.toLowerCase());
}
