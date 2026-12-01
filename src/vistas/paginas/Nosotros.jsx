import { imgs } from '../../modelos/datos-locales.js';
import { Boton } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';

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

function Productor({ nombre, lugar, detalle }) {
  const tostadores = nombre === 'Tostadores';
  return (
    <article className="panel">
      <img className="producer-image" src={imgs[tostadores ? 'beans' : 'land']} alt={tostadores ? 'Granos de café' : 'Entorno natural del cultivo'} loading="lazy" />
      <h3>{nombre}</h3>
      <div className="eyebrow">{lugar}</div>
      <p>{detalle}</p>
    </article>
  );
}

export function Nosotros() {
  return (
    <div className="wrap">
      <Migas niveles={[{ texto: 'Nosotros' }]} />
      <section className="hero">
        <div>
          <div className="eyebrow">NUESTRAS RAÍCES</div>
          <h1>Una tierra.<br />Muchas historias.</h1>
          <p>
            Mercadillo es el pueblo lojano que da nombre a nuestra marca. De Mercadillo y su vecino Alamor proviene
            nuestro café: una invitación a compartir los sabores y las tradiciones de nuestra tierra.
          </p>
          <Boton ruta="tienda">Descubre nuestros productos →</Boton>
        </div>
        <img src={imgs.land} alt="Paisaje natural y vegetación de montaña" />
      </section>
      <section className="section story">
        <img src={imgs.coffee} alt="Café y su preparación artesanal" loading="lazy" />
        <div>
          <div className="eyebrow">QUIÉNES SOMOS</div>
          <h2>Sabores que nos conectan</h2>
          <p>Queremos acercarte a la tradición lojana mediante una selección de café y productos locales. Creemos en los pequeños detalles y en el valor de compartir lo que nos gusta.</p>
          <p>Este proyecto presenta una experiencia de comercio electrónico inspirada en Loja.</p>
        </div>
      </section>
      <section className="section banner">
        <h2>Nuestra tierra</h2>
        <p>Los paisajes del sur del Ecuador son parte de nuestra identidad. Loja reúne tradiciones, diversidad y una cultura que encuentra en el café un motivo para conversar y compartir.</p>
      </section>
      <section className="section">
        <h2>Quienes hacen posible nuestro café</h2>
        <p>Perfiles ilustrativos de las personas que participan en el proceso.</p>
        <div className="reviews">{PRODUCTORES.map(([n, l, d]) => <Productor key={n} nombre={n} lugar={l} detalle={d} />)}</div>
      </section>
      <section className="section">
        <h2>De la tierra a tu taza</h2>
        <ol className="process" aria-label="De la tierra a tu taza">
          {PROCESO.map((n, i) => <li key={n}><small>0{i + 1}</small><br /><strong>{n}</strong></li>)}
        </ol>
      </section>
      <section className="section">
        <h2>Lo que nos mueve</h2>
        <div className="grid">{VALORES.map(([n, d]) => <div key={n} className="panel"><h3>{n}</h3><p>{d}</p></div>)}</div>
      </section>
      <div className="center"><Boton ruta="tienda">Descubre nuestros productos</Boton></div>
    </div>
  );
}
