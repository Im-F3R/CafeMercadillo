'use strict';

async function guardarPerfil(datos) {
  if (datos.email.trim().toLowerCase() !== profile.email.toLowerCase()) throw new Error('El correo de acceso no se cambia desde este formulario.');
  await operacionRemota('perfil', { nombre: datos.name, apellido: datos.surname, telefono: datos.phone });
  mostrarPagina();
  mostrarMensaje('Perfil guardado');
}

function abrirFormularioDireccion(indice) {
  const formulario = $('#address-form');
  formulario.classList.remove('hidden');
  formulario.elements.index.value = indice;
  return formulario;
}

function nuevaDireccion() {
  $('#address-form').reset();
  const formulario = abrirFormularioDireccion(-1);
  enfocar(formulario.querySelector('input[name="address"]'), false);
}

function rellenarDireccion(formulario, direccion) {
  formulario.elements.province.value = direccion.province || '';
  actualizarCiudades(formulario.elements.province.value);
  for (const campo of ['address', 'city', 'reference']) formulario.elements[campo].value = direccion[campo] || '';
}

function editarDireccion(boton) {
  const indice = Number(boton.dataset.index);
  const formulario = abrirFormularioDireccion(indice);
  rellenarDireccion(formulario, addresses[indice]);
  formulario.scrollIntoView({ behavior: 'smooth' });
  enfocar(formulario.querySelector('input[name="address"]'));
}

async function guardarDireccion(datos) {
  if (!provinceCities[datos.province]?.includes(datos.city)) throw new Error('Selecciona una provincia y ciudad válidas');
  await operacionRemota('direccion', {
    codigo: addresses[Number(datos.index)]?.code, provincia: datos.province, ciudad: datos.city,
    direccion: datos.address, referencia: datos.reference,
  });
  mostrarPagina();
  mostrarMensaje('Dirección guardada');
}

async function eliminarDireccion(boton) {
  await operacionRemota('eliminar_direccion', { codigo: addresses[Number(boton.dataset.index)].code });
  mostrarPagina();
  mostrarMensaje('Dirección eliminada');
}

function filtrarPedidos(boton) {
  orderFilter = boton.dataset.value;
  mostrarPagina();
  anunciar(`${document.querySelectorAll('#app .order').length} pedidos. Filtro: ${orderFilter}.`);
}

function mostrarResultadoSeguimiento(pedido) {
  $('#tracking-result').innerHTML = crearResultadoSeguimiento(pedido);
  $('#tracking-status').textContent = pedido
    ? `Pedido ${pedido.number} encontrado. Estado: ${pedido.status}.`
    : 'No encontramos un pedido con esos datos en tu cuenta.';
  if (pedido) enfocar($('#tracking-result h2'), false);
}

async function consultarPedido(datos) {
  if (!solicitarSesion('seguimiento')) return;
  await cargarCuentaRemota();
  mostrarResultadoSeguimiento(buscarPedido(datos.number.trim(), datos.email.trim()));
}
