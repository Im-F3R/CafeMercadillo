'use strict';

const CATEGORIAS_PORTADA = [
  ['Café', 'beans'],
  ['Dulces', 'sweets'],
  ['Tradicionales', 'food'],
  ['Regalos', 'gift'],
];

const BENEFICIOS = [
  ['◇ Producto lojano', 'Raíces que nos llenan de orgullo'],
  ['✦ Calidad seleccionada', 'Cuidamos cada pequeño detalle'],
  ['♧ Compra segura', 'Una experiencia sencilla'],
  ['↗ Envíos nacionales', 'Loja, más cerca de ti'],
];

const OPINIONES_PORTADA = [
  ['María P.', 'Un aroma delicioso. Me recuerda al café que preparábamos en casa.'],
  ['Andrés V.', 'La selección de productos lojanos es perfecta para regalar.'],
  ['Daniela R.', 'Una forma muy bonita de disfrutar los sabores de nuestra tierra.'],
];

function crearCategoriaPortada([nombre, imagen]) {
  const texto = nombre === 'Tradicionales' ? 'Productos tradicionales' : nombre;
  return html`
    <a class="category" href="#categoria?tipo=${nombre}">
      <img src="${imgs[imagen]}" alt="" loading="lazy" />
      <span>${texto} ↗</span>
    </a>
  `;
}

function crearBeneficio([titulo, detalle]) {
  return `<div><strong>${titulo}</strong><span>${detalle}</span></div>`;
}

function crearOpinionPortada([nombre, texto]) {
  return html`
    <article class="panel">
      <div class="stars" aria-hidden="true">★★★★★</div>
      <p class="rating-text">5 de 5 estrellas</p>
      <p>“${texto}”</p>
      <strong>${nombre}</strong>
      <p class="small-text">Amante del café</p>
    </article>
  `;
}

function mostrarInicio() {
  return plantilla('inicio', {
    botonTienda: crearBoton('Comprar ahora', 'tienda'),
    botonHistoria: crearBoton('Conoce nuestra historia', 'nosotros', true),
    imagenPortada: imgs.cup,
    categorias: lista(CATEGORIAS_PORTADA, crearCategoriaPortada),
    destacados: crearSeccionProductos('Productos destacados', products.slice(0, 4)),
    imagenOrigen: imgs.land,
    botonOrigen: crearBoton('Conoce nuestra historia →', 'nosotros', true),
    masVendidos: crearSeccionProductos('Los más vendidos', products.slice(4, 8)),
    beneficios: lista(BENEFICIOS, crearBeneficio),
    opiniones: lista(OPINIONES_PORTADA, crearOpinionPortada),
  });
}
