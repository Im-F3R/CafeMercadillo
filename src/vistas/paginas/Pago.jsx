import { useState } from 'react';
import { TIENDA } from '../../configuracion.js';
import { useEstado } from '../hooks/useEstado.js';
import { useFormulario, FormularioContexto } from '../hooks/useFormulario.js';
import { metodosDisponibles } from '../../modelos/catalogo.js';
import { TARJETAS_PRUEBA } from '../../modelos/tarjeta.js';
import {
  pedidoRemoto, pasoDeCampo, formatearCampoTarjeta, vistaPreviaTarjeta, direccionGuardada,
} from '../../controladores/pago.js';
import { Boton } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';
import { Campo, Casilla } from '../componentes/Campo.jsx';
import { Ubicacion } from '../componentes/Ubicacion.jsx';
import { PaginaVacia } from '../componentes/Comunes.jsx';
import { Carrito, Resumen } from './Carrito.jsx';

const PASOS = [['informacion', '1 Información'], ['entrega', '2 Entrega'], ['pago', '3 Pago'], ['confirmacion', '4 Confirmación']];
const TARJETA_VACIA = { cardName: '', cardNumber: '', cardExpiry: '', cardCvv: '' };
const ENTREGA_VACIA = { province: '', city: '', address: '', reference: '' };

function Pasos({ actual }) {
  return (
    <ol className="steps" aria-label="Etapas de compra">
      {PASOS.map(([id, texto]) => (
        <li key={id} className={id === actual ? 'active' : undefined} aria-current={id === actual ? 'step' : undefined}>{texto}</li>
      ))}
    </ol>
  );
}

function MetodosPago() {
  const metodos = metodosDisponibles();
  if (!metodos.length) return <p role="alert">El pago con tarjeta no está disponible en este momento. Inténtalo más tarde.</p>;
  return metodos.map((metodo, indice) => (
    <label key={metodo.met_codigo__} className="radio-option">
      <input type="radio" name="payment" value={metodo.met_codigo__} defaultChecked={indice === 0} required />
      Tarjeta de crédito o débito · simulación sin cargos reales
    </label>
  ));
}

function VistaPreviaTarjeta({ tarjeta }) {
  const vista = vistaPreviaTarjeta(tarjeta);
  return (
    <div className="card-preview" aria-hidden="true">
      <span className="card-preview-brand">{vista.marca}</span>
      <span className="card-preview-number">{vista.numero}</span>
      <span className="card-preview-footer"><span>{vista.titular}</span><span>{vista.vencimiento}</span></span>
    </div>
  );
}

const CAMPOS_TARJETA = [
  ['Titular de la tarjeta', 'cardName', 'Como aparece impreso en la tarjeta.', { maxLength: 60, spellCheck: false }],
  ['Número de tarjeta', 'cardNumber', 'Visa, Mastercard, American Express, Diners o Discover.', { inputMode: 'numeric', maxLength: 23, placeholder: '0000 0000 0000 0000' }],
  ['Vencimiento', 'cardExpiry', 'Mes y año, por ejemplo 08/29.', { inputMode: 'numeric', maxLength: 5, placeholder: 'MM/AA' }],
  ['Código de seguridad (CVV)', 'cardCvv', '3 dígitos al reverso (4 al frente en American Express).', { inputMode: 'numeric', maxLength: 4, placeholder: '123' }],
];

function FormularioTarjeta({ tarjeta, alCambiar }) {
  return (
    <fieldset id="card-demo" className="card-form">
      <legend>Datos de la tarjeta</legend>
      <p id="card-demo-help" className="demo-note">
        Simulación académica: no escribas los datos de una tarjeta real. Los datos se validan en tu navegador,
        no se envían ni se guardan, y no se realiza ningún cargo.
      </p>
      <VistaPreviaTarjeta tarjeta={tarjeta} />
      <div className="fields">
        {CAMPOS_TARJETA.map(([etiqueta, nombre, ayuda, atributos]) => (
          <Campo key={nombre} className={`card-field card-field-${nombre}`} etiqueta={etiqueta} nombre={nombre} ayuda={ayuda}
            value={tarjeta[nombre]} onChange={(e) => alCambiar(nombre, formatearCampoTarjeta(nombre, e.target.value))} {...atributos} />
        ))}
      </div>
      <details className="test-cards">
        <summary>Tarjetas de prueba disponibles</summary>
        <ul>{TARJETAS_PRUEBA.map((t) => <li key={t.numero}><code>{t.numero}</code> · {t.resultado}</li>)}</ul>
        <p className="field-hint">Usa cualquier titular, un vencimiento futuro y cualquier CVV.</p>
      </details>
    </fieldset>
  );
}

function SelectorDireccion({ alElegir }) {
  const { addresses } = useEstado();
  if (!addresses.length) return null;
  return (
    <label>Dirección guardada
      <select id="checkout-address" defaultValue="" onChange={(e) => alElegir(direccionGuardada(e.target.value))}>
        <option value="">Selecciona una dirección o escribe una nueva</option>
        {addresses.map((d) => <option key={d.code} value={d.code}>{d.address} · {d.city}</option>)}
      </select>
    </label>
  );
}

function FormularioPago({ profile }) {
  const [paso, setPaso] = useState('informacion');
  const [estadoPago, setEstadoPago] = useState('');
  const [entrega, setEntrega] = useState(ENTREGA_VACIA);
  const [tarjeta, setTarjeta] = useState(TARJETA_VACIA);
  const formulario = useFormulario((datos) => pedidoRemoto(datos, setEstadoPago));
  const cambiarEntrega = (cambios) => setEntrega((actual) => ({ ...actual, ...cambios }));
  const cambiarTarjeta = (nombre, valor) => setTarjeta((actual) => ({ ...actual, [nombre]: valor }));
  const tarjetaDisponible = metodosDisponibles().some((m) => m.met_codigo__ === TIENDA.metodoTarjeta);
  return (
    <FormularioContexto.Provider value={formulario.contexto}>
      <Pasos actual={paso} />
      <h1 className="page-title">Ya casi es tuyo.</h1>
      <p>Completa tus datos de entrega y de pago.</p>
      <div className="two-col">
        <form className="panel" id="checkout-form" noValidate onSubmit={formulario.alEnviar} onFocus={(e) => setPaso(pasoDeCampo(e.target.name))}>
          <h2>Información personal</h2>
          <div className="fields">
            <Campo etiqueta="Nombre" nombre="name" defaultValue={profile.name} />
            <Campo etiqueta="Apellido" nombre="surname" defaultValue={profile.surname} />
            <Campo etiqueta="Correo electrónico" nombre="email" tipo="email" defaultValue={profile.email} />
            <Campo etiqueta="Teléfono" nombre="phone" tipo="tel" defaultValue={profile.phone} />
          </div>
          <h2>Dirección de entrega</h2>
          <div className="fields">
            <SelectorDireccion alElegir={setEntrega} />
            <Ubicacion provincia={entrega.province} ciudad={entrega.city} alCambiar={cambiarEntrega} />
            <Campo etiqueta="Dirección" nombre="address" value={entrega.address} onChange={(e) => cambiarEntrega({ address: e.target.value })} />
            <Campo etiqueta="Indicaciones de entrega (opcional)" nombre="reference" requerido={false} value={entrega.reference} onChange={(e) => cambiarEntrega({ reference: e.target.value })} />
          </div>
          <fieldset>
            <legend>Método de entrega</legend>
            <label className="radio-option">
              <input type="radio" name="delivery" value="Envío nacional" defaultChecked />
              Envío nacional · 3–5 días hábiles (estimado de demostración)
            </label>
          </fieldset>
          <fieldset><legend>Método de pago</legend><MetodosPago /></fieldset>
          {tarjetaDisponible && <FormularioTarjeta tarjeta={tarjeta} alCambiar={cambiarTarjeta} />}
          <p id="payment-status" role="status" aria-live="polite" aria-atomic="true">{estadoPago}</p>
          <Casilla nombre="terms">Acepto registrar un pedido de demostración.</Casilla>
        </form>
        <Resumen enPago enviando={formulario.enviando} />
      </div>
    </FormularioContexto.Provider>
  );
}

export function Pago() {
  const { profile, cart } = useEstado();
  if (!profile) {
    return <PaginaVacia titulo="Tu cuenta Mercadillo" texto="Inicia sesión para administrar tu perfil."><Boton ruta="login">Iniciar sesión para comprar</Boton></PaginaVacia>;
  }
  if (!cart.length) return <Carrito />;
  return (
    <div className="wrap checkout">
      <Migas niveles={[{ texto: 'Carrito', ruta: 'carrito' }, { texto: 'Pago' }]} />
      <FormularioPago profile={profile} />
    </div>
  );
}
