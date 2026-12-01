'use strict';

const MULTIPLICADOR_PESO = { '250 g': 1, '450 g': 1.8, '900 g': 3.6 };

function precioEstimadoLocal(p, presentacion, peso) {
  const esCafe = p.category === 'Café';
  const factorPeso = esCafe ? MULTIPLICADOR_PESO[peso] || 1 : 1;
  const factorGrano = esCafe && presentacion === 'En grano' ? 1.05 : 1;
  return Math.round(p.price * factorPeso * factorGrano * 100) / 100;
}

function productoActual() {
  return buscarProducto(obtenerRuta().params.get('id') || 1);
}

function leerSeleccion() {
  const molienda = $('#grind');
  return {
    presentacion: $('#presentation').value,
    peso: $('#weight').value,
    cantidad: Math.max(1, Number($('#product-qty').value) || 1),
    molienda: molienda?.value,
  };
}

function sincronizarMolienda(presentacion) {
  const molienda = $('#grind');
  if (!molienda) return;
  molienda.disabled = presentacion === 'En grano';
  if (molienda.disabled) molienda.value = 'Sin molienda';
  else if (molienda.value === 'Sin molienda') molienda.value = 'Media · filtrado';
}

function actualizarFotografia(p, { presentacion, peso }) {
  const fotografia = $('#detail-photo');
  if (!fotografia) return;
  fotografia.setAttribute('src', imagenProducto(p, presentacion, peso));
  fotografia.alt = `${p.name} · ${presentacion} · ${peso}`;
}

function actualizarDescripcionPrecio(p, { presentacion, peso, cantidad }) {
  $('#price-description').textContent = p.category === 'Café'
    ? `Por bolsa de ${peso} · ${presentacion.toLowerCase()} · precio de demostración`
    : 'Por unidad · precio de demostración';
  $('#quantity-description').textContent = `Total por ${cantidad} ${cantidad === 1 ? 'unidad' : 'unidades'}`;
}

function textoDisponibilidad(variante) {
  if (!variante) return 'Presentación no disponible';
  if (variante.stock === null) return 'Disponibilidad por confirmar';
  return variante.stock > 0 ? `${variante.stock} disponibles` : 'Agotado temporalmente';
}

function mostrarPrecios(precio, cantidad) {
  $('#unit-price').textContent = precio == null ? 'No disponible' : formatearPrecio(precio);
  $('#selection-total').textContent = precio == null ? '—' : formatearPrecio(precio * cantidad);
}

function actualizarVariante(p, seleccion) {
  const variante = buscarVariante(p, seleccion.presentacion, seleccion.peso, seleccion.molienda);
  const precio = variante?.price;
  mostrarPrecios(precio, seleccion.cantidad);
  $('[data-action="add-detail"]').disabled = !variante || precio == null || (variante.stock || 0) < seleccion.cantidad;
  $('.detail .stock').textContent = textoDisponibilidad(variante);
}

function actualizarSeleccion() {
  const p = productoActual();
  if (!p || !$('#unit-price')) return;
  sincronizarMolienda($('#presentation').value);
  const seleccion = leerSeleccion();
  actualizarFotografia(p, seleccion);
  actualizarDescripcionPrecio(p, seleccion);
  if (p.variants) actualizarVariante(p, seleccion);
  else mostrarPrecios(precioEstimadoLocal(p, seleccion.presentacion, seleccion.peso), seleccion.cantidad);
}

function marcarPestana(pestana, activa) {
  pestana.classList.toggle('active', activa);
  pestana.setAttribute('aria-selected', activa);
  pestana.tabIndex = activa ? 0 : -1;
}

function seleccionarPestanaProducto(boton) {
  const p = productoActual();
  const apartado = p && informacionProducto(p).find((registro) => registro.id === boton.dataset.value);
  if (!apartado) return;
  document.querySelectorAll('[data-action="product-tab"]').forEach((pestana) => marcarPestana(pestana, pestana === boton));
  const panel = $('#product-information-panel');
  panel.setAttribute('aria-labelledby', boton.id);
  panel.innerHTML = crearContenidoPestana(apartado);
}

const DESPLAZAMIENTO_PESTANAS = {
  ArrowRight: (indice, total) => (indice + 1) % total,
  ArrowLeft: (indice, total) => (indice - 1 + total) % total,
  Home: () => 0,
  End: (_, total) => total - 1,
};

function manejarTecladoPestanas(evento) {
  const boton = evento.target.closest?.('[data-action="product-tab"]');
  const mover = DESPLAZAMIENTO_PESTANAS[evento.key];
  if (!boton || !mover) return;
  evento.preventDefault();
  const pestanas = Array.from(document.querySelectorAll('[data-action="product-tab"]'));
  const destino = pestanas[mover(pestanas.indexOf(boton), pestanas.length)];
  seleccionarPestanaProducto(destino);
  destino.focus();
}

function mostrarFotografiaGaleria(boton) {
  $('#detail-photo').src = boton.dataset.src;
}

function alternarOpinion() {
  const formulario = $('#review-form');
  const boton = $('[data-action="review"]');
  const abrir = formulario.classList.contains('hidden');
  formulario.classList.toggle('hidden', !abrir);
  boton.setAttribute('aria-expanded', String(abrir));
  enfocar(abrir ? formulario.querySelector('input') : boton);
}

function abrirOpinion(boton) {
  if (solicitarSesion()) alternarOpinion(boton);
}

async function guardarOpinion(datos) {
  if (!solicitarSesion()) return;
  await operacionRemota('opinion', { producto: productoActual().code, calificacion: datos.rating, comentario: datos.review });
  mostrarPagina();
  mostrarMensaje('Opinión guardada');
}

async function cargarOpinionesRemotas() {
  const p = buscarProducto(obtenerRuta().params.get('id'));
  const contenedor = $('#user-reviews');
  if (!baseDatos || !p || !contenedor) return;
  try {
    const opiniones = await resultadoConsulta(baseDatos.rpc('tienda_opiniones', { p_producto: p.code }));
    if (contenedor.isConnected) contenedor.innerHTML = crearListaOpiniones(opiniones);
  } catch {
    contenedor.textContent = 'No se pudieron cargar las opiniones. Vuelve a intentarlo.';
  }
}
