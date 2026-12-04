import { useState } from 'react';
import { useEstado } from '../hooks/useEstado.js';
import { Campo } from './Campo.jsx';
import { Ubicacion } from './Ubicacion.jsx';

const VACIA = { province: '', city: '', address: '', reference: '' };

export function EntregaCheckout() {
  const { addresses } = useEstado();
  // null permite resolver la selección también si la cuenta termina de cargar después del montaje.
  const [seleccion, setSeleccion] = useState(null);
  const [nueva, setNueva] = useState(VACIA);
  const codigo = seleccion ?? (addresses.find((d) => d.isDefault)?.code || addresses[0]?.code || '');
  const guardada = addresses.find((d) => d.code === codigo);
  const entrega = guardada || nueva;
  const cambiar = (cambios) => {
    setNueva({ ...entrega, ...cambios });
    setSeleccion('');
  };
  const elegir = (valor) => { setSeleccion(valor); setNueva(VACIA); };
  return (
    <>
      <h2>Dirección de entrega</h2>
      <div className="fields">
        <label>Dirección guardada
          <select id="checkout-address" name="savedAddress" value={guardada?.code || ''} onChange={(e) => elegir(e.target.value)}>
            {addresses.map((d) => <option key={d.code} value={d.code}>{d.address} · {d.city}{d.isDefault ? ' · Predeterminada' : ''}</option>)}
            <option value="">Usar una nueva dirección</option>
          </select>
        </label>
        <Ubicacion provincia={entrega.province} ciudad={entrega.city} alCambiar={cambiar} />
        <Campo etiqueta="Dirección" nombre="address" maxLength={120} value={entrega.address} onChange={(e) => cambiar({ address: e.target.value })} />
        <Campo etiqueta="Indicaciones de entrega (opcional)" nombre="reference" requerido={false} maxLength={60} value={entrega.reference} onChange={(e) => cambiar({ reference: e.target.value })} />
      </div>
      {!guardada && <p className="field-hint">La nueva dirección se guardará en tu cuenta al confirmar el pedido.</p>}
      {!guardada?.isDefault && <label key={guardada?.code || 'nueva'} className="saved-option"><input type="checkbox" name="defaultAddress" />Usar como dirección predeterminada</label>}
    </>
  );
}
