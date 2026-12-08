import { useEstado } from '../hooks/useEstado.js';
import { imagenProducto } from '../../modelos/imagenes.js';
import { favoritoRemoto, agregarDesdeTarjeta } from '../../controladores/carrito.js';
import { useAccion } from '../hooks/useAccion.js';
import { Boton, Enlace } from './Enlace.jsx';
import { formatearPrecio } from './formato.js';

function textoBotonCompra(producto) {
  if (producto.stock) return 'Añadir al carrito';
  return producto.variants?.some((v) => v.stock === null) ? 'Por confirmar' : 'Agotado';
}

export function BotonFavorito({ producto, compacto = true }) {
  const { favorites } = useEstado();
  const [ejecutar, ocupado] = useAccion(() => favoritoRemoto(producto.id));
  const guardado = favorites.includes(producto.id);
  if (!compacto) {
    return (
      <button className="btn secondary" type="button" aria-pressed={guardado} disabled={ocupado} onClick={ejecutar}>
        {guardado ? '♥ Guardado' : '♡ Añadir a favoritos'}
      </button>
    );
  }
  return (
    <button className={`heart ${guardado ? 'selected' : ''}`} type="button" aria-pressed={guardado} disabled={ocupado}
      aria-label={`${guardado ? 'Eliminar de' : 'Añadir a'} favoritos: ${producto.name}`} onClick={ejecutar}>
      {guardado ? '♥' : '♡'}
    </button>
  );
}

export function TarjetaProducto({ producto }) {
  const [agregar, ocupado] = useAccion(() => agregarDesdeTarjeta(producto.id));
  const textoCompra = textoBotonCompra(producto);
  const ruta = `producto?id=${producto.id}`;
  return (
    <article className="product">
      <BotonFavorito producto={producto} />
      <Enlace ruta={ruta} className="photo"><img src={imagenProducto(producto)} alt={producto.name} loading="lazy" /></Enlace>
      <div className="product-body">
        <span className="product-meta">{producto.origin.toUpperCase()} · {producto.weight.toUpperCase()}</span>
        <h3><Enlace ruta={ruta}>{producto.name}</Enlace></h3>
        <div className="price">{formatearPrecio(producto.price)}</div>
        <p className="price-caption">{producto.category === 'Café' ? 'Por bolsa de 250 g · molido' : 'Por unidad'}{producto.iva ? ' · más IVA' : ''}</p>
        <div className="buttons">
          <button className="btn" type="button" aria-label={`${textoCompra}: ${producto.name}`} disabled={!producto.stock || ocupado} onClick={agregar}>
            {textoCompra}
          </button>
          <Boton ruta={ruta} secundario etiqueta={`Ver detalles de ${producto.name}`}>Ver detalles</Boton>
        </div>
      </div>
    </article>
  );
}

export function Cuadricula({ productos }) {
  return <div className="grid">{productos.map((p) => <TarjetaProducto key={p.id} producto={p} />)}</div>;
}

export function SeccionProductos({ titulo, productos }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>{titulo}</h2>
        <Enlace ruta="tienda" className="text-link">Ver todos los productos ↗</Enlace>
      </div>
      <Cuadricula productos={productos} />
    </section>
  );
}
