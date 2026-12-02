import { useErroresFormulario } from '../hooks/useFormulario.js';

const AUTOCOMPLETAR = {
  name: 'given-name', surname: 'family-name', email: 'email', phone: 'tel',
  address: 'street-address', city: 'address-level2', province: 'address-level1',
};

const AYUDAS = { password: 'Mínimo 6 caracteres.', tel: '10 dígitos, sin letras ni espacios.' };

const RESTRICCIONES = {
  email: { pattern: '[^\\s@]+@[^\\s@]+[.][^\\s@]+' },
  tel: { pattern: '[0-9]{10}', inputMode: 'numeric', minLength: 10 },
  password: { minLength: 6 },
};

const LONGITUD = { tel: 10, password: 100 };

export function MensajeError({ id, mensaje }) {
  return <span id={id} className="field-error" hidden={!mensaje}>{mensaje}</span>;
}

export function useDescripcionCampo(nombre, ayuda) {
  const { errores, limpiarError } = useErroresFormulario();
  const id = `campo-${nombre}`;
  const error = errores[nombre] || '';
  const descritoPor = [ayuda && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return { id, error, descritoPor, limpiar: () => limpiarError(nombre) };
}

function limpiarTelefono(evento) {
  evento.target.value = evento.target.value.replace(/[^0-9]/g, '').slice(0, 10);
}

export function Campo({ etiqueta, nombre, tipo = 'text', requerido = true, ayuda = AYUDAS[tipo], autoComplete, alEscribir, className, ...atributos }) {
  const { id, error, descritoPor, limpiar } = useDescripcionCampo(nombre, ayuda);
  const alEntrar = (evento) => {
    if (tipo === 'tel') limpiarTelefono(evento);
    limpiar();
    alEscribir?.(evento);
  };
  return (
    <label className={className}>
      {etiqueta}
      <input
        id={id} name={nombre} type={tipo} required={requerido}
        autoComplete={autoComplete || AUTOCOMPLETAR[nombre] || 'off'}
        maxLength={LONGITUD[tipo] || 150}
        aria-describedby={descritoPor} aria-invalid={error ? 'true' : undefined}
        onInput={alEntrar}
        {...RESTRICCIONES[tipo]} {...atributos}
      />
      {ayuda && <span id={`${id}-hint`} className="field-hint">{ayuda}</span>}
      <MensajeError id={`${id}-error`} mensaje={error} />
    </label>
  );
}

export function Casilla({ nombre, children }) {
  const { id, error, descritoPor, limpiar } = useDescripcionCampo(nombre);
  return (
    <label>
      <input id={id} type="checkbox" name={nombre} required onChange={limpiar}
        aria-describedby={descritoPor} aria-invalid={error ? 'true' : undefined} />
      {children}
      <MensajeError id={`${id}-error`} mensaje={error} />
    </label>
  );
}

export function AreaTexto({ etiqueta, nombre, requerido = true, minimo, maximo = 2000, ayuda, className, ...atributos }) {
  const { id, error, descritoPor, limpiar } = useDescripcionCampo(nombre, ayuda);
  return (
    <label className={className}>
      {etiqueta}
      <textarea id={id} name={nombre} required={requerido} minLength={minimo} maxLength={maximo}
        aria-describedby={descritoPor} aria-invalid={error ? 'true' : undefined} onInput={limpiar} {...atributos} />
      {ayuda && <span id={`${id}-hint`} className="field-hint">{ayuda}</span>}
      <MensajeError id={`${id}-error`} mensaje={error} />
    </label>
  );
}

export function Seleccion({ etiqueta, nombre, opciones, vacio, requerido = true, className, ...atributos }) {
  const { id, error, descritoPor, limpiar } = useDescripcionCampo(nombre);
  return (
    <label className={className}>
      {etiqueta}
      <select id={id} name={nombre} required={requerido} aria-describedby={descritoPor}
        aria-invalid={error ? 'true' : undefined} onChange={limpiar} {...atributos}>
        {vacio !== undefined && <option value="">{vacio}</option>}
        {opciones.map((opcion) => <option key={opcion} value={opcion}>{opcion}</option>)}
      </select>
      <MensajeError id={`${id}-error`} mensaje={error} />
    </label>
  );
}
