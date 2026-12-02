import { useRef } from 'react';
import { useFormulario, FormularioContexto } from '../hooks/useFormulario.js';
import { nuevaSolicitud } from '../../controladores/soporte.js';
import { AreaTexto } from './Campo.jsx';
import { fechaHora } from './formato.js';

const CLASE_ESTADO = {
  Abierta: 'estado-abierta',
  'En atención': 'estado-atencion',
  'Esperando al usuario': 'estado-espera',
  Resuelta: 'estado-resuelta',
};

const AUTOR_VISIBLE = { Cliente: 'Cliente', Soporte: 'Equipo de soporte', Sistema: 'Sistema' };

export function EstadoIncidencia({ estado }) {
  return <span className={`status incident-status ${CLASE_ESTADO[estado] || ''}`}>{estado}</span>;
}

export function MarcaSinLeer({ visible, texto = 'Nuevo mensaje' }) {
  if (!visible) return null;
  return <span className="unread-mark"><span aria-hidden="true">●</span> {texto}</span>;
}

function autorParaVista(autor, vista) {
  if (vista === 'cliente' && autor === 'Cliente') return 'Tú';
  return AUTOR_VISIBLE[autor] || autor;
}

export function Conversacion({ mensajes, vista }) {
  return (
    <ol className="conversation" aria-label="Conversación de la incidencia">
      {mensajes.map((mensaje, indice) => (
        <li key={indice} className={`message message-${mensaje.autor.toLowerCase()}`}>
          <div className="message-meta">
            <strong>{autorParaVista(mensaje.autor, vista)}</strong>
            <time dateTime={mensaje.creado}>{fechaHora(mensaje.creado)}</time>
          </div>
          <p>{mensaje.texto}</p>
        </li>
      ))}
    </ol>
  );
}

export function CabeceraIncidencia({ incidencia, conCliente = false }) {
  return (
    <div className="incident-head">
      <div>
        <div className="eyebrow">{incidencia.numero} · {incidencia.categoria}</div>
        <h2>{incidencia.asunto}</h2>
        <p className="demo-note">
          Creada el {fechaHora(incidencia.creada)}
          {conCliente && <> · {incidencia.nombre} &lt;{incidencia.correo}&gt;</>}
        </p>
      </div>
      <EstadoIncidencia estado={incidencia.estado} />
    </div>
  );
}

// Formulario de mensaje con identificador de solicitud: si se reintenta, el servidor no duplica el mensaje.
export function FormularioMensaje({ etiqueta, boton, enviar, alEnviar, requerido = true, children }) {
  const solicitud = useRef(nuevaSolicitud());
  const formulario = useFormulario(async (datos, form) => {
    const resultado = await enviar(datos, solicitud.current);
    solicitud.current = nuevaSolicitud();
    form.reset();
    alEnviar(resultado);
  });
  return (
    <FormularioContexto.Provider value={formulario.contexto}>
      <form className="panel reply-form" noValidate onSubmit={formulario.alEnviar}>
        <AreaTexto etiqueta={etiqueta} nombre="texto" requerido={requerido} maximo={2000} rows={4} />
        {children}
        <button className="btn" disabled={formulario.enviando}>{formulario.enviando ? 'Enviando…' : boton}</button>
      </form>
    </FormularioContexto.Provider>
  );
}
