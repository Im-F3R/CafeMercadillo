'use strict';

const APARTADOS_PRODUCTO = [
  ['descripcion', 'Descripción'],
  ['origen', 'Origen'],
  ['caracteristicas', 'Características'],
  ['preparacion', 'Preparación recomendada'],
  ['conservacion', 'Conservación'],
];

const MOLIENDAS_DISPONIBLES = ['Media · filtrado', 'Fina · espresso', 'Gruesa · prensa francesa', 'Sin molienda'];

const PERFIL_CAFE = [['Aroma', 10], ['Cuerpo', 8], ['Dulzor', 8], ['Acidez', 6], ['Tostado', 6]];

function presentacionesProducto(p) {
  if (p.variants) return [...new Set(p.variants.map((v) => v.presentation))];
  return p.category === 'Café' ? ['Molido', 'En grano'] : ['Unidad'];
}

function pesosProducto(p) {
  if (p.variants) return [...new Set(p.variants.map((v) => v.weight))];
  return p.category === 'Café' ? ['250 g', '450 g', '900 g'] : [p.weight];
}

function crearSelectorMolienda(p) {
  if (p.category !== 'Café') return '';
  return html`
    <label class="spaced-field">
      Tipo de molienda
      <select id="grind">${lista(MOLIENDAS_DISPONIBLES, (m) => `<option>${m}</option>`)}</select>
    </label>
  `;
}

function crearMiniaturas(p) {
  if (imagenesLocales[p.id]) return '';
  return lista([p.image, imgs.cup, imgs.beans], (imagen, i) => html`
    <button data-action="gallery" data-src="${escaparTexto(imagen)}" aria-label="Ver fotografía ${i + 1}">
      <img src="${escaparTexto(imagen)}" alt="Vista ${i + 1}" loading="lazy" />
    </button>
  `);
}

function textoApartadoDescrito(descripcion, titulo, indice) {
  const linea = descripcion.split('\n').find((texto) => texto.startsWith(titulo + ':'));
  if (linea) return linea.slice(titulo.length + 1).trim();
  return indice === 0 ? descripcion : 'Consulta las indicaciones del producto.';
}

function textosPredeterminados(producto) {
  const esCafe = producto.category === 'Café';
  return {
    descripcion: 'Una selección artesanal para disfrutar el sabor y la tradición lojana.',
    origen: `Origen de referencia: ${producto.origin}, provincia de Loja, Ecuador.`,
    caracteristicas: esCafe
      ? `Tostado ${producto.roast.toLowerCase()}, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.`
      : `Producto tradicional seleccionado. Presentación: ${producto.weight}.`,
    preparacion: esCafe
      ? 'Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.'
      : 'Disfruta el producto según su presentación y consulta las indicaciones de su envase.',
    conservacion: 'Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.',
  };
}

function informacionProducto(producto) {
  const predeterminados = textosPredeterminados(producto);
  return APARTADOS_PRODUCTO.map(([id, titulo], indice) => ({
    id, titulo,
    texto: producto.description ? textoApartadoDescrito(producto.description, titulo, indice) : predeterminados[id],
  }));
}

function crearPestanaProducto(apartado, indice) {
  const activa = indice === 0;
  return html`
    <button id="tab-${apartado.id}" class="product-tab ${activa ? 'active' : ''}" type="button" role="tab"
      aria-selected="${activa}" aria-controls="product-information-panel" tabindex="${activa ? 0 : -1}"
      data-action="product-tab" data-value="${apartado.id}">${apartado.titulo}</button>
  `;
}

function crearContenidoPestana(apartado) {
  return html`<h3>${escaparTexto(apartado.titulo)}</h3><p>${escaparTexto(apartado.texto)}</p>`;
}

function crearInformacionProducto(producto) {
  const apartados = informacionProducto(producto);
  return html`
    <div class="product-information">
      <div class="product-tabs" role="tablist" aria-label="Información del producto" aria-orientation="horizontal">
        ${lista(apartados, crearPestanaProducto)}
      </div>
      <div id="product-information-panel" class="product-information-panel" role="tabpanel" aria-labelledby="tab-descripcion" tabindex="0">
        ${crearContenidoPestana(apartados[0])}
      </div>
    </div>
  `;
}

function crearEscalaCafe(valor) {
  return lista(Array.from({ length: 10 }, (_, i) => i), (i) => `<span class="coffee-scale-step ${i < valor ? 'filled' : ''}"></span>`);
}

function crearPuntuacionCafe([nombre, valor]) {
  return html`
    <div class="coffee-score" role="group" aria-label="${nombre}: ${valor} de 10">
      <div class="coffee-score-title"><span>${nombre}</span><strong>${valor}<small>/10</small></strong></div>
      <div class="coffee-scale" aria-hidden="true">${crearEscalaCafe(valor)}</div>
      <div class="coffee-scale-labels" aria-hidden="true"><span>1</span><span>10</span></div>
    </div>
  `;
}

function crearPerfilCafe() {
  return html`
    <section class="section">
      <h2>Perfil del café</h2>
      <p class="demo-note">Intensidad de 1 a 10: 1 es baja y 10 es alta. Valores ilustrativos de demostración.</p>
      <div class="coffee-profile">${lista(PERFIL_CAFE, crearPuntuacionCafe)}</div>
    </section>
  `;
}

function productosRelacionados(p) {
  return products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 4);
}

function crearOpinion(o) {
  return `<article class="panel review-item"><p>${Number(o.calificacion)} de 5 estrellas</p><p>${escaparTexto(o.comentario)}</p><p>${escaparTexto(o.fecha)}</p></article>`;
}

function crearListaOpiniones(opiniones) {
  return lista(opiniones, crearOpinion) || '<p>Todavía no hay opiniones.</p>';
}

function mostrarProducto(id) {
  const p = buscarProducto(id);
  if (!p) return plantilla('producto-vacio', { boton: crearBoton('Volver a la tienda', 'tienda') });
  return plantilla('producto', {
    ruta: crearRuta(html`<a href="#categoria?tipo=${encodeURIComponent(p.category)}">${escaparTexto(p.category)}</a> / ${escaparTexto(p.name)}`),
    imagen: escaparTexto(imagenProducto(p)),
    nombre: escaparTexto(p.name),
    miniaturas: crearMiniaturas(p),
    origen: escaparTexto(p.origin),
    precioUnitario: formatearPrecio(p.price),
    disponibilidad: p.stock ? '● Disponible' : 'Agotado temporalmente',
    presentaciones: lista(presentacionesProducto(p), (v) => `<option>${v}</option>`),
    pesos: lista(pesosProducto(p), (w) => `<option>${w}</option>`),
    molienda: crearSelectorMolienda(p),
    total: formatearPrecio(p.price),
    id: p.id,
    estadoCompra: p.stock ? '' : 'disabled',
    textoFavorito: estadoFavorito(p) ? '♥ Guardado' : '♡ Añadir a favoritos',
    caracteristicas: crearInformacionProducto(p),
    perfilCafe: p.category === 'Café' ? crearPerfilCafe() : '',
    relacionados: crearSeccionProductos('También te puede gustar', productosRelacionados(p)),
  });
}
