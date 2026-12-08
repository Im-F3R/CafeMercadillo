import { useState } from 'react';
import { useEstado } from '../hooks/useEstado.js';
import { useFormulario, FormularioContexto } from '../hooks/useFormulario.js';
import { buscarProducto } from '../../modelos/catalogo.js';
import { imagenProducto } from '../../modelos/imagenes.js';
import { precioLinea } from '../../modelos/carrito.js';
import { pedidosDelUsuario } from '../../modelos/cuenta.js';
import { consultarPedido, filtrarPedidos } from '../../controladores/cuenta.js';
import { Boton } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';
import { Campo } from '../componentes/Campo.jsx';
import { MenuCuenta, PaginaVacia, Vacio } from '../componentes/Comunes.jsx';
import { formatearPrecio, fechaLocal } from '../componentes/formato.js';

const ETAPAS = ['Recibido', 'Preparando', 'Enviado', 'Entregado'];
const ESTADOS_POR_FILTRO = { Todos: null, 'En proceso': ['Recibido', 'Preparando'], Enviados: ['Enviado'], Entregados: ['Entregado'] };

export function estadoPagoVisible(estado) {
  return estado === 'SIMULADO' ? 'Registrado · Sin cargo bancario' : estado || 'PENDIENTE';
}

function productoDeItem(item) {
  if (item.name) return { name: item.name, image: item.image, weight: item.weight };
  return buscarProducto(item.id) || { name: 'Producto', image: 'favicon.svg', weight: '' };
}

function ItemPedido({ item }) {
  const p = productoDeItem(item);
  return (
    <div className="cart-row">
      <img src={imagenProducto({ ...p, id: item.id }, item.presentation, item.weight)} alt={p.name} />
      <div className="info">
        <strong>{p.name}</strong>
        <p>{item.presentation} · {item.weight || p.weight} · Cantidad: {item.qty}</p>
      </div>
      <strong>{formatearPrecio(precioLinea(item) * item.qty)}</strong>
    </div>
  );
}

function estadoEtapa(indice, actual) {
  if (indice === actual) return 'Estado actual';
  return indice < actual ? 'Completado' : 'Pendiente';
}

function ProgresoPedido({ estado }) {
  const actual = ETAPAS.indexOf(estado);
  return (
    <ol className="steps order-progress" aria-label="Seguimiento del pedido">
      {ETAPAS.map((etapa, indice) => (
        <li key={etapa} className={indice === actual ? 'active' : undefined} aria-current={indice === actual ? 'step' : undefined}>
          {etapa}<span className="sr-only">{estadoEtapa(indice, actual)}</span>
        </li>
      ))}
    </ol>
  );
}

export function DetallePedido({ pedido }) {
  return (
    <div className="panel order">
      <div className="order-head">
        <h2 className="order-title">Pedido #{pedido.number}</h2>
        <span className="status">{pedido.status}</span>
      </div>
      <p>{fechaLocal(pedido.date)} · {pedido.payment} · Estado del pago: {estadoPagoVisible(pedido.paymentStatus)}</p>
      <ProgresoPedido estado={pedido.status} />
      {pedido.tracking?.length > 0 && <ul>{pedido.tracking.map((t, i) => <li key={i}>{t.fecha}: {t.estado}</li>)}</ul>}
      {pedido.items.map((item, i) => <ItemPedido key={i} item={item} />)}
      <div className="sumrow"><span>Dirección</span><span>{pedido.address}, {pedido.city}</span></div>
      {pedido.subtotal !== null && (
        <div className="sumrow"><span>{pedido.iva ? 'Subtotal sin IVA' : 'Subtotal'}</span><span>{formatearPrecio(pedido.subtotal)}</span></div>
      )}
      {pedido.iva > 0 && <div className="sumrow"><span>IVA</span><span>{formatearPrecio(pedido.iva)}</span></div>}
      {pedido.envio !== null && <div className="sumrow"><span>Envío</span><span>{Number(pedido.envio) ? formatearPrecio(pedido.envio) : 'Gratis'}</span></div>}
      <div className="sumrow total"><span>Total</span><span>{formatearPrecio(pedido.total)}</span></div>
    </div>
  );
}

function ResumenPedido({ pedido }) {
  return (
    <article className="panel order">
      <div className="order-head"><h3>Pedido #{pedido.number}</h3><span className="status">{pedido.status}</span></div>
      <p>{fechaLocal(pedido.date)} · {pedido.items.reduce((s, i) => s + i.qty, 0)} productos</p>
      <div className="order-head">
        <strong>Total: {formatearPrecio(pedido.total)}</strong>
        <Boton ruta={`pedidos?id=${pedido.number}`} secundario etiqueta={`Ver detalle del pedido ${pedido.number}`}>Ver detalle</Boton>
      </div>
    </article>
  );
}

function ListaPedidos({ pedidos, filtro }) {
  const estados = ESTADOS_POR_FILTRO[filtro];
  const filtrados = pedidos.filter((p) => !estados || estados.includes(p.status));
  const cantidadCon = (f) => pedidos.filter((p) => !ESTADOS_POR_FILTRO[f] || ESTADOS_POR_FILTRO[f].includes(p.status)).length;
  return (
    <>
      <div className="chips">
        {Object.keys(ESTADOS_POR_FILTRO).map((f) => (
          <button key={f} type="button" className={`chip ${f === filtro ? 'active' : ''}`} aria-pressed={f === filtro}
            onClick={() => filtrarPedidos(f, cantidadCon(f))}>{f}</button>
        ))}
      </div>
      {filtrados.length ? filtrados.map((p) => <ResumenPedido key={p.number} pedido={p} />) : (
        <Vacio titulo="No hay pedidos en esta sección" texto="Tus pedidos aparecerán aquí cuando completes una compra.">
          <Boton ruta="tienda">Explorar productos</Boton>
        </Vacio>
      )}
    </>
  );
}

export function Pedidos({ ruta }) {
  const { profile, orderFilter } = useEstado();
  if (!profile) return <Seguimiento ruta={ruta} />;
  const pedidos = pedidosDelUsuario();
  const seleccionado = pedidos.find((o) => String(o.number) === ruta.params.get('id'));
  return (
    <div className="wrap">
      <Migas niveles={[{ texto: 'Mi cuenta', ruta: 'cuenta' }, { texto: 'Mis pedidos' }]} />
      <h1 className="page-title">Mis pedidos</h1>
      <div className="account">
        <MenuCuenta activa="pedidos" />
        <div>
          <h2 className="sr-only">Historial de pedidos</h2>
          {seleccionado
            ? <><Boton ruta="pedidos" secundario>← Todos los pedidos</Boton><DetallePedido pedido={seleccionado} /></>
            : <ListaPedidos pedidos={pedidos} filtro={orderFilter} />}
        </div>
      </div>
    </div>
  );
}

export function Seguimiento({ ruta }) {
  const { profile } = useEstado();
  const [resultado, setResultado] = useState(undefined);
  const formulario = useFormulario(async (datos) => setResultado(await consultarPedido(datos)));
  if (!profile) {
    return <PaginaVacia titulo="Tu cuenta Mercadillo" texto="Inicia sesión para administrar tu perfil."><Boton ruta="login">Iniciar sesión para consultar pedidos</Boton></PaginaVacia>;
  }
  return (
    <div className="wrap narrow">
      <Migas niveles={[{ texto: 'Consultar pedido' }]} />
      <h1 className="page-title">Consulta tu pedido</h1>
      <p>Consulta los pedidos de tu cuenta mediante su número y tu correo.</p>
      <FormularioContexto.Provider value={formulario.contexto}>
        <form className="panel" noValidate onSubmit={formulario.alEnviar}>
          <Campo etiqueta="Número de pedido" nombre="number" defaultValue={ruta.params.get('id') || ''} />
          <Campo etiqueta="Correo de la compra" nombre="email" tipo="email" />
          <button className="btn full" type="submit" disabled={formulario.enviando}>Consultar estado</button>
        </form>
      </FormularioContexto.Provider>
      <p className="demo-note">Tus pedidos se guardan en tu cuenta y se pueden consultar desde otros dispositivos.</p>
      <p id="tracking-status" role="status" aria-live="polite" aria-atomic="true">
        {resultado && `Pedido ${resultado.number} encontrado. Estado: ${resultado.status}.`}
        {resultado === null && 'No encontramos un pedido con esos datos en tu cuenta.'}
      </p>
      <div id="tracking-result">
        {resultado && <DetallePedido pedido={resultado} />}
        {resultado === null && <div className="panel"><p>No encontramos un pedido con esos datos en tu cuenta.</p></div>}
      </div>
    </div>
  );
}
