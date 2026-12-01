import { useEstado } from '../hooks/useEstado.js';
import { imgs } from '../../modelos/datos-locales.js';
import { Boton, Enlace } from '../componentes/Enlace.jsx';
import { SeccionProductos } from '../componentes/Productos.jsx';

const CATEGORIAS_PORTADA = [['Café', 'beans'], ['Dulces', 'sweets'], ['Tradicionales', 'food'], ['Regalos', 'gift']];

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

function CategoriaPortada({ nombre, imagen }) {
  return (
    <Enlace ruta={`categoria?tipo=${nombre}`} className="category">
      <img src={imgs[imagen]} alt="" loading="lazy" />
      <span>{nombre === 'Tradicionales' ? 'Productos tradicionales' : nombre} ↗</span>
    </Enlace>
  );
}

function OpinionPortada({ nombre, texto }) {
  return (
    <article className="panel">
      <div className="stars" aria-hidden="true">★★★★★</div>
      <p className="rating-text">5 de 5 estrellas</p>
      <p>“{texto}”</p>
      <strong>{nombre}</strong>
      <p className="small-text">Amante del café</p>
    </article>
  );
}

function Portada() {
  return (
    <section className="hero">
      <div>
        <div className="eyebrow">ORIGEN LOJANO · TRADICIÓN QUE SE COMPARTE</div>
        <h1>Porque con cada taza, te llevamos a sentirte como en Loja</h1>
        <p>Cafe y productos que se hacen con amor y dedicación</p>
        <div className="buttons">
          <Boton ruta="tienda">Comprar ahora</Boton>
          <Boton ruta="nosotros" secundario>Conoce nuestra historia</Boton>
        </div>
        <p className="hero-note">Porque cada proceso lo realizamos con la misma pasión</p>
      </div>
      <div className="hero-media">
        <img src={imgs.cup} alt="Una taza de café recién preparado junto a granos de café" />
        <div className="seal"><strong>100%</strong> origen lojano</div>
      </div>
    </section>
  );
}

function Historia() {
  return (
    <section className="section story">
      <img src={imgs.land} alt="Vegetación y paisaje natural de montaña" loading="lazy" />
      <div className="story-copy">
        <div className="eyebrow">MUCHO MÁS QUE CAFÉ</div>
        <h2 className="story-title">Nuestra tierra.<br />Nuestra esencia.</h2>
        <p>
          Nuestro café viene de Mercadillo y Alamor, dos pueblos vecinos de Loja. Celebramos los sabores que nos
          conectan con nuestra tierra. Cada producto es una invitación a conocer nuestra tradición y a disfrutar las
          cosas hechas con dedicación.
        </p>
        <Boton ruta="nosotros" secundario>Conoce nuestra historia →</Boton>
      </div>
    </section>
  );
}

export function Inicio() {
  const { products } = useEstado();
  return (
    <>
      <div className="promo">ENVÍOS A TODO EL ECUADOR · DIRECTO DE NUESTRA TIERRA</div>
      <div className="wrap">
        <Portada />
        <section className="section">
          <div className="section-head">
            <div>
              <div className="eyebrow">EXPERIMENTA TU SIGUIENTE OBSESIÓN</div>
              <h2 className="category-title">Nuestros productos</h2>
            </div>
            <Enlace ruta="tienda" className="text-link">Descubrir todo ↗</Enlace>
          </div>
          <div className="grid">{CATEGORIAS_PORTADA.map(([n, i]) => <CategoriaPortada key={n} nombre={n} imagen={i} />)}</div>
        </section>
        <SeccionProductos titulo="Productos destacados" productos={products.slice(0, 4)} />
        <Historia />
        <SeccionProductos titulo="Los más vendidos" productos={products.slice(4, 8)} />
        <div className="benefits">{BENEFICIOS.map(([t, d]) => <div key={t}><strong>{t}</strong><span>{d}</span></div>)}</div>
        <section className="section">
          <div className="center">
            <div className="eyebrow">MOMENTOS QUE SE COMPARTEN</div>
            <h2 className="reviews-title">Lo que dicen nuestros clientes</h2>
            <p className="demo-note">Opiniones ilustrativas para esta demostración.</p>
          </div>
          <div className="reviews">{OPINIONES_PORTADA.map(([n, t]) => <OpinionPortada key={n} nombre={n} texto={t} />)}</div>
        </section>
      </div>
    </>
  );
}
