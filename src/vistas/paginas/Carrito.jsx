import { useEstado } from '../hooks/useEstado.js';
import { useAccion } from '../hooks/useAccion.js';
import { buscarProducto } from '../../modelos/catalogo.js';
import { imagenProducto } from '../../modelos/imagenes.js';
import { precioLinea, subtotalCarrito, ivaCarrito, costoEnvio, totalCarrito, etiquetaIva } from '../../modelos/carrito.js';
import { cambiarCantidad, eliminarDelCarrito } from '../../controladores/carrito.js';
import { Boton, Enlace } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';
import { Vacio } from '../componentes/Comunes.jsx';
import { formatearPrecio } from '../componentes/formato.js';

function descripcionLinea(linea, producto) {
  return `${linea.presentation} · ${linea.weight || producto.weight}${linea.grind ? ' · ' + linea.grind : ''}`;
}

function FilaCarrito({ linea, indice }) {
  const p = buscarProducto(linea.id);
  const etiqueta = `${p.name}, ${linea.weight || p.weight}, ${linea.presentation}`;
  const [eliminar, eliminando] = useAccion(() => eliminarDelCarrito(indice));
  const [reducir, reduciendo] = useAccion(() => cambiarCantidad(indice, -1));
  const [aumentar, aumentando] = useAccion(() => cambiarCantidad(indice, 1));
  return (
    <article className="cart-row">
      <img src={imagenProducto(p, linea.presentation, linea.weight)} alt={p.name} />
      <div className="info">
        <h3 className="cart-product-title"><Enlace ruta={`producto?id=${p.id}`}>{p.name}</Enlace></h3>
        <p className="cart-product-description">{descripcionLinea(linea, p)}</p>
        <button className="chip" type="button" disabled={eliminando} aria-label={`Eliminar ${etiqueta}`} onClick={eliminar}>Eliminar</button>
      </div>
      <div className="qty">
        <button type="button" disabled={reduciendo} aria-label={`Reducir cantidad de ${etiqueta}`} onClick={reducir}>−</button>
        <span>{linea.qty}</span>
        <button type="button" disabled={aumentando} aria-label={`Aumentar cantidad de ${etiqueta}`} onClick={aumentar}>+</button>
      </div>
      <strong>{formatearPrecio(precioLinea(linea) * linea.qty)}</strong>
    </article>
  );
}

function LineaResumen({ linea }) {
  return (
    <div className="sumrow">
      <span>{buscarProducto(linea.id)?.name || 'Producto'} × {linea.qty}</span>
      <span>{formatearPrecio(precioLinea(linea) * linea.qty)}</span>
    </div>
  );
}

function AccionesCarrito() {
  return (
    <>
      <div className="buttons">
        <Boton ruta="checkout">Continuar al pago →</Boton>
        <Boton ruta="tienda" secundario>Seguir comprando</Boton>
      </div>
      <p className="demo-note">Los precios y existencias se confirman al registrar el pedido.</p>
    </>
  );
}

export function Resumen({ enPago = false, enviando = false }) {
  const { cart } = useEstado();
  const subtotal = subtotalCarrito();
  const iva = ivaCarrito();
  const envio = costoEnvio(subtotal, iva);
  return (
    <aside className="panel summary">
      <h2 className="summary-title">{enPago ? 'Tu pedido' : 'Resumen de compra'}</h2>
      {enPago && cart.map((linea) => <LineaResumen key={linea.variant} linea={linea} />)}
      <div className="sumrow"><span>Subtotal sin IVA</span><span>{formatearPrecio(subtotal)}</span></div>
      <div className="sumrow"><span>{etiquetaIva()}</span><span>{formatearPrecio(iva)}</span></div>
      <div className="sumrow"><span>Envío</span><span>{envio ? formatearPrecio(envio) : 'Gratis'}</span></div>
      <div className="sumrow total"><span>Total a pagar</span><span>{formatearPrecio(totalCarrito())}</span></div>
      {enPago
        ? <button className="btn full" type="submit" form="checkout-form" disabled={enviando}>Pagar {formatearPrecio(totalCarrito())} →</button>
        : <AccionesCarrito />}
      <p className="demo-note">Los precios de los productos no incluyen IVA; se suma al pagar. Envío gratuito desde $35 con IVA.</p>
    </aside>
  );
}

export function Carrito() {
  const { cart } = useEstado();
  return (
    <div className="wrap">
      <Migas niveles={[{ texto: 'Carrito' }]} />
      <h1 className="page-title">Tu carrito</h1>
      {cart.length ? (
        <div className="two-col">
          <div>
            <h2>Productos en tu carrito</h2>
            {cart.map((linea, indice) => <FilaCarrito key={linea.variant} linea={linea} indice={indice} />)}
          </div>
          <Resumen />
        </div>
      ) : (
        <Vacio icono="♧" titulo="Tu próxima taza te espera" texto="Aún no tienes productos en tu carrito.">
          <Boton ruta="tienda">Explorar productos</Boton>
        </Vacio>
      )}
    </div>
  );
}
