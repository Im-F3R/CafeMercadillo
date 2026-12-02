import { useRef, useState } from 'react';
import { SOPORTE } from '../../configuracion.js';
import { useEstado } from '../hooks/useEstado.js';
import { useFormulario, FormularioContexto } from '../hooks/useFormulario.js';
import { filtrarPreguntas, filtrarAyuda, restablecerAyuda } from '../../controladores/ayuda.js';
import { enviarConsulta, nuevaSolicitud, pedirAccesoParaSoporte } from '../../controladores/soporte.js';
import { Migas } from '../componentes/Migas.jsx';
import { Campo, AreaTexto, Seleccion } from '../componentes/Campo.jsx';
import { Boton } from '../componentes/Enlace.jsx';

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

function ConsultaRegistrada({ numero, alNueva }) {
  return (
    <div className="panel" role="status">
      <h3>Recibimos tu consulta {numero}</h3>
      <p>El equipo de soporte ya fue avisado. Te escribiremos por correo cuando responda y podrás seguir la conversación desde «Mis incidencias».</p>
      <div className="buttons">
        <Boton ruta={`incidencias?n=${numero}`}>Ver mi incidencia</Boton>
        <button className="btn secondary" type="button" onClick={alNueva}>Escribir otra consulta</button>
      </div>
    </div>
  );
}

function FormularioConsulta({ profile, alRegistrar }) {
  const solicitud = useRef(nuevaSolicitud());
  const formulario = useFormulario(async (datos) => {
    const numero = await enviarConsulta(datos, solicitud.current);
    if (!numero) return;
    solicitud.current = nuevaSolicitud();
    alRegistrar(numero);
  });
  return (
    <FormularioContexto.Provider value={formulario.contexto}>
      <form className="panel" noValidate onSubmit={formulario.alEnviar}>
        <p>Te responderemos a <strong>{profile.email}</strong>.</p>
        <Campo etiqueta="Asunto" nombre="asunto" minLength={3} maxLength={150} />
        <Seleccion etiqueta="Categoría" nombre="categoria" opciones={SOPORTE.categorias} vacio="--Selecciona una categoría--" />
        <AreaTexto className="spaced-panel" etiqueta="Describe tu problema" nombre="descripcion" minimo={10} rows={5}
          ayuda="Incluye el número de pedido si lo tienes." />
        <button className="btn full" disabled={formulario.enviando}>{formulario.enviando ? 'Enviando…' : 'Enviar a soporte'}</button>
      </form>
    </FormularioContexto.Provider>
  );
}

function Contacto() {
  const { profile } = useEstado();
  const [numero, setNumero] = useState(null);
  return (
    <div id="contacto">
      <h2>Escribe a soporte</h2>
      {!profile && (
        <div className="panel">
          <p>Para crear una consulta y recibir la respuesta por correo, inicia sesión con tu cuenta.</p>
          <button className="btn" type="button" onClick={pedirAccesoParaSoporte}>Iniciar sesión para escribir a soporte</button>
        </div>
      )}
      {profile && numero && <ConsultaRegistrada numero={numero} alNueva={() => setNumero(null)} />}
      {profile && !numero && <FormularioConsulta profile={profile} alRegistrar={setNumero} />}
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
          <h3>Tus consultas</h3>
          <p>Las respuestas de soporte llegan a tu correo y quedan guardadas en <a href="incidencias.html">Mis incidencias</a>.</p>
        </div>
      </section>
    </div>
  );
}
