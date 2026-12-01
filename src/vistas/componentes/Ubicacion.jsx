import { provinceCities } from '../../modelos/datos-locales.js';
import { anunciar } from '../../controladores/mensajes.js';
import { useDescripcionCampo, MensajeError } from './Campo.jsx';

const PROVINCIAS = Object.keys(provinceCities).sort();

function Selector({ etiqueta, nombre, valor, alCambiar, deshabilitado, opciones, vacio }) {
  const { id, error, descritoPor, limpiar } = useDescripcionCampo(nombre);
  return (
    <label>{etiqueta}
      <select id={id} name={nombre} autoComplete={`address-level${nombre === 'province' ? 1 : 2}`} required
        disabled={deshabilitado} value={valor} aria-describedby={descritoPor} aria-invalid={error ? 'true' : undefined}
        onChange={(evento) => { limpiar(); alCambiar(evento.target.value); }}>
        <option value="">{vacio}</option>
        {opciones.map((opcion) => <option key={opcion}>{opcion}</option>)}
      </select>
      <MensajeError id={`${id}-error`} mensaje={error} />
    </label>
  );
}

// Provincia y ciudad dependientes: la ciudad se habilita al elegir provincia.
export function Ubicacion({ provincia, ciudad, alCambiar }) {
  const cambiarProvincia = (valor) => {
    alCambiar({ province: valor, city: '' });
    anunciar(valor ? 'Ciudades actualizadas. Selecciona una ciudad.' : 'Selecciona una provincia para habilitar las ciudades.');
  };
  return (
    <>
      <Selector etiqueta="Provincia" nombre="province" valor={provincia} alCambiar={cambiarProvincia}
        opciones={PROVINCIAS} vacio="--Seleccione una provincia--" />
      <Selector etiqueta="Ciudad" nombre="city" valor={ciudad} alCambiar={(valor) => alCambiar({ city: valor })}
        deshabilitado={!provincia} opciones={provinceCities[provincia] || []} vacio="--Seleccione una ciudad--" />
    </>
  );
}
