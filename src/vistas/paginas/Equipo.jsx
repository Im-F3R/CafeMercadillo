import { useEstado } from '../hooks/useEstado.js';
import { useCarga } from '../hooks/useCarga.js';
import { useFormulario, FormularioContexto } from '../hooks/useFormulario.js';
import { equipoSoporte, esAdministrador } from '../../modelos/soporte.js';
import { gestionarRol } from '../../controladores/soporte.js';
import { Boton } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';
import { Campo, Seleccion } from '../componentes/Campo.jsx';
import { MenuCuenta, PaginaVacia } from '../componentes/Comunes.jsx';
import { fechaHora } from '../componentes/formato.js';

const ROLES = ['SOPORTE', 'ADMIN'];
const NOMBRE_ROL = { SOPORTE: 'Soporte técnico', ADMIN: 'Administrador' };

function Miembros({ miembros }) {
  return (
    <table className="team-table">
      <caption className="sr-only">Cuentas con roles de soporte o administración</caption>
      <thead><tr><th scope="col">Nombre</th><th scope="col">Correo</th><th scope="col">Roles</th></tr></thead>
      <tbody>
        {miembros.map((m) => (
          <tr key={m.codigo}><td>{m.nombre || '—'}</td><td>{m.correo}</td><td>{m.roles.map((r) => NOMBRE_ROL[r] || r).join(', ')}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

function FormularioRol({ alCambiar }) {
  const formulario = useFormulario(async (datos, form) => {
    const conceder = form.dataset.accion !== 'quitar';
    alCambiar(await gestionarRol(datos, conceder));
    form.reset();
  });
  const marcarAccion = (evento) => { evento.currentTarget.form.dataset.accion = evento.currentTarget.value; };
  return (
    <FormularioContexto.Provider value={formulario.contexto}>
      <form className="panel team-form" noValidate onSubmit={formulario.alEnviar}>
        <h2>Asignar o retirar un rol</h2>
        <div className="fields">
          <Campo etiqueta="Correo de la cuenta" nombre="correo" tipo="email" />
          <Seleccion etiqueta="Rol" nombre="rol" opciones={ROLES} />
        </div>
        <p className="field-hint">La persona debe tener una cuenta registrada en la tienda. Los cambios quedan registrados.</p>
        <div className="buttons">
          <button className="btn" value="asignar" onClick={marcarAccion} disabled={formulario.enviando}>Asignar rol</button>
          <button className="btn secondary" value="quitar" onClick={marcarAccion} disabled={formulario.enviando}>Retirar rol</button>
        </div>
      </form>
    </FormularioContexto.Provider>
  );
}

function Auditoria({ registros }) {
  if (!registros.length) return <p>Todavía no hay cambios de roles.</p>;
  return (
    <ul className="audit-list">
      {registros.map((r, i) => (
        <li key={i}>{fechaHora(r.creada)} · {NOMBRE_ROL[r.rol] || r.rol} {r.concedido ? 'asignado a' : 'retirado de'} {r.usuario}</li>
      ))}
    </ul>
  );
}

function ContenidoEquipo() {
  const { datos, error, cargando, reemplazar } = useCarga(equipoSoporte, []);
  if (cargando && !datos) return <p role="status">Cargando el equipo…</p>;
  if (error) return <p role="alert">{error}</p>;
  return (
    <>
      <section className="panel"><h2>Equipo actual</h2><Miembros miembros={datos.miembros} /></section>
      <FormularioRol alCambiar={reemplazar} />
      <section className="panel"><h2>Últimos cambios</h2><Auditoria registros={datos.auditoria} /></section>
    </>
  );
}

export function Equipo() {
  const { profile, soporte } = useEstado();
  if (!profile) return <PaginaVacia titulo="Equipo de soporte" texto="Inicia sesión con una cuenta de administrador."><Boton ruta="login">Iniciar sesión</Boton></PaginaVacia>;
  if (!esAdministrador(soporte.roles)) return <PaginaVacia titulo="Equipo de soporte" texto="Esta sección es solo para administradores."><Boton ruta="cuenta">Volver a mi cuenta</Boton></PaginaVacia>;
  return (
    <div className="wrap">
      <Migas niveles={[{ texto: 'Mi cuenta', ruta: 'cuenta' }, { texto: 'Equipo de soporte' }]} />
      <h1 className="page-title">Equipo de soporte</h1>
      <div className="account">
        <MenuCuenta activa="equipo" />
        <div className="stack"><ContenidoEquipo /></div>
      </div>
    </div>
  );
}
