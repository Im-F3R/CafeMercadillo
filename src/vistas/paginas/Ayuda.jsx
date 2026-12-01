import { useState } from 'react';
import { useEstado } from '../hooks/useEstado.js';
import { useFormulario, FormularioContexto } from '../hooks/useFormulario.js';
import { filtrarPreguntas, filtrarAyuda, restablecerAyuda, enviarContacto } from '../../controladores/ayuda.js';
import { Migas } from '../componentes/Migas.jsx';
import { Campo, MensajeError, useDescripcionCampo } from '../componentes/Campo.jsx';

const CATEGORIAS = ['Compras', 'Envíos', 'Pagos', 'Cuenta'];

function Preguntas({ consulta, categoria }) {
  const preguntas = filtrarPreguntas(consulta, categoria);
  return (
    <>
      <p id="faq-count" role="status" aria-live="polite" aria-atomic="true">
        {preguntas.length} {preguntas.length === 1 ? 'pregunta encontrada' : 'preguntas encontradas'}.
      </p>
      <div id="faq-list">
        {preguntas.length
          ? preguntas.map(([, titulo, respuesta]) => <details key={titulo}><summary>{titulo}</summary><p>{respuesta}</p></details>)
          : <p>No encontramos preguntas. Prueba otra consulta.</p>}
      </div>
    </>
  );
}

function Mensaje() {
  const { id, error, descritoPor, limpiar } = useDescripcionCampo('message');
  return (
    <label className="spaced-panel">
      Mensaje
      <textarea id={id} name="message" required maxLength={2000} aria-describedby={descritoPor} aria-invalid={error ? 'true' : undefined} onInput={limpiar} />
      <MensajeError id={`${id}-error`} mensaje={error} />
    </label>
  );
}

function Contacto() {
  const formulario = useFormulario((_, form) => { form.reset(); enviarContacto(); });
  return (
    <div>
      <h2>Hablemos</h2>
      <FormularioContexto.Provider value={formulario.contexto}>
        <form className="panel" noValidate onSubmit={formulario.alEnviar}>
          <div className="fields"><Campo etiqueta="Nombre" nombre="name" /><Campo etiqueta="Correo" nombre="email" tipo="email" /></div>
          <Campo etiqueta="Asunto" nombre="subject" />
          <Mensaje />
          <button className="btn full">Enviar mensaje de prueba</button>
          <p className="demo-note">El formulario muestra una confirmación local; no envía correos.</p>
        </form>
      </FormularioContexto.Provider>
    </div>
  );
}

export function Ayuda({ ruta }) {
  const { helpCategory } = useEstado();
  const categoria = helpCategory || ruta.params.get('tema') || '';
  const [consulta, setConsulta] = useState('');
  const [texto, setTexto] = useState('');
  const buscar = (evento) => {
    evento.preventDefault();
    restablecerAyuda();
    setConsulta(texto.trim());
  };
  const elegir = (valor) => { setTexto(''); setConsulta(''); filtrarAyuda(valor); };
  const verTodas = () => { setTexto(''); setConsulta(''); filtrarAyuda(''); };
  const categoriaActiva = consulta ? '' : categoria;
  return (
    <div className="wrap">
      <Migas niveles={[{ texto: 'Ayuda' }]} />
      <section className="section center">
        <div className="eyebrow">ESTAMOS CERCA DE TI</div>
        <h1 className="page-title">¿Cómo podemos ayudarte?</h1>
        <form className="searchbar help-search" onSubmit={buscar}>
          <input name="q" type="search" placeholder="Busca una pregunta" aria-label="Buscar preguntas" value={texto} onChange={(e) => setTexto(e.target.value)} />
          <button className="btn">Buscar</button>
        </form>
      </section>
      <div className="help-cats">
        {CATEGORIAS.map((c) => (
          <button key={c} type="button" className={c === categoriaActiva ? 'active' : undefined} aria-pressed={c === categoriaActiva} onClick={() => elegir(c)}>{c}</button>
        ))}
      </div>
      <section className="section">
        <div className="section-head">
          <h2>Preguntas frecuentes</h2>
          <button className="chip" type="button" onClick={verTodas}>Ver todas</button>
        </div>
        <Preguntas consulta={consulta} categoria={categoriaActiva} />
      </section>
      <section className="section two-col">
        <Contacto />
        <div className="panel">
          <h2>Siempre cerca</h2>
          <p>Loja, Ecuador</p>
          <h3>Horario de atención</h3>
          <p>Lunes a viernes<br />09:00 a 18:00</p>
          <h3>Contacto y redes</h3>
          <p>Correo, teléfono y redes oficiales pendientes de configuración.</p>
        </div>
      </section>
    </div>
  );
}
