'use strict';

const ENLACES_PRINCIPALES = [
  ['inicio', 'Inicio'],
  ['tienda', 'Tienda'],
  ['categoria', 'Café'],
  ['categoria?tipo=Tradicionales', 'Productos Lojanos'],
  ['nosotros', 'Nosotros'],
  ['ayuda', 'Ayuda'],
];

const RUTA_TRADICIONALES = 'categoria?tipo=Tradicionales';

function seccionDeCategoria(categoria) {
  return categoria === 'Café' ? 'categoria' : RUTA_TRADICIONALES;
}

function obtenerSeccionActiva(ruta) {
  if (ruta.name === 'categoria') return seccionDeCategoria(ruta.params.get('tipo') || 'Café');
  if (ruta.name === 'producto') return seccionDeCategoria(buscarProducto(ruta.params.get('id') || 1)?.category);
  if (ruta.name === 'busqueda') return 'tienda';
  return ruta.name;
}

function atributosEnlaceActivo(activo) {
  return activo ? 'class="active" aria-current="page"' : '';
}

function crearEnlaceNavegacion([ruta, texto], activa) {
  return html`<a href="#${ruta}" ${atributosEnlaceActivo(activa === ruta)}>${texto}</a>`;
}

function crearNavegacionPrincipal(activa) {
  return html`
    <nav id="main-navigation" class="navlinks" aria-label="Navegación principal">
      ${lista(ENLACES_PRINCIPALES, (enlace) => crearEnlaceNavegacion(enlace, activa))}
    </nav>
  `;
}

function crearContador(cantidad) {
  return cantidad ? `<span class="badge">${cantidad}</span>` : '';
}

function mostrarEncabezado() {
  $('#header').innerHTML = plantilla('encabezado', {
    logo,
    navegacion: crearNavegacionPrincipal(obtenerSeccionActiva(obtenerRuta())),
    iconoBuscar: icon('search'),
    iconoFavoritos: icon('heart'),
    contadorFavoritos: crearContador(favorites.length),
    rutaCuenta: profile ? 'cuenta' : 'login',
    iconoCuenta: icon('user'),
    iconoCarrito: icon('bag'),
    contadorCarrito: crearContador(cantidadArticulos()),
    iconoMenu: icon('menu'),
  });
}

function mostrarPie() {
  $('#footer').innerHTML = plantilla('pie', { logo, anio: new Date().getFullYear() });
}

function estadoFavorito(producto) {
  return favorites.includes(producto.id);
}

function textoBotonCompra(producto) {
  if (producto.stock) return 'Añadir al carrito';
  return producto.variants?.some((v) => v.stock === null) ? 'Por confirmar' : 'Agotado';
}

function crearTarjetaProducto(p) {
  const guardado = estadoFavorito(p);
  return plantilla('tarjeta-producto', {
    claseFavorito: guardado ? 'selected' : '',
    id: p.id,
    accionFavorito: guardado ? 'Eliminar de' : 'Añadir a',
    nombre: escaparTexto(p.name),
    favoritoActivo: guardado,
    iconoFavorito: guardado ? '♥' : '♡',
    imagen: escaparTexto(imagenProducto(p)),
    origen: escaparTexto(p.origin.toUpperCase()),
    peso: escaparTexto(p.weight.toUpperCase()),
    precio: formatearPrecio(p.price),
    descripcionPrecio: p.category === 'Café' ? 'Por bolsa de 250 g · molido' : 'Por unidad',
    disponibilidad: p.stock ? '' : 'disabled',
    textoCompra: textoBotonCompra(p),
    botonDetalles: crearBoton('Ver detalles', `producto?id=${p.id}`, true, `Ver detalles de ${p.name}`),
  });
}

function crearCuadricula(productos) {
  return `<div class="grid">${lista(productos, crearTarjetaProducto)}</div>`;
}

function crearSeccionProductos(titulo, productos) {
  return html`
    <section class="section">
      <div class="section-head">
        <h2>${titulo}</h2>
        <a class="text-link" href="#tienda">Ver todos los productos ↗</a>
      </div>
      ${crearCuadricula(productos)}
    </section>
  `;
}

function crearOpcion(valor, seleccionado, texto = valor) {
  return `<option value="${escaparTexto(valor)}" ${seleccionado ? 'selected' : ''}>${escaparTexto(texto)}</option>`;
}

function crearFiltro(etiqueta, clave, opciones) {
  return html`
    <label>
      ${etiqueta}
      <select data-filter="${clave}">
        <option value="">Todos</option>
        ${lista(opciones, (opcion) => crearOpcion(opcion, filters[clave] === opcion))}
      </select>
    </label>
  `;
}

const OPCIONES_CUENTA = [
  ['cuenta', 'Mi perfil'],
  ['direcciones', 'Direcciones'],
  ['pedidos', 'Mis pedidos'],
  ['favoritos', 'Favoritos'],
];

function crearMenuCuenta(activa) {
  return plantilla('menu-cuenta', {
    opciones: lista(OPCIONES_CUENTA, ([ruta, texto]) => html`<a href="#${ruta}" ${atributosEnlaceActivo(activa === ruta)}>${texto}</a>`),
  });
}

function crearVacio({ icono = '', titulo, texto, accion = '' }) {
  return html`
    <div class="empty">
      ${icono ? `<div class="big-icon" aria-hidden="true">${icono}</div>` : ''}
      <h2>${titulo}</h2>
      <p>${texto}</p>
      ${accion}
    </div>
  `;
}
