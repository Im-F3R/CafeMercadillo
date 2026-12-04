import { estado, actualizarEstado } from '../modelos/estado.js';
import { provinceCities } from '../modelos/datos-locales.js';
import { cargarCuentaRemota, operacionRemota, buscarPedido } from '../modelos/cuenta.js';
import { anunciar, mostrarMensaje } from './mensajes.js';
import { solicitarSesion } from './navegacion.js';

export async function guardarPerfil(datos) {
  if (datos.email.trim().toLowerCase() !== estado.profile.email.toLowerCase()) throw new Error('El correo de acceso no se cambia desde este formulario.');
  await operacionRemota('perfil', { nombre: datos.name, apellido: datos.surname, telefono: datos.phone });
  mostrarMensaje('Perfil guardado');
}

export async function guardarDireccion(datos) {
  if (!provinceCities[datos.province]?.includes(datos.city)) throw new Error('Selecciona una provincia y ciudad válidas');
  await operacionRemota('direccion', {
    codigo: estado.addresses[Number(datos.index)]?.code, provincia: datos.province, ciudad: datos.city,
    direccion: datos.address, referencia: datos.reference, predeterminada: datos.defaultAddress === 'on',
  });
  mostrarMensaje('Dirección guardada');
}

export async function eliminarDireccion(indice) {
  await operacionRemota('eliminar_direccion', { codigo: estado.addresses[indice].code });
  mostrarMensaje('Dirección eliminada');
}

export async function predeterminarDireccion(codigo) {
  await operacionRemota('direccion_predeterminada', { codigo });
  mostrarMensaje('Dirección predeterminada actualizada');
}

export async function gestionarTarjeta(accion, codigo) {
  await operacionRemota(accion, { codigo });
  mostrarMensaje(accion === 'eliminar_tarjeta' ? 'Tarjeta eliminada' : 'Tarjeta predeterminada actualizada');
}

export function filtrarPedidos(filtro, cantidad) {
  actualizarEstado({ orderFilter: filtro });
  anunciar(`${cantidad} pedidos. Filtro: ${filtro}.`);
}

export async function consultarPedido(datos) {
  if (!solicitarSesion('seguimiento')) return undefined;
  await cargarCuentaRemota();
  return buscarPedido(datos.number.trim(), datos.email.trim()) || null;
}
