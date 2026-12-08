import { buscarVariante } from '../modelos/catalogo.js';
import { imagenProducto } from '../modelos/imagenes.js';
import { obtenerBaseDatos, resultadoConsulta } from '../modelos/supabase.js';
import { operacionRemota } from '../modelos/cuenta.js';
import { solicitarSesion } from './navegacion.js';

const MULTIPLICADOR_PESO = { '250 g': 1, '450 g': 1.8, '900 g': 3.6 };

export function precioEstimadoLocal(p, presentacion, peso) {
  const esCafe = p.category === 'Café';
  const factorPeso = esCafe ? MULTIPLICADOR_PESO[peso] || 1 : 1;
  const factorGrano = esCafe && presentacion === 'En grano' ? 1.05 : 1;
  return Math.round(p.price * factorPeso * factorGrano * 100) / 100;
}

// Ajusta la molienda a la presentación: el café en grano no se muele.
export function moliendaSincronizada(presentacion, molienda) {
  if (presentacion === 'En grano') return 'Sin molienda';
  return molienda === 'Sin molienda' ? 'Media · filtrado' : molienda;
}

export function cantidadValida(valor) {
  return Math.max(1, Number(valor) || 1);
}

function textoDisponibilidad(variante) {
  if (!variante) return 'Presentación no disponible';
  if (variante.stock === null) return 'Disponibilidad por confirmar';
  return variante.stock > 0 ? `${variante.stock} disponibles` : 'Agotado temporalmente';
}

function descripcionPrecio(p, presentacion, peso) {
  const base = p.category === 'Café' ? `Por bolsa de ${peso} · ${presentacion.toLowerCase()}` : 'Por unidad';
  return p.iva ? `${base} · más IVA (${p.iva} %)` : base;
}

function estadoConVariantes(p, { presentacion, peso, molienda, cantidad }) {
  const variante = buscarVariante(p, presentacion, peso, molienda);
  const precio = variante?.price ?? null;
  return {
    precio,
    disponibilidad: textoDisponibilidad(variante),
    puedeComprar: Boolean(variante) && precio !== null && (variante.stock || 0) >= cantidad,
  };
}

function estadoSinVariantes(p, { presentacion, peso }) {
  return {
    precio: precioEstimadoLocal(p, presentacion, peso),
    disponibilidad: p.stock ? '● Disponible' : 'Agotado temporalmente',
    puedeComprar: Boolean(p.stock),
  };
}

// Calcula todo lo que muestra el detalle a partir de la selección del cliente.
export function calcularSeleccion(p, seleccion) {
  const cantidad = cantidadValida(seleccion.cantidad);
  const datos = { ...seleccion, cantidad };
  const resultado = p.variants ? estadoConVariantes(p, datos) : estadoSinVariantes(p, datos);
  return {
    ...resultado,
    cantidad,
    total: resultado.precio === null ? null : resultado.precio * cantidad,
    imagen: imagenProducto(p, seleccion.presentacion, seleccion.peso),
    textoAlternativo: `${p.name} · ${seleccion.presentacion} · ${seleccion.peso}`,
    descripcionPrecio: descripcionPrecio(p, seleccion.presentacion, seleccion.peso),
    descripcionCantidad: `Total por ${cantidad} ${cantidad === 1 ? 'unidad' : 'unidades'}${p.iva ? ' (sin IVA)' : ''}`,
  };
}

export const DESPLAZAMIENTO_PESTANAS = {
  ArrowRight: (indice, total) => (indice + 1) % total,
  ArrowLeft: (indice, total) => (indice - 1 + total) % total,
  Home: () => 0,
  End: (_, total) => total - 1,
};

export function cargarOpiniones(producto) {
  return resultadoConsulta(obtenerBaseDatos().rpc('tienda_opiniones', { p_producto: producto.code }));
}

export function puedeOpinar() {
  return solicitarSesion();
}

export async function guardarOpinion(producto, datos) {
  if (!solicitarSesion()) return false;
  await operacionRemota('opinion', { producto: producto.code, calificacion: datos.rating, comentario: datos.review });
  return true;
}
