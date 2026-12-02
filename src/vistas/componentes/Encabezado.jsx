import { useState } from 'react';
import { useEstado } from '../hooks/useEstado.js';
import { buscarProducto } from '../../modelos/catalogo.js';
import { cantidadArticulos } from '../../modelos/carrito.js';
import { Enlace, EnlaceActivo } from './Enlace.jsx';
import { Icono, Logo } from './Icono.jsx';

const ENLACES_PRINCIPALES = [
  ['inicio', 'Inicio'],
  ['tienda', 'Tienda'],
  ['categoria', 'Café'],
  ['categoria?tipo=Tradicionales', 'Productos Lojanos'],
  ['nosotros', 'Nosotros'],
  ['ayuda', 'Ayuda'],
];

function seccionDeCategoria(categoria) {
  return categoria === 'Café' ? 'categoria' : 'categoria?tipo=Tradicionales';
}

export function seccionActiva(ruta) {
  if (ruta.name === 'categoria') return seccionDeCategoria(ruta.params.get('tipo') || 'Café');
  if (ruta.name === 'producto') return seccionDeCategoria(buscarProducto(ruta.params.get('id') || 1)?.category);
  if (ruta.name === 'busqueda') return 'tienda';
  return ruta.name;
}

function Contador({ cantidad }) {
  return cantidad ? <span className="badge">{cantidad}</span> : null;
}

function IconoEnlace({ ruta, etiqueta, icono, cantidad = 0 }) {
  return (
    <Enlace ruta={ruta} className="icon" aria-label={etiqueta}>
      <span className="sr-only">{etiqueta}</span>
      <Icono nombre={icono} />
      <Contador cantidad={cantidad} />
    </Enlace>
  );
}

export function Encabezado({ ruta }) {
  const { favorites, profile, soporte } = useEstado();
  const avisosCuenta = soporte.sinLeerCliente + soporte.sinLeerSoporte;
  const [menuAbierto, setMenuAbierto] = useState(false);
  const activa = seccionActiva(ruta);
  return (
    <div className="nav">
      <Logo />
      <nav id="main-navigation" className={`navlinks ${menuAbierto ? 'open' : ''}`} aria-label="Navegación principal">
        {ENLACES_PRINCIPALES.map(([destino, texto]) => <EnlaceActivo key={destino} ruta={destino} activa={activa}>{texto}</EnlaceActivo>)}
      </nav>
      <div className="actions">
        <IconoEnlace ruta="busqueda" etiqueta="Buscar" icono="search" />
        <IconoEnlace ruta="favoritos" etiqueta="Favoritos" icono="heart" cantidad={favorites.length} />
        <IconoEnlace ruta={profile ? (avisosCuenta ? 'incidencias' : 'cuenta') : 'login'} etiqueta={avisosCuenta ? `Mi cuenta, ${avisosCuenta} mensajes de soporte sin leer` : 'Mi cuenta'} icono="user" cantidad={avisosCuenta} />
        <IconoEnlace ruta="carrito" etiqueta="Carrito" icono="bag" cantidad={cantidadArticulos()} />
        <button className="icon mobile-menu" type="button" aria-label="Abrir navegación" aria-expanded={menuAbierto}
          aria-controls="main-navigation" onClick={() => setMenuAbierto(!menuAbierto)}>
          <Icono nombre="menu" />
        </button>
      </div>
    </div>
  );
}
