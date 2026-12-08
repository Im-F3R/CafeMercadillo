import {
  listarProductosAdmin, crearProductoAdmin, actualizarPresentacionAdmin, eliminarProductoAdmin, cambiarEstadoProductoAdmin,
} from '../modelos/administracion.js';
import { cargarCatalogoRemoto } from '../modelos/catalogo.js';
import { anunciar, mostrarMensaje } from './mensajes.js';
import { TIENDA } from '../configuracion.js';
import { aCentavos, deCentavos, conIvaEnCentavos, sinIvaEnCentavos } from '../modelos/importes.js';

// IVA que se aplica a los productos nuevos (el panel muestra su precio con y sin IVA).
export const IVA_PRODUCTO_NUEVO = TIENDA.ivaPorDefecto;

const esImporte = (texto) => texto !== '' && Number.isFinite(Number(texto)) && Number(texto) >= 0;

export function precioConIva(sinIva, iva) {
  return esImporte(sinIva) ? deCentavos(conIvaEnCentavos(aCentavos(sinIva), iva)).toFixed(2) : '';
}

export function precioSinIva(conIva, iva) {
  return esImporte(conIva) ? deCentavos(sinIvaEnCentavos(aCentavos(conIva), iva)).toFixed(2) : '';
}

// Al editar un precio se recalcula el otro; el campo que se está escribiendo se respeta tal cual.
export function enlazarPrecios(valores, campo, valor, iva) {
  if (campo === 'precio') return { ...valores, precio: valor, precioIva: precioConIva(valor, iva) };
  if (campo === 'precioIva') return { ...valores, precioIva: valor, precio: precioSinIva(valor, iva) };
  return { ...valores, [campo]: valor };
}

export function valoresPresentacion(presentacion, iva) {
  const precio = presentacion.precio === null || presentacion.precio === undefined ? '' : Number(presentacion.precio).toFixed(2);
  return { stock: String(presentacion.stock ?? ''), precio, precioIva: precioConIva(precio, iva) };
}

export const ETIQUETAS_MOLIENDA = {
  MOLIDO_MEDIA: 'Molido medio · filtrado',
  MOLIDO_FINA: 'Molido fino · espresso',
  MOLIDO_GRUESA: 'Molido grueso · prensa francesa',
  EN_GRANO: 'En grano',
  NO_APLICA: 'No aplica',
};

export const STOCK_BAJO = 10;

export function presentacionVacia(id) {
  return { id, unidad: 'G', cantidad: '250', molienda: 'MOLIDO_MEDIA', nombre: '', precio: '', precioIva: '', stock: '' };
}

export function describirPresentacion(p) {
  const cantidad = p.unidad === 'G' ? `${Number(p.cantidad)} g` : `${Number(p.cantidad)} ud.`;
  const molienda = p.molienda && p.molienda !== 'NO_APLICA' ? ` · ${ETIQUETAS_MOLIENDA[p.molienda]}` : '';
  return `${p.nombre || 'Presentación'} · ${cantidad}${molienda}`;
}

export const stockTotal = (producto) => producto.presentaciones.reduce((suma, p) => suma + Number(p.stock || 0), 0);

// Convierte los valores del formulario (texto) en los tipos que valida la API.
export function productoDesdeFormulario(datos, filas) {
  return {
    nombre: datos.nombre.trim(),
    categoria: datos.categoria,
    descripcion: datos.descripcion.trim(),
    imagen: datos.imagen.trim(),
    presentaciones: filas.map((fila) => ({
      unidad: fila.unidad,
      cantidad: Number(fila.cantidad),
      molienda: fila.unidad === 'G' ? fila.molienda : 'NO_APLICA',
      nombre: fila.nombre.trim() || undefined,
      precio: Number(fila.precio),
      stock: Number(fila.stock),
    })),
  };
}

// La tienda vuelve a leer el catálogo para mostrar enseguida los cambios.
function refrescarTienda() {
  cargarCatalogoRemoto().catch((error) => console.warn('No se pudo refrescar el catálogo:', error.message));
}

export function cargarInventario() {
  return listarProductosAdmin();
}

export async function crearProducto(datos, filas) {
  const producto = await crearProductoAdmin(productoDesdeFormulario(datos, filas));
  refrescarTienda();
  mostrarMensaje(`Producto ${producto.codigo} creado: ${producto.nombre}`);
  anunciar(`Producto ${producto.nombre} creado con ${producto.presentaciones.length} presentaciones.`);
  return producto;
}

function cambiosValidos({ stock, precio }) {
  const cambios = {};
  if (stock !== '') cambios.stock = Number(stock);
  if (precio !== '') cambios.precio = Number(precio);
  if (cambios.stock !== undefined && (!Number.isInteger(cambios.stock) || cambios.stock < 0)) throw new Error('El stock debe ser un número entero mayor o igual a cero.');
  if (cambios.precio !== undefined && !(cambios.precio > 0)) throw new Error('El precio debe ser mayor que cero.');
  if (!Object.keys(cambios).length) throw new Error('Indica el nuevo stock o el nuevo precio.');
  return cambios;
}

export async function guardarPresentacion(presentacion, valores) {
  const actualizada = await actualizarPresentacionAdmin(presentacion.codigo, cambiosValidos(valores));
  refrescarTienda();
  mostrarMensaje(`${presentacion.codigo} guardada: ${Number(actualizada.precio).toFixed(2)} USD sin IVA · ${actualizada.stock} unidades`);
  return actualizada;
}

export async function eliminarProducto(producto) {
  const { modo } = await eliminarProductoAdmin(producto.codigo);
  refrescarTienda();
  mostrarMensaje(modo === 'eliminado'
    ? `${producto.nombre} se eliminó del catálogo.`
    : `${producto.nombre} tiene pedidos, favoritos u opiniones: se desactivó y ya no aparece en la tienda.`);
  return modo;
}

export async function reactivarProducto(producto) {
  const actualizado = await cambiarEstadoProductoAdmin(producto.codigo, true);
  refrescarTienda();
  mostrarMensaje(`${producto.nombre} vuelve a estar a la venta.`);
  return actualizado;
}
