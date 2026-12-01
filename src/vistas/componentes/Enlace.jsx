import { urlPagina } from '../../modelos/rutas.js';

export function Enlace({ ruta, children, ...atributos }) {
  return <a href={urlPagina(ruta)} {...atributos}>{children}</a>;
}

export function EnlaceActivo({ ruta, activa, children }) {
  const actual = activa === ruta;
  return (
    <Enlace ruta={ruta} className={actual ? 'active' : undefined} aria-current={actual ? 'page' : undefined}>
      {children}
    </Enlace>
  );
}

export function Boton({ ruta, children, secundario = false, etiqueta }) {
  return (
    <Enlace ruta={ruta} className={`btn ${secundario ? 'secondary' : ''}`} aria-label={etiqueta}>
      {children}
    </Enlace>
  );
}
