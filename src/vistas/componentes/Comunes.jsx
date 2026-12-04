import { estado } from '../../modelos/estado.js';
import { esTecnico, esAdministrador } from '../../modelos/soporte.js';
import { useEstado } from '../hooks/useEstado.js';
import { EnlaceActivo } from './Enlace.jsx';
import { useAccion } from '../hooks/useAccion.js';
import { salirDeCuenta } from '../../controladores/acceso.js';

export function Vacio({ icono, titulo, texto, children }) {
  return (
    <div className="empty">
      {icono && <div className="big-icon" aria-hidden="true">{icono}</div>}
      <h2>{titulo}</h2>
      <p>{texto}</p>
      {children}
    </div>
  );
}

export function Filtro({ etiqueta, clave, opciones, alCambiar }) {
  return (
    <label>
      {etiqueta}
      <select value={estado.filters[clave]} onChange={(evento) => alCambiar(clave, evento.target)}>
        <option value="">Todos</option>
        {opciones.map((opcion) => <option key={opcion} value={opcion}>{opcion}</option>)}
      </select>
    </label>
  );
}

const OPCIONES_CUENTA = [['cuenta', 'Mi perfil'], ['direcciones', 'Direcciones'], ['pedidos', 'Mis pedidos'], ['favoritos', 'Favoritos']];

function Contador({ cantidad, etiqueta }) {
  if (!cantidad) return null;
  return <span className="badge menu-badge" aria-label={`${cantidad} ${etiqueta}`}>{cantidad}</span>;
}

// Opciones de soporte según los roles de la cuenta (el servidor vuelve a comprobarlos en cada acción).
function opcionesSoporte({ roles, sinLeerCliente, sinLeerSoporte }) {
  const opciones = [['incidencias', 'Mis incidencias', sinLeerCliente, 'respuestas sin leer']];
  if (esTecnico(roles)) opciones.push(['soporte', 'Panel de soporte', sinLeerSoporte, 'incidencias sin leer']);
  if (esAdministrador(roles)) opciones.push(['inventario', 'Productos e inventario', 0, ''], ['equipo', 'Equipo de soporte', 0, '']);
  return opciones;
}

export function MenuCuenta({ activa }) {
  const { soporte } = useEstado();
  const [salir, ocupado] = useAccion(salirDeCuenta);
  return (
    <nav className="account-menu panel" aria-label="Mi cuenta">
      {OPCIONES_CUENTA.map(([ruta, texto]) => <EnlaceActivo key={ruta} ruta={ruta} activa={activa}>{texto}</EnlaceActivo>)}
      {opcionesSoporte(soporte).map(([ruta, texto, cantidad, etiqueta]) => (
        <EnlaceActivo key={ruta} ruta={ruta} activa={activa}>{texto}<Contador cantidad={cantidad} etiqueta={etiqueta} /></EnlaceActivo>
      ))}
      <button type="button" disabled={ocupado} onClick={salir}>Cerrar sesión</button>
    </nav>
  );
}

export function PaginaVacia({ titulo, texto, children }) {
  return (
    <div className="wrap empty">
      <h1 className="page-title">{titulo}</h1>
      {texto && <p>{texto}</p>}
      {children}
    </div>
  );
}
