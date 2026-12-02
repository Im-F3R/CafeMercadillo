import { useEstado } from '../hooks/useEstado.js';
import { useCarga } from '../hooks/useCarga.js';
import { misIncidencias } from '../../modelos/soporte.js';
import { verIncidencia, responderIncidencia } from '../../controladores/soporte.js';
import { Boton, Enlace } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';
import { MenuCuenta, PaginaVacia, Vacio } from '../componentes/Comunes.jsx';
import { CabeceraIncidencia, Conversacion, EstadoIncidencia, FormularioMensaje, MarcaSinLeer } from '../componentes/Soporte.jsx';
import { fechaHora } from '../componentes/formato.js';

function TarjetaIncidencia({ incidencia }) {
  return (
    <article className={`panel order incident-card ${incidencia.sinLeer ? 'is-unread' : ''}`}>
      <div className="order-head">
        <h3><Enlace ruta={`incidencias?n=${incidencia.numero}`}>{incidencia.numero} · {incidencia.asunto}</Enlace></h3>
        <EstadoIncidencia estado={incidencia.estado} />
      </div>
      <p>{incidencia.categoria} · Actualizada el {fechaHora(incidencia.actualizada)} <MarcaSinLeer visible={incidencia.sinLeer} texto="Nueva respuesta de soporte" /></p>
    </article>
  );
}

function ListaIncidencias() {
  const { datos, error, cargando } = useCarga(misIncidencias, []);
  if (cargando) return <p role="status">Cargando tus incidencias…</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!datos.length) {
    return (
      <Vacio icono="✉" titulo="Aún no tienes incidencias" texto="Si tienes un problema con una compra, un pago o tu cuenta, escríbenos desde Ayuda.">
        <Boton ruta="ayuda">Escribir a soporte</Boton>
      </Vacio>
    );
  }
  return (
    <>
      <div className="buttons"><Boton ruta="ayuda" secundario>Nueva consulta</Boton></div>
      {datos.map((incidencia) => <TarjetaIncidencia key={incidencia.numero} incidencia={incidencia} />)}
    </>
  );
}

function DetalleIncidencia({ numero }) {
  const { datos, error, cargando, reemplazar } = useCarga(() => verIncidencia(numero), [numero]);
  if (cargando && !datos) return <p role="status">Cargando la conversación…</p>;
  if (error) return <><Boton ruta="incidencias" secundario>← Todas mis incidencias</Boton><p role="alert">{error}</p></>;
  return (
    <>
      <Boton ruta="incidencias" secundario>← Todas mis incidencias</Boton>
      <div className="panel incident-detail">
        <CabeceraIncidencia incidencia={datos} />
        <Conversacion mensajes={datos.mensajes} vista="cliente" />
      </div>
      <FormularioMensaje etiqueta="Escribe un mensaje para soporte" boton="Enviar mensaje"
        enviar={(campos, solicitud) => responderIncidencia(numero, campos, solicitud)} alEnviar={reemplazar} />
      {datos.estado === 'Resuelta' && <p className="demo-note">Esta incidencia está resuelta. Si escribes un mensaje, se volverá a abrir.</p>}
    </>
  );
}

export function Incidencias({ ruta }) {
  const { profile } = useEstado();
  if (!profile) {
    return <PaginaVacia titulo="Tus incidencias, en tu cuenta" texto="Inicia sesión para ver tus consultas a soporte."><Boton ruta="login">Iniciar sesión</Boton></PaginaVacia>;
  }
  const numero = ruta.params.get('n');
  return (
    <div className="wrap">
      <Migas niveles={[{ texto: 'Mi cuenta', ruta: 'cuenta' }, { texto: 'Mis incidencias' }]} />
      <h1 className="page-title">Mis incidencias</h1>
      <div className="account">
        <MenuCuenta activa="incidencias" />
        <div>
          <h2 className="sr-only">{numero ? `Incidencia ${numero}` : 'Historial de incidencias'}</h2>
          {numero ? <DetalleIncidencia numero={numero} /> : <ListaIncidencias />}
        </div>
      </div>
    </div>
  );
}
