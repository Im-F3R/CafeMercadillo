import { useEffect, useState } from 'react';
import { SOPORTE } from '../../configuracion.js';
import { useEstado } from '../hooks/useEstado.js';
import { useCarga } from '../hooks/useCarga.js';
import { bandejaSoporte, esTecnico } from '../../modelos/soporte.js';
import { verIncidencia, atender } from '../../controladores/soporte.js';
import { Boton } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';
import { Seleccion } from '../componentes/Campo.jsx';
import { PaginaVacia } from '../componentes/Comunes.jsx';
import { CabeceraIncidencia, Conversacion, EstadoIncidencia, FormularioMensaje, MarcaSinLeer } from '../componentes/Soporte.jsx';
import { fechaHora } from '../componentes/formato.js';

const FILTROS = ['', 'Sin leer', ...SOPORTE.estados];

function estadoSugerido(estado) {
  return estado === 'Resuelta' ? 'Resuelta' : 'Esperando al usuario';
}

function cambiarDireccion(numero) {
  window.history.replaceState(null, '', numero ? `soporte.html?n=${encodeURIComponent(numero)}` : 'soporte.html');
}

function Filtros({ filtro, resumen, alElegir }) {
  return (
    <div className="chips" role="group" aria-label="Filtrar incidencias">
      {FILTROS.map((valor) => (
        <button key={valor || 'todas'} type="button" className={`chip ${filtro === valor ? 'active' : ''}`}
          aria-pressed={filtro === valor} onClick={() => alElegir(valor)}>
          {valor || 'Todas'}{valor && resumen ? ` (${resumen[valor] ?? 0})` : ''}
        </button>
      ))}
    </div>
  );
}

function ElementoBandeja({ incidencia, activa, alElegir }) {
  return (
    <li>
      <button type="button" className={`inbox-item ${activa ? 'active' : ''} ${incidencia.sinLeer ? 'is-unread' : ''}`}
        aria-current={activa ? 'true' : undefined} onClick={() => alElegir(incidencia.numero)}>
        <span className="inbox-title"><strong>{incidencia.numero}</strong> {incidencia.asunto}</span>
        <span className="inbox-meta">{incidencia.nombre} · {incidencia.categoria} · {fechaHora(incidencia.actualizada)}</span>
        <span className="inbox-meta"><EstadoIncidencia estado={incidencia.estado} /> <MarcaSinLeer visible={incidencia.sinLeer} /></span>
      </button>
    </li>
  );
}

function Bandeja({ filtro, setFiltro, seleccionada, alElegir, version }) {
  const { datos, error, cargando, recargar } = useCarga(() => bandejaSoporte(filtro), [filtro, version]);
  useEffect(() => {
    const temporizador = setInterval(recargar, SOPORTE.actualizarBandejaCadaMs);
    return () => clearInterval(temporizador);
  }, [recargar]);
  return (
    <section className="panel inbox" aria-labelledby="titulo-bandeja">
      <div className="section-head">
        <h2 id="titulo-bandeja">Incidencias</h2>
        <button className="chip" type="button" onClick={recargar} disabled={cargando}>Actualizar</button>
      </div>
      <Filtros filtro={filtro} resumen={datos?.resumen} alElegir={setFiltro} />
      {error && <p role="alert">{error}</p>}
      {datos && !datos.incidencias.length && <p>No hay incidencias en esta vista.</p>}
      <ul className="inbox-list">
        {datos?.incidencias.map((i) => <ElementoBandeja key={i.numero} incidencia={i} activa={i.numero === seleccionada} alElegir={alElegir} />)}
      </ul>
    </section>
  );
}

function Atencion({ numero, alActualizar }) {
  const { datos, error, cargando, reemplazar } = useCarga(() => verIncidencia(numero), [numero]);
  if (cargando && !datos) return <div className="panel" role="status">Cargando la incidencia…</div>;
  if (error) return <div className="panel" role="alert">{error}</div>;
  const alResponder = (incidencia) => { reemplazar(incidencia); alActualizar(); };
  return (
    <section className="incident-work" aria-label={`Incidencia ${datos.numero}`}>
      <div className="panel incident-detail">
        <CabeceraIncidencia incidencia={datos} conCliente />
        <Conversacion mensajes={datos.mensajes} vista="soporte" />
      </div>
      <FormularioMensaje key={datos.numero} etiqueta="Respuesta para el cliente" boton="Enviar"
        requerido={false} enviar={(campos, solicitud) => atender(datos, campos, solicitud)} alEnviar={alResponder}>
        <Seleccion etiqueta="Estado de la incidencia" nombre="estado" opciones={SOPORTE.estados} defaultValue={estadoSugerido(datos.estado)} />
        <p className="field-hint">Si escribes una respuesta, el cliente recibe un aviso por correo. Puedes enviar solo un cambio de estado.</p>
      </FormularioMensaje>
    </section>
  );
}

export function PanelSoporte({ ruta }) {
  const { profile, soporte } = useEstado();
  const [seleccionada, setSeleccionada] = useState(ruta.params.get('n'));
  const [filtro, setFiltro] = useState('');
  const [version, setVersion] = useState(0);
  if (!profile) return <PaginaVacia titulo="Panel de soporte" texto="Inicia sesión con una cuenta del equipo de soporte."><Boton ruta="login">Iniciar sesión</Boton></PaginaVacia>;
  if (!esTecnico(soporte.roles)) return <PaginaVacia titulo="Panel de soporte" texto="Esta sección es solo para el equipo de soporte."><Boton ruta="ayuda">Ir a Ayuda</Boton></PaginaVacia>;
  const elegir = (numero) => { setSeleccionada(numero); cambiarDireccion(numero); };
  return (
    <div className="wrap">
      <Migas niveles={[{ texto: 'Panel de soporte' }]} />
      <h1 className="page-title">Panel de soporte</h1>
      <p>{soporte.sinLeerSoporte ? `${soporte.sinLeerSoporte} incidencias con mensajes sin leer.` : 'No hay mensajes sin leer.'}</p>
      <div className="support-layout">
        <Bandeja filtro={filtro} setFiltro={setFiltro} seleccionada={seleccionada} alElegir={elegir} version={version} />
        {seleccionada
          ? <Atencion numero={seleccionada} alActualizar={() => setVersion(version + 1)} />
          : <div className="panel empty"><h2>Selecciona una incidencia</h2><p>Elige una incidencia de la lista para leerla y responder.</p></div>}
      </div>
    </div>
  );
}
