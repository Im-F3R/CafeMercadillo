'use strict';

const ORDENES_CATALOGO = [
  ['recommended', 'Recomendados'],
  ['low', 'Precio: menor a mayor'],
  ['high', 'Precio: mayor a menor'],
  ['name', 'Nombre'],
];

const SUBCATEGORIAS_CAFE = ['En grano', 'Molido', 'Especial', 'Packs'];

const COMPARADORES_ORDEN = {
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

function contextoCatalogo(ruta) {
  return {
    ruta,
    categoria: ruta.name === 'categoria' ? ruta.params.get('tipo') || 'Café' : '',
    consulta: ruta.name === 'busqueda' ? ruta.params.get('q') || '' : '',
  };
}

function coincideBusqueda(producto, consulta) {
  return !consulta || `${producto.name} ${producto.category} ${producto.origin}`.toLowerCase().includes(consulta.toLowerCase());
}

function cumpleFiltros(producto) {
  return (!filters.category || producto.category === filters.category) &&
    producto.price <= filters.price &&
    (!filters.presentation || producto.presentation === filters.presentation) &&
    (!filters.origin || producto.origin === filters.origin) &&
    (!filters.roast || producto.roast === filters.roast) &&
    (!filters.weight || producto.category === 'Café') &&
    (!filters.stock || producto.stock);
}

function filtrarCatalogo({ categoria, consulta }) {
  return products.filter((p) => (!categoria || p.category === categoria) && coincideBusqueda(p, consulta) && cumpleFiltros(p));
}

function ordenarCatalogo(productos) {
  return COMPARADORES_ORDEN[sort] ? [...productos].sort(COMPARADORES_ORDEN[sort]) : productos;
}

function totalPaginas(cantidad) {
  return Math.max(1, Math.ceil(cantidad / TIENDA.productosPorPagina));
}

function productosDePagina(productos) {
  const inicio = (page - 1) * TIENDA.productosPorPagina;
  return productos.slice(inicio, inicio + TIENDA.productosPorPagina);
}

function crearMigasCatalogo({ ruta, categoria }) {
  if (categoria) return crearRuta(html`<a href="#tienda">Tienda</a> / ${escaparTexto(categoria)}`);
  return crearRuta(ruta.name === 'busqueda' ? 'Búsqueda' : 'Tienda');
}

function crearBuscador({ ruta, consulta }) {
  if (ruta.name !== 'busqueda') return '';
  return html`
    <form class="searchbar" data-form="search">
      <input name="q" type="search" value="${escaparTexto(consulta)}" placeholder="Busca tu próximo favorito" aria-label="Buscar productos" />
      <button class="btn">Buscar</button>
    </form>
  `;
}

function crearBannerCategoria(categoria) {
  const esCafe = categoria === 'Café';
  return html`
    <div class="banner">
      <div class="eyebrow">SABORES CON ORIGEN</div>
      <h1>${esCafe ? 'Café lojano' : escaparTexto(categoria)}</h1>
      <p>${esCafe ? 'Descubre café de Mercadillo y Alamor, dos pueblos vecinos de Loja.' : 'Pequeños tesoros de nuestra tierra, para disfrutar y compartir.'}</p>
    </div>
  `;
}

function tituloBusqueda(ruta, consulta) {
  if (ruta.name !== 'busqueda') return 'Nuestra tienda';
  return consulta ? `Resultados para “${escaparTexto(consulta)}”` : 'Encuentra tu favorito';
}

function crearTituloCatalogo({ ruta, categoria, consulta }) {
  if (categoria) return crearBannerCategoria(categoria);
  return html`
    <h1 class="page-title">${tituloBusqueda(ruta, consulta)}</h1>
    <p>Café de origen y sabores tradicionales. De Loja, para ti.</p>
  `;
}

function crearChipSubcategoria(nombre) {
  const activa = filters.presentation === nombre;
  return html`<button class="chip ${activa ? 'active' : ''}" data-action="subcategory" data-value="${nombre}" aria-pressed="${activa}">${nombre}</button>`;
}

function crearSubcategorias(categoria) {
  return categoria === 'Café' ? `<div class="chips">${lista(SUBCATEGORIAS_CAFE, crearChipSubcategoria)}</div>` : '';
}

function crearOpcionesOrden() {
  return lista(ORDENES_CATALOGO, ([valor, texto]) => crearOpcion(valor, sort === valor, texto));
}

function crearFiltrosCafe(categoria) {
  if (categoria !== 'Café') return '';
  return crearFiltro('Tostado', 'roast', ['Medio', 'Oscuro']) + crearFiltro('Peso', 'weight', ['250 g', '450 g', '900 g']);
}

function crearCatalogoVacio() {
  return crearVacio({
    icono: '⌕',
    titulo: 'No encontramos productos',
    texto: 'Prueba otra búsqueda o explora nuestro catálogo.',
    accion: '<button class="btn" data-action="reset-catalog">Ver todos los productos</button>',
  });
}

function crearBotonPagina(numero) {
  const actual = page === numero;
  return html`<button class="chip ${actual ? 'active' : ''}" data-action="page" data-value="${numero}" aria-label="Página ${numero}" ${actual ? 'aria-current="page"' : ''}>${numero}</button>`;
}

function crearPaginacion(paginas) {
  return html`
    <nav class="pagination" aria-label="Paginación">
      <button class="chip" data-action="page" data-value="${page - 1}" ${page === 1 ? 'disabled' : ''}>Anterior</button>
      ${lista(Array.from({ length: paginas }, (_, i) => i + 1), crearBotonPagina)}
      <button class="chip" data-action="page" data-value="${page + 1}" ${page === paginas ? 'disabled' : ''}>Siguiente</button>
    </nav>
  `;
}

function crearInformacionCafe(categoria) {
  if (categoria !== 'Café') return '';
  return html`
    <section class="section banner">
      <h2>Conoce el café lojano</h2>
      <p>La altura, el clima y el cuidado en el tostado dan lugar a perfiles aromáticos que invitan a disfrutar cada taza.</p>
      ${crearBoton('Leer más', 'nosotros', true)}
    </section>
  `;
}

function mostrarCatalogo(ruta) {
  const contexto = contextoCatalogo(ruta);
  const resultados = ordenarCatalogo(filtrarCatalogo(contexto));
  const paginas = totalPaginas(resultados.length);
  page = Math.min(page, paginas);
  return plantilla('catalogo', {
    ruta: crearMigasCatalogo(contexto),
    buscador: crearBuscador(contexto),
    titulo: crearTituloCatalogo(contexto),
    subcategorias: crearSubcategorias(contexto.categoria),
    cantidadResultados: resultados.length,
    opcionesOrden: crearOpcionesOrden(),
    filtroCategoria: contexto.categoria ? '' : crearFiltro('Categoría', 'category', ['Café', 'Dulces', 'Tradicionales', 'Regalos']),
    precioMaximo: formatearPrecio(filters.price),
    valorPrecio: filters.price,
    filtroPresentacion: crearFiltro('Presentación / molienda', 'presentation', ['En grano', 'Molido']),
    filtroOrigen: crearFiltro('Origen', 'origin', ['Mercadillo', 'Alamor']),
    filtrosCafe: crearFiltrosCafe(contexto.categoria),
    soloDisponibles: filters.stock ? 'checked' : '',
    productos: resultados.length ? crearCuadricula(productosDePagina(resultados)) : crearCatalogoVacio(),
    paginacion: resultados.length ? crearPaginacion(paginas) : '',
    recomendados: resultados.length ? '' : crearSeccionProductos('Productos que podrían interesarte', products.slice(0, 4)),
    informacionCafe: crearInformacionCafe(contexto.categoria),
  });
}
