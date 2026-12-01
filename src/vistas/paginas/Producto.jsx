import { useEffect, useRef, useState } from 'react';
import { useEstado } from '../hooks/useEstado.js';
import { useAccion } from '../hooks/useAccion.js';
import { useFormulario, FormularioContexto } from '../hooks/useFormulario.js';
import { buscarProducto } from '../../modelos/catalogo.js';
import { imagenesLocales } from '../../modelos/imagenes.js';
import { imgs } from '../../modelos/datos-locales.js';
import {
  calcularSeleccion, moliendaSincronizada, DESPLAZAMIENTO_PESTANAS, cargarOpiniones, puedeOpinar, guardarOpinion,
} from '../../controladores/producto.js';
import { agregarRemoto } from '../../controladores/carrito.js';
import { mostrarMensaje, enfocar } from '../../controladores/mensajes.js';
import { Boton } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';
import { BotonFavorito, SeccionProductos } from '../componentes/Productos.jsx';
import { PaginaVacia } from '../componentes/Comunes.jsx';
import { MensajeError, useDescripcionCampo } from '../componentes/Campo.jsx';
import { formatearPrecio } from '../componentes/formato.js';

const APARTADOS = [['descripcion', 'Descripción'], ['origen', 'Origen'], ['caracteristicas', 'Características'], ['preparacion', 'Preparación recomendada'], ['conservacion', 'Conservación']];
const MOLIENDAS = ['Media · filtrado', 'Fina · espresso', 'Gruesa · prensa francesa', 'Sin molienda'];
const PERFIL_CAFE = [['Aroma', 10], ['Cuerpo', 8], ['Dulzor', 8], ['Acidez', 6], ['Tostado', 6]];

function presentacionesProducto(p) {
  if (p.variants) return [...new Set(p.variants.map((v) => v.presentation))];
  return p.category === 'Café' ? ['Molido', 'En grano'] : ['Unidad'];
}

function pesosProducto(p) {
  if (p.variants) return [...new Set(p.variants.map((v) => v.weight))];
  return p.category === 'Café' ? ['250 g', '450 g', '900 g'] : [p.weight];
}

function textoApartado(descripcion, titulo, indice) {
  const linea = descripcion.split('\n').find((texto) => texto.startsWith(titulo + ':'));
  if (linea) return linea.slice(titulo.length + 1).trim();
  return indice === 0 ? descripcion : 'Consulta las indicaciones del producto.';
}

function textosPredeterminados(p) {
  const esCafe = p.category === 'Café';
  return {
    descripcion: 'Una selección artesanal para disfrutar el sabor y la tradición lojana.',
    origen: `Origen de referencia: ${p.origin}, provincia de Loja, Ecuador.`,
    caracteristicas: esCafe
      ? `Tostado ${p.roast.toLowerCase()}, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.`
      : `Producto tradicional seleccionado. Presentación: ${p.weight}.`,
    preparacion: esCafe
      ? 'Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.'
      : 'Disfruta el producto según su presentación y consulta las indicaciones de su envase.',
    conservacion: 'Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.',
  };
}

export function informacionProducto(p) {
  const predeterminados = textosPredeterminados(p);
  return APARTADOS.map(([id, titulo], indice) => ({
    id, titulo, texto: p.description ? textoApartado(p.description, titulo, indice) : predeterminados[id],
  }));
}

function Selector({ id, etiqueta, valor, opciones, alCambiar, deshabilitado = false, className }) {
  return (
    <label className={className}>
      {etiqueta}
      <select id={id} value={valor} disabled={deshabilitado} onChange={(e) => alCambiar(e.target.value)}>
        {opciones.map((opcion) => <option key={opcion}>{opcion}</option>)}
      </select>
    </label>
  );
}

function Miniaturas({ producto, alElegir }) {
  if (imagenesLocales[producto.id]) return null;
  return [producto.image, imgs.cup, imgs.beans].map((imagen, i) => (
    <button key={imagen + i} type="button" aria-label={`Ver fotografía ${i + 1}`} onClick={() => alElegir(imagen)}>
      <img src={imagen} alt={`Vista ${i + 1}`} loading="lazy" />
    </button>
  ));
}

function useSeleccion(p) {
  const [seleccion, setSeleccion] = useState({
    presentacion: presentacionesProducto(p)[0], peso: pesosProducto(p)[0], molienda: 'Media · filtrado', cantidad: '1',
  });
  const cambiar = (cambios) => setSeleccion((actual) => {
    const siguiente = { ...actual, ...cambios };
    return { ...siguiente, molienda: moliendaSincronizada(siguiente.presentacion, siguiente.molienda) };
  });
  return [seleccion, cambiar];
}

function Compra({ producto }) {
  const [seleccion, cambiar] = useSeleccion(producto);
  const [fotoGaleria, setFotoGaleria] = useState(null);
  const calculo = calcularSeleccion(producto, seleccion);
  const cantidadRef = useRef(null);
  const [agregar, ocupado] = useAccion(() => {
    if (!cantidadRef.current.reportValidity()) return undefined;
    return agregarRemoto(producto.id, calculo.cantidad, seleccion.presentacion, seleccion.peso, seleccion.molienda);
  });
  const esCafe = producto.category === 'Café';
  return (
    <section className="detail">
      <div>
        <img id="detail-photo" className="detail-image" src={fotoGaleria || calculo.imagen} alt={calculo.textoAlternativo} />
        <div className="thumbs"><Miniaturas producto={producto} alElegir={setFotoGaleria} /></div>
      </div>
      <div>
        <div className="eyebrow">{producto.origin} · SELECCIÓN MERCADILLO</div>
        <h1>{producto.name}</h1>
        <div className="stars" aria-hidden="true">★★★★★</div>
        <p className="demo-note">Valoración ilustrativa: 5 de 5 estrellas.</p>
        <div className="price product-unit-price" id="unit-price">{calculo.precio === null ? 'No disponible' : formatearPrecio(calculo.precio)}</div>
        <p id="price-description" className="price-description">{calculo.descripcionPrecio}</p>
        <div className="stock">{calculo.disponibilidad}</div>
        <p>Una selección que celebra los sabores de nuestra tierra. Ideal para acompañar tus momentos favoritos.</p>
        <div className="fields">
          <Selector id="presentation" etiqueta="Presentación" valor={seleccion.presentacion} opciones={presentacionesProducto(producto)} alCambiar={(v) => { setFotoGaleria(null); cambiar({ presentacion: v }); }} />
          <Selector id="weight" etiqueta="Peso" valor={seleccion.peso} opciones={pesosProducto(producto)} alCambiar={(v) => { setFotoGaleria(null); cambiar({ peso: v }); }} />
        </div>
        {esCafe && <Selector id="grind" className="spaced-field" etiqueta="Tipo de molienda" valor={seleccion.molienda} opciones={MOLIENDAS}
          deshabilitado={seleccion.presentacion === 'En grano'} alCambiar={(v) => cambiar({ molienda: v })} />}
        <div className="purchase-total">
          <label>
            Cantidad
            <input ref={cantidadRef} className="quantity-input" id="product-qty" type="number" min="1" max="99"
              value={seleccion.cantidad} onChange={(e) => cambiar({ cantidad: e.target.value })} />
          </label>
          <div aria-live="polite">
            <span id="quantity-description">{calculo.descripcionCantidad}</span>
            <strong id="selection-total">{calculo.total === null ? '—' : formatearPrecio(calculo.total)}</strong>
          </div>
        </div>
        <p className="demo-note">La molienda no tiene recargo. El envío se calcula en el carrito.</p>
        <div className="buttons">
          <button className="btn" type="button" data-action="add-detail" disabled={!calculo.puedeComprar || ocupado} onClick={agregar}>Añadir al carrito →</button>
          <BotonFavorito producto={producto} compacto={false} />
        </div>
        <p className="demo-note">Envíos nacionales · Producto seleccionado · Compra de demostración</p>
      </div>
    </section>
  );
}

function Pestanas({ producto }) {
  const apartados = informacionProducto(producto);
  const [activa, setActiva] = useState(0);
  const pestanasRef = useRef([]);
  const alTeclear = (evento) => {
    const mover = DESPLAZAMIENTO_PESTANAS[evento.key];
    if (!mover) return;
    evento.preventDefault();
    const destino = mover(activa, apartados.length);
    setActiva(destino);
    pestanasRef.current[destino]?.focus();
  };
  return (
    <div className="product-information">
      <div className="product-tabs" role="tablist" aria-label="Información del producto" aria-orientation="horizontal" onKeyDown={alTeclear}>
        {apartados.map((apartado, indice) => (
          <button key={apartado.id} ref={(el) => { pestanasRef.current[indice] = el; }} id={`tab-${apartado.id}`}
            className={`product-tab ${indice === activa ? 'active' : ''}`} type="button" role="tab"
            aria-selected={indice === activa} aria-controls="product-information-panel" tabIndex={indice === activa ? 0 : -1}
            onClick={() => setActiva(indice)}>{apartado.titulo}</button>
        ))}
      </div>
      <div id="product-information-panel" className="product-information-panel" role="tabpanel" aria-labelledby={`tab-${apartados[activa].id}`} tabIndex={0}>
        <h3>{apartados[activa].titulo}</h3>
        <p>{apartados[activa].texto}</p>
      </div>
    </div>
  );
}

function PuntuacionCafe({ nombre, valor }) {
  return (
    <div className="coffee-score" role="group" aria-label={`${nombre}: ${valor} de 10`}>
      <div className="coffee-score-title"><span>{nombre}</span><strong>{valor}<small>/10</small></strong></div>
      <div className="coffee-scale" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => <span key={i} className={`coffee-scale-step ${i < valor ? 'filled' : ''}`} />)}
      </div>
      <div className="coffee-scale-labels" aria-hidden="true"><span>1</span><span>10</span></div>
    </div>
  );
}

function PerfilCafe() {
  return (
    <section className="section">
      <h2>Perfil del café</h2>
      <p className="demo-note">Intensidad de 1 a 10: 1 es baja y 10 es alta. Valores ilustrativos de demostración.</p>
      <div className="coffee-profile">{PERFIL_CAFE.map(([n, v]) => <PuntuacionCafe key={n} nombre={n} valor={v} />)}</div>
    </section>
  );
}

function useOpiniones(producto, version) {
  const [opiniones, setOpiniones] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let vigente = true;
    cargarOpiniones(producto).then((lista) => vigente && setOpiniones(lista)).catch(() => vigente && setError(true));
    return () => { vigente = false; };
  }, [producto.code, version]);
  return { opiniones, error };
}

function CampoTexto({ etiqueta, nombre, multilinea = false, ...atributos }) {
  const { id, error, descritoPor, limpiar } = useDescripcionCampo(nombre);
  const Control = multilinea ? 'textarea' : 'input';
  return (
    <label>
      {etiqueta}
      <Control id={id} name={nombre} required aria-describedby={descritoPor} aria-invalid={error ? 'true' : undefined} onInput={limpiar} {...atributos} />
      <MensajeError id={`${id}-error`} mensaje={error} />
    </label>
  );
}

function FormularioOpinion({ producto, alGuardar }) {
  const formulario = useFormulario(async (datos) => {
    if (await guardarOpinion(producto, datos)) { mostrarMensaje('Opinión guardada'); alGuardar(); }
  });
  const primerCampo = useRef(null);
  useEffect(() => enfocar(primerCampo.current?.querySelector('input')), []);
  return (
    <FormularioContexto.Provider value={formulario.contexto}>
      <form ref={primerCampo} className="panel spaced-panel" id="review-form" noValidate onSubmit={formulario.alEnviar}>
        <CampoTexto etiqueta="Nombre" nombre="name" maxLength={80} />
        <label>Valoración<select name="rating">{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></label>
        <CampoTexto etiqueta="Tu opinión" nombre="review" multilinea maxLength={500} />
        <button className="btn full" disabled={formulario.enviando}>Guardar opinión de demostración</button>
      </form>
    </FormularioContexto.Provider>
  );
}

function Opiniones({ producto }) {
  const [abierto, setAbierto] = useState(false);
  const [version, setVersion] = useState(0);
  const { opiniones, error } = useOpiniones(producto, version);
  const alternar = () => { if (puedeOpinar()) setAbierto(!abierto); };
  return (
    <section className="section">
      <div className="section-head">
        <h2>Opiniones</h2>
        <button className="btn secondary" type="button" aria-controls="review-form" aria-expanded={abierto} onClick={alternar}>Escribir opinión</button>
      </div>
      {abierto && <FormularioOpinion producto={producto} alGuardar={() => { setAbierto(false); setVersion(version + 1); }} />}
      <div id="user-reviews">
        {error && 'No se pudieron cargar las opiniones. Vuelve a intentarlo.'}
        {opiniones && !opiniones.length && <p>Todavía no hay opiniones.</p>}
        {opiniones?.map((o, i) => (
          <article key={i} className="panel review-item"><p>{Number(o.calificacion)} de 5 estrellas</p><p>{o.comentario}</p><p>{o.fecha}</p></article>
        ))}
      </div>
    </section>
  );
}

export function Producto({ ruta }) {
  const { products } = useEstado();
  const producto = buscarProducto(ruta.params.get('id') || 1);
  if (!producto) {
    return <PaginaVacia titulo="Producto no encontrado"><Boton ruta="tienda">Volver a la tienda</Boton></PaginaVacia>;
  }
  const relacionados = products.filter((x) => x.id !== producto.id && x.category === producto.category).slice(0, 4);
  return (
    <div className="wrap" key={producto.code}>
      <Migas niveles={[{ texto: producto.category, ruta: `categoria?tipo=${encodeURIComponent(producto.category)}` }, { texto: producto.name }]} />
      <Compra producto={producto} />
      <section className="section" aria-labelledby="product-info-title">
        <h2 id="product-info-title">Información del producto</h2>
        <Pestanas producto={producto} />
      </section>
      {producto.category === 'Café' && <PerfilCafe />}
      <Opiniones producto={producto} />
      <SeccionProductos titulo="También te puede gustar" productos={relacionados} />
    </div>
  );
}
