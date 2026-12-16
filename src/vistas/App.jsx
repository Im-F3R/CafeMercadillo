import { useEffect } from 'react';
import { PAGINAS } from '../configuracion.js';
import { enfocar } from '../controladores/mensajes.js';
import { Encabezado } from './componentes/Encabezado.jsx';
import { Pie } from './componentes/Pie.jsx';
import { Avisos } from './componentes/Avisos.jsx';
import { Inicio } from './paginas/Inicio.jsx';
import { Catalogo } from './paginas/Catalogo.jsx';
import { Producto } from './paginas/Producto.jsx';
import { Carrito } from './paginas/Carrito.jsx';
import { Pago } from './paginas/Pago.jsx';
import { Confirmacion } from './paginas/Confirmacion.jsx';
import { Pedidos, Seguimiento } from './paginas/Pedidos.jsx';
import { Acceso, Recuperacion, Cuenta, Favoritos } from './paginas/Cuenta.jsx';
import { Ayuda } from './paginas/Ayuda.jsx';
import { Nosotros } from './paginas/Nosotros.jsx';
import { Incidencias } from './paginas/Incidencias.jsx';
import { PanelSoporte } from './paginas/PanelSoporte.jsx';
import { Equipo } from './paginas/Equipo.jsx';
import { Inventario } from './paginas/Inventario.jsx';
import { Personal } from './paginas/Personal.jsx';
import { useEstado } from './hooks/useEstado.js';

const VISTAS = {
  inicio: Inicio,
  tienda: Catalogo,
  categoria: Catalogo,
  busqueda: Catalogo,
  producto: Producto,
  carrito: Carrito,
  checkout: Pago,
  confirmacion: Confirmacion,
  login: Acceso,
  recuperar: Recuperacion,
  cuenta: () => <Cuenta />,
  direcciones: () => <Cuenta direcciones />,
  pedidos: Pedidos,
  seguimiento: Seguimiento,
  favoritos: Favoritos,
  nosotros: Nosotros,
  ayuda: Ayuda,
  incidencias: Incidencias,
  soporte: PanelSoporte,
  equipo: Equipo,
  inventario: Inventario,
};

export function tituloDocumento(nombre) {
  return (PAGINAS[nombre] || PAGINAS.inicio) + ' | Café Mercadillo';
}

function saltarAlContenido(evento) {
  evento.preventDefault();
  const principal = document.getElementById('app');
  enfocar(principal);
  principal.scrollIntoView();
}

export function App({ ruta, anio }) {
  const Vista = VISTAS[ruta.name] || Inicio;
  const { profile, soporte } = useEstado();
  const roles = soporte.roles.filter(r => r === 'BODEGA' || r === 'REPARTIDOR');
  const interno = profile && roles.length > 0 && ruta.name !== 'recuperar';
  useEffect(() => {
    document.title = interno ? 'Personal | Café Mercadillo' : tituloDocumento(ruta.name);
  }, [ruta.name, interno]);
  if (interno) return <><Personal key={profile.code + roles.join()} roles={roles} /><Avisos /></>;
  return (
    <>
      <a className="skip-link" href="#app" onClick={saltarAlContenido}>Saltar al contenido</a>
      <header id="header"><Encabezado ruta={ruta} /></header>
      <main id="app" tabIndex={-1}><Vista ruta={ruta} /></main>
      <footer id="footer"><Pie anio={anio} /></footer>
      <Avisos />
    </>
  );
}
