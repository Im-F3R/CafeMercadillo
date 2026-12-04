import { useRef, useState } from 'react';
import { useEstado } from '../hooks/useEstado.js';
import { useAccion } from '../hooks/useAccion.js';
import { useFormulario, FormularioContexto } from '../hooks/useFormulario.js';
import { accesoRemoto, cambiarPestanaAcceso, recuperarContrasena, guardarNuevaContrasena } from '../../controladores/acceso.js';
import { guardarPerfil, guardarDireccion, eliminarDireccion, predeterminarDireccion } from '../../controladores/cuenta.js';
import { TarjetasGuardadas } from '../componentes/TarjetasGuardadas.jsx';
import { enfocar } from '../../controladores/mensajes.js';
import { Boton } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';
import { Campo, Casilla } from '../componentes/Campo.jsx';
import { Ubicacion } from '../componentes/Ubicacion.jsx';
import { MenuCuenta, PaginaVacia, Vacio } from '../componentes/Comunes.jsx';
import { Cuadricula } from '../componentes/Productos.jsx';

function SinSesion() {
  return <PaginaVacia titulo="Tu cuenta Mercadillo" texto="Inicia sesión para administrar tu perfil."><Boton ruta="login">Iniciar sesión</Boton></PaginaVacia>;
}

function PestanaAcceso({ valor, activa, children }) {
  const pulsar = () => {
    cambiarPestanaAcceso(valor);
    setTimeout(() => enfocar(document.querySelector(`[data-pestana="${valor}"]`)), 0);
  };
  return (
    <button type="button" data-pestana={valor} className={`chip ${activa ? 'active' : ''}`} aria-pressed={activa} onClick={pulsar}>{children}</button>
  );
}

export function Acceso() {
  const { authTab } = useEstado();
  const iniciando = authTab === 'login';
  const formulario = useFormulario(accesoRemoto);
  const formRef = useRef(null);
  const [recuperar, recuperando] = useAccion(async () => {
    const correo = formRef.current.elements.email;
    if (correo.value.trim() && !formulario.validarCampo(formRef.current, 'email')) return;
    try { await recuperarContrasena(correo.value); }
    catch (error) {
      if (!error.campo) throw error;
      formulario.mostrarErrorCampo(formRef.current, error.campo, error.message);
    }
  });
  return (
    <div className="wrap">
      <div className="auth panel">
        <div className="chips" role="group" aria-label="Acceso a la cuenta">
          <PestanaAcceso valor="login" activa={iniciando}>Iniciar sesión</PestanaAcceso>
          <PestanaAcceso valor="register" activa={!iniciando}>Crear cuenta</PestanaAcceso>
        </div>
        <h1 className="auth-title">{iniciando ? 'Bienvenido de nuevo' : 'Un gusto conocerte'}</h1>
        <p>Tu rincón de sabores lojanos.</p>
        <FormularioContexto.Provider value={formulario.contexto}>
          <form ref={formRef} noValidate onSubmit={formulario.alEnviar}>
            {!iniciando && <><Campo etiqueta="Nombre" nombre="name" /><Campo etiqueta="Apellido" nombre="surname" /></>}
            <Campo etiqueta="Correo electrónico" nombre="email" tipo="email" />
            <Campo etiqueta="Contraseña" nombre="password" tipo="password" autoComplete={iniciando ? 'current-password' : 'new-password'} />
            {!iniciando && <Campo etiqueta="Confirmar contraseña" nombre="confirm" tipo="password" autoComplete="new-password" />}
            {!iniciando && <Casilla nombre="terms">Acepto los términos de uso y privacidad.</Casilla>}
            <button className="btn full" disabled={formulario.enviando}>{iniciando ? 'Iniciar sesión' : 'Crear cuenta'}</button>
          </form>
        </FormularioContexto.Provider>
        {iniciando && <button className="chip recovery-button" type="button" disabled={recuperando} onClick={recuperar}>¿Olvidaste tu contraseña?</button>}
        <p className="demo-note">Crea tu cuenta con una contraseña de al menos 6 caracteres.</p>
      </div>
    </div>
  );
}

export function Recuperacion() {
  const formulario = useFormulario(guardarNuevaContrasena);
  return (
    <div className="wrap narrow">
      <div className="auth panel">
        <Migas niveles={[{ texto: 'Recuperar acceso' }]} />
        <h1 className="auth-title">Nueva contraseña</h1>
        <p>Escribe la nueva contraseña para tu cuenta.</p>
        <FormularioContexto.Provider value={formulario.contexto}>
          <form noValidate onSubmit={formulario.alEnviar}>
            <Campo etiqueta="Contraseña nueva" nombre="password" tipo="password" autoComplete="new-password" />
            <button className="btn full" disabled={formulario.enviando}>Guardar contraseña</button>
          </form>
        </FormularioContexto.Provider>
      </div>
    </div>
  );
}

function FormularioPerfil({ profile }) {
  const formulario = useFormulario(guardarPerfil);
  return (
    <div className="panel">
      <h2>Mi perfil</h2>
      <FormularioContexto.Provider value={formulario.contexto}>
        <form noValidate onSubmit={formulario.alEnviar}>
          <div className="fields">
            <Campo etiqueta="Nombre" nombre="name" defaultValue={profile.name} />
            <Campo etiqueta="Apellido" nombre="surname" defaultValue={profile.surname} />
            <Campo etiqueta="Correo de acceso" nombre="email" tipo="email" defaultValue={profile.email} readOnly />
            <Campo etiqueta="Teléfono" nombre="phone" tipo="tel" requerido={false} defaultValue={profile.phone} />
          </div>
          <button className="btn save-profile-button" disabled={formulario.enviando}>Guardar información</button>
        </form>
      </FormularioContexto.Provider>
    </div>
  );
}

function DireccionGuardada({ direccion, indice, alEditar }) {
  const [eliminar, eliminando] = useAccion(() => eliminarDireccion(indice));
  const [predeterminar, guardando] = useAccion(() => predeterminarDireccion(direccion.code));
  const etiqueta = `${direccion.address}, ${direccion.city}`;
  return (
    <article className="panel order">
      <h3>{direccion.address}</h3>
      {direccion.isDefault && <p className="status">Predeterminada</p>}
      <p>{direccion.city} · {direccion.reference}</p>
      <div className="buttons">
        {!direccion.isDefault && <button className="btn secondary" type="button" disabled={guardando || eliminando} onClick={predeterminar}>Usar como predeterminada</button>}
        <button className="btn secondary" type="button" aria-label={`Editar dirección ${etiqueta}`} onClick={() => alEditar(indice)}>Editar</button>
        <button className="btn secondary" type="button" disabled={eliminando} aria-label={`Eliminar dirección ${etiqueta}`} onClick={eliminar}>Eliminar</button>
      </div>
    </article>
  );
}

const DIRECCION_VACIA = { index: -1, address: '', province: '', city: '', reference: '' };

function FormularioDireccion({ inicial, alTerminar }) {
  const [valores, setValores] = useState(inicial);
  const cambiar = (cambios) => setValores((actual) => ({ ...actual, ...cambios }));
  const formulario = useFormulario(async (datos) => { await guardarDireccion(datos); alTerminar(); });
  const formRef = useRef(null);
  return (
    <FormularioContexto.Provider value={formulario.contexto}>
      <form ref={formRef} className="panel spaced-panel" id="address-form" noValidate onSubmit={formulario.alEnviar}>
        <input type="hidden" name="index" value={valores.index} />
        <div className="fields">
          <Campo etiqueta="Dirección" nombre="address" maxLength={120} value={valores.address} autoFocus onChange={(e) => cambiar({ address: e.target.value })} />
          <Ubicacion provincia={valores.province} ciudad={valores.city} alCambiar={cambiar} />
          <Campo etiqueta="Referencia" nombre="reference" requerido={false} maxLength={60} value={valores.reference} onChange={(e) => cambiar({ reference: e.target.value })} />
        </div>
        <label className="saved-option"><input type="checkbox" name="defaultAddress" defaultChecked={valores.isDefault} />Usar como dirección predeterminada</label>
        <button className="btn full" disabled={formulario.enviando}>Guardar dirección</button>
      </form>
    </FormularioContexto.Provider>
  );
}

function Direcciones() {
  const { addresses } = useEstado();
  const [edicion, setEdicion] = useState(null);
  const editar = (indice) => setEdicion({ ...DIRECCION_VACIA, ...addresses[indice], index: indice, key: Date.now() });
  return (
    <>
      <h2>Mis direcciones</h2>
      {addresses.length
        ? addresses.map((d, i) => <DireccionGuardada key={d.code} direccion={d} indice={i} alEditar={editar} />)
        : <p>Aún no tienes direcciones guardadas.</p>}
      <button className="btn" type="button" onClick={() => setEdicion({ ...DIRECCION_VACIA, key: Date.now() })}>Añadir nueva dirección</button>
      {edicion && <FormularioDireccion key={edicion.key} inicial={edicion} alTerminar={() => setEdicion(null)} />}
    </>
  );
}

export function Cuenta({ direcciones = false }) {
  const { profile } = useEstado();
  if (!profile) return <SinSesion />;
  return (
    <div className="wrap">
      <Migas niveles={[{ texto: 'Mi cuenta' }]} />
      <h1 className="page-title">Hola, {profile.name}.</h1>
      <div className="account">
        <MenuCuenta activa={direcciones ? 'direcciones' : 'cuenta'} />
        <div key={profile.code}>{direcciones ? <Direcciones /> : <><FormularioPerfil profile={profile} /><TarjetasGuardadas /></>}</div>
      </div>
    </div>
  );
}

export function Favoritos() {
  const { profile, products, favorites } = useEstado();
  if (!profile) {
    return <PaginaVacia titulo="Tus favoritos, en tu cuenta" texto="Inicia sesión para guardar tus productos favoritos."><Boton ruta="login">Iniciar sesión</Boton></PaginaVacia>;
  }
  const guardados = products.filter((p) => favorites.includes(p.id));
  return (
    <div className="wrap">
      <Migas niveles={[{ texto: 'Favoritos' }]} />
      <h1 className="page-title">Mis favoritos</h1>
      <p>Los sabores que quieres volver a encontrar.</p>
      <h2 className="sr-only">Productos guardados</h2>
      {guardados.length ? <Cuadricula productos={guardados} /> : (
        <Vacio icono="♡" titulo="Aún no tienes productos favoritos." texto="Guarda productos para encontrarlos fácilmente después.">
          <Boton ruta="tienda">Explorar productos</Boton>
        </Vacio>
      )}
    </div>
  );
}
