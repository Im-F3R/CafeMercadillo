import { Enlace } from './Enlace.jsx';

// niveles: [{ texto, ruta? }]; el último es la página actual.
export function Migas({ niveles }) {
  return (
    <nav className="crumb" aria-label="Migas de pan">
      <ol>
        <li><Enlace ruta="inicio">Inicio</Enlace></li>
        {niveles.map((nivel, indice) => (
          <li key={nivel.texto}>
            {indice === niveles.length - 1
              ? <span aria-current="page">{nivel.texto}</span>
              : <Enlace ruta={nivel.ruta}>{nivel.texto}</Enlace>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
