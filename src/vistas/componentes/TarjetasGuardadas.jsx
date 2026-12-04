import { useEstado } from '../hooks/useEstado.js';
import { useAccion } from '../hooks/useAccion.js';
import { gestionarTarjeta } from '../../controladores/cuenta.js';
import { Boton } from './Enlace.jsx';

export const etiquetaTarjeta = (t) => `${t.marca} •••• ${t.ultimos} · ${t.tipo}${t.predeterminada ? ' · Predeterminada' : ''}`;
export const vencimientoTarjeta = (t) => `${String(t.mes).padStart(2, '0')}/${t.anio}`;

function TarjetaGuardada({ tarjeta }) {
  const [eliminar, eliminando] = useAccion(() => gestionarTarjeta('eliminar_tarjeta', tarjeta.codigo));
  const [predeterminar, guardando] = useAccion(() => gestionarTarjeta('tarjeta_predeterminada', tarjeta.codigo));
  return (
    <article className="panel order">
      <h3>{etiquetaTarjeta(tarjeta)}</h3>
      <p>Vencimiento: {vencimientoTarjeta(tarjeta)}</p>
      <div className="buttons">
        {!tarjeta.predeterminada && <button className="btn secondary" type="button" disabled={eliminando || guardando} onClick={predeterminar}>Usar como predeterminada</button>}
        <button className="btn secondary" type="button" disabled={eliminando || guardando} onClick={eliminar} aria-label={`Eliminar ${tarjeta.marca} terminada en ${tarjeta.ultimos}`}>Eliminar tarjeta</button>
      </div>
    </article>
  );
}

export function TarjetasGuardadas() {
  const { savedCards } = useEstado();
  return (
    <section className="spaced-panel" aria-labelledby="mis-tarjetas">
      <h2 id="mis-tarjetas">Mis métodos de pago</h2>
      <p>Puedes guardar una tarjeta al confirmar tu pedido. Solo conservamos su marca, tipo, últimos cuatro dígitos y vencimiento.</p>
      {savedCards.length ? savedCards.map((t) => <TarjetaGuardada key={t.codigo} tarjeta={t} />) : <p>Aún no tienes tarjetas guardadas.</p>}
      <Boton ruta="carrito" secundario>Ir al carrito</Boton>
    </section>
  );
}
