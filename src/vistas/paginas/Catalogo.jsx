import { useEffect, useState } from 'react';
import { useEstado } from '../hooks/useEstado.js';
import { contextoCatalogo, resultadosCatalogo, totalPaginas, productosDePagina } from '../../modelos/filtros.js';
import {
  aplicarFiltro, valorDeFiltro, cambiarOrden, cambiarPagina, cambiarSubcategoria, limpiarFiltros, alternarFiltros, buscarProductos,
} from '../../controladores/catalogo.js';
import { Boton } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';
import { Cuadricula, SeccionProductos } from '../componentes/Productos.jsx';
import { Filtro, Vacio } from '../componentes/Comunes.jsx';
import { formatearPrecio } from '../componentes/formato.js';

const ORDENES = [['recommended', 'Recomendados'], ['low', 'Precio: menor a mayor'], ['high', 'Precio: mayor a menor'], ['name', 'Nombre']];
const SUBCATEGORIAS_CAFE = ['En grano', 'Molido', 'Especial', 'Packs'];
const alCambiarFiltro = (clave, control) => aplicarFiltro(clave, valorDeFiltro(clave, control));

function MigasCatalogo({ ruta, categoria }) {
  if (categoria) return <Migas niveles={[{ texto: 'Tienda', ruta: 'tienda' }, { texto: categoria }]} />;
  return <Migas niveles={[{ texto: ruta.name === 'busqueda' ? 'Búsqueda' : 'Tienda' }]} />;
}

function Buscador({ consulta }) {
  const enviar = (evento) => {
    evento.preventDefault();
    buscarProductos(Object.fromEntries(new FormData(evento.currentTarget)));
  };
  return (
    <form className="searchbar" onSubmit={enviar}>
      <input name="q" type="search" defaultValue={consulta} placeholder="Busca tu próximo favorito" aria-label="Buscar productos" />
      <button className="btn">Buscar</button>
    </form>
  );
}

function BannerCategoria({ categoria }) {
  const esCafe = categoria === 'Café';
  return (
    <div className="banner">
      <div className="eyebrow">SABORES CON ORIGEN</div>
      <h1>{esCafe ? 'Café lojano' : categoria}</h1>
      <p>{esCafe ? 'Descubre café de Mercadillo y Alamor, dos pueblos vecinos de Loja.' : 'Pequeños tesoros de nuestra tierra, para disfrutar y compartir.'}</p>
    </div>
  );
}

function tituloCatalogo(ruta, consulta) {
  if (ruta.name !== 'busqueda') return 'Nuestra tienda';
  return consulta ? `Resultados para “${consulta}”` : 'Encuentra tu favorito';
}

function TituloCatalogo({ ruta, categoria, consulta }) {
  if (categoria) return <BannerCategoria categoria={categoria} />;
  return (
    <>
      <h1 className="page-title">{tituloCatalogo(ruta, consulta)}</h1>
      <p>Café de origen y sabores tradicionales. De Loja, para ti.</p>
    </>
  );
}

function Subcategorias({ filtros }) {
  return (
    <div className="chips">
      {SUBCATEGORIAS_CAFE.map((nombre) => (
        <button key={nombre} type="button" className={`chip ${filtros.presentation === nombre ? 'active' : ''}`}
          aria-pressed={filtros.presentation === nombre} onClick={() => cambiarSubcategoria(nombre)}>{nombre}</button>
      ))}
    </div>
  );
}

function PanelFiltros({ categoria, filtros, abierto }) {
  return (
    <aside className={`filters ${abierto ? 'open' : ''}`} id="filters" hidden={!abierto}>
      <h2 className="filter-title">Filtrar productos</h2>
      {!categoria && <Filtro etiqueta="Categoría" clave="category" opciones={['Café', 'Dulces', 'Tradicionales', 'Regalos']} alCambiar={alCambiarFiltro} />}
      <label>
        Precio máximo: {formatearPrecio(filtros.price)}
        <input type="range" min="3" max="50" value={filtros.price} onChange={(e) => alCambiarFiltro('price', e.target)} />
      </label>
      <Filtro etiqueta="Presentación / molienda" clave="presentation" opciones={['En grano', 'Molido']} alCambiar={alCambiarFiltro} />
      <Filtro etiqueta="Origen" clave="origin" opciones={['Mercadillo', 'Alamor']} alCambiar={alCambiarFiltro} />
      {categoria === 'Café' && <Filtro etiqueta="Tostado" clave="roast" opciones={['Medio', 'Oscuro']} alCambiar={alCambiarFiltro} />}
      {categoria === 'Café' && <Filtro etiqueta="Peso" clave="weight" opciones={['250 g', '450 g', '900 g']} alCambiar={alCambiarFiltro} />}
      <label>
        <input type="checkbox" checked={filtros.stock} onChange={(e) => alCambiarFiltro('stock', e.target)} />
        Solo disponibles
      </label>
      <button className="btn secondary" type="button" onClick={() => limpiarFiltros(false)}>Limpiar filtros</button>
    </aside>
  );
}

function Paginacion({ pagina, paginas }) {
  return (
    <nav className="pagination" aria-label="Paginación">
      <button className="chip" type="button" disabled={pagina === 1} onClick={() => cambiarPagina(pagina - 1)}>Anterior</button>
      {Array.from({ length: paginas }, (_, i) => i + 1).map((numero) => (
        <button key={numero} type="button" className={`chip ${pagina === numero ? 'active' : ''}`} aria-label={`Página ${numero}`}
          aria-current={pagina === numero ? 'page' : undefined} onClick={() => cambiarPagina(numero)}>{numero}</button>
      ))}
      <button className="chip" type="button" disabled={pagina === paginas} onClick={() => cambiarPagina(pagina + 1)}>Siguiente</button>
    </nav>
  );
}

function CatalogoVacio() {
  return (
    <Vacio icono="⌕" titulo="No encontramos productos" texto="Prueba otra búsqueda o explora nuestro catálogo.">
      <button className="btn" type="button" onClick={() => limpiarFiltros(true)}>Ver todos los productos</button>
    </Vacio>
  );
}

function InformacionCafe() {
  return (
    <section className="section banner">
      <h2>Conoce el café lojano</h2>
      <p>La altura, el clima y el cuidado en el tostado dan lugar a perfiles aromáticos que invitan a disfrutar cada taza.</p>
      <Boton ruta="nosotros" secundario>Leer más</Boton>
    </section>
  );
}

// En pantallas anchas los filtros empiezan abiertos; se decide tras montar para no romper la hidratación.
function useFiltrosAbiertos(preferencia) {
  const [anchoGrande, setAnchoGrande] = useState(true);
  useEffect(() => setAnchoGrande(window.matchMedia('(min-width: 60rem)').matches), []);
  return preferencia ?? anchoGrande;
}

export function Catalogo({ ruta }) {
  const { filters, sort, page, filtrosAbiertos, products } = useEstado();
  const contexto = contextoCatalogo(ruta);
  const resultados = resultadosCatalogo(ruta);
  const paginas = totalPaginas(resultados.length);
  const pagina = Math.min(page, paginas);
  const abierto = useFiltrosAbiertos(filtrosAbiertos);
  return (
    <div className="wrap">
      <MigasCatalogo {...contexto} />
      {ruta.name === 'busqueda' && <Buscador consulta={contexto.consulta} />}
      <TituloCatalogo {...contexto} />
      {contexto.categoria === 'Café' && <Subcategorias filtros={filters} />}
      <div className="toolbar">
        <span id="catalog-count">{resultados.length} productos encontrados</span>
        <div>
          <select id="sort" aria-label="Ordenar productos" value={sort} onChange={(e) => cambiarOrden(e.target.value)}>
            {ORDENES.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
          </select>
          <button className="chip" type="button" aria-controls="filters" aria-expanded={abierto} onClick={() => alternarFiltros(abierto)}>
            Filtros <span aria-hidden="true">☷</span>
          </button>
        </div>
      </div>
      <div className={`catalog ${abierto ? '' : 'filters-hidden'}`}>
        <PanelFiltros categoria={contexto.categoria} filtros={filters} abierto={abierto} />
        <section aria-labelledby="catalog-products-title">
          <h2 id="catalog-products-title" className="sr-only">Productos encontrados</h2>
          {resultados.length ? <Cuadricula productos={productosDePagina(resultados, pagina)} /> : <CatalogoVacio />}
          {resultados.length > 0 && <Paginacion pagina={pagina} paginas={paginas} />}
        </section>
      </div>
      {!resultados.length && <SeccionProductos titulo="Productos que podrían interesarte" productos={products.slice(0, 4)} />}
      {contexto.categoria === 'Café' && <InformacionCafe />}
    </div>
  );
}

