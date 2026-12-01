'use strict';

const PRODUCTORES = [
  ['Cultivadores', 'Mercadillo', 'El cuidado empieza en la tierra.'],
  ['Recolectores', 'Alamor', 'La selección se hace con atención y experiencia.'],
  ['Tostadores', 'Mercadillo', 'El tostado revela los aromas de cada grano.'],
];

const PROCESO = ['Cultivo', 'Recolección', 'Selección', 'Tostado', 'Tu taza'];

const VALORES = [
  ['Tradición', 'Sabores con memoria.'],
  ['Calidad', 'Atención en cada selección.'],
  ['Comercio local', 'Conexión con nuestra comunidad.'],
  ['Sostenibilidad', 'Respeto por nuestra tierra.'],
];

function crearProductor([nombre, lugar, detalle]) {
  const tostadores = nombre === 'Tostadores';
  return html`
    <article class="panel">
      <img class="producer-image" src="${imgs[tostadores ? 'beans' : 'land']}"
        alt="${tostadores ? 'Granos de café' : 'Entorno natural del cultivo'}" loading="lazy" />
      <h3>${nombre}</h3>
      <div class="eyebrow">${lugar}</div>
      <p>${detalle}</p>
    </article>
  `;
}

function crearPaso(nombre, indice) {
  return `<li><small>0${indice + 1}</small><br /><strong>${nombre}</strong></li>`;
}

function crearValor([nombre, detalle]) {
  return `<div class="panel"><h3>${nombre}</h3><p>${detalle}</p></div>`;
}

function mostrarNosotros() {
  return plantilla('nosotros', {
    ruta: crearRuta('Nosotros'),
    botonTienda: crearBoton('Descubre nuestros productos →', 'tienda'),
    imagenOrigen: imgs.land,
    imagenCafe: imgs.coffee,
    productores: lista(PRODUCTORES, crearProductor),
    proceso: lista(PROCESO, crearPaso),
    valores: lista(VALORES, crearValor),
    botonProductos: crearBoton('Descubre nuestros productos', 'tienda'),
  });
}
