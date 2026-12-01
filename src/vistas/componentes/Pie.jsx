import { Enlace } from './Enlace.jsx';
import { Logo } from './Icono.jsx';

const COLUMNAS = [
  ['Explora Mercadillo', [['tienda', 'Nuestra tienda'], ['categoria', 'Café lojano'], ['categoria?tipo=Tradicionales', 'Productos lojanos'], ['nosotros', 'Nuestra historia']]],
  ['Estamos para ayudarte', [['ayuda', 'Preguntas frecuentes'], ['ayuda?tema=Envíos', 'Envíos y entregas'], ['ayuda?tema=Cuenta', 'Términos y privacidad']]],
];

function ColumnaPie([titulo, enlaces]) {
  return (
    <div key={titulo}>
      <h2>{titulo}</h2>
      {enlaces.map(([ruta, texto]) => <Enlace key={ruta} ruta={ruta}>{texto}</Enlace>)}
    </div>
  );
}

export function Pie({ anio }) {
  return (
    <div className="wrap">
      <div className="footer-grid">
        <div>
          <Logo />
          <p>El sabor de nuestra tierra,<br />el cariño de nuestra gente.</p>
        </div>
        {COLUMNAS.map(ColumnaPie)}
        <div>
          <h2>Hablemos</h2>
          <p>Loja, Ecuador<br />Lunes a viernes · 09:00–18:00</p>
          <Enlace ruta="ayuda">Contáctanos →</Enlace>
          <p>Catálogo y datos de demostración</p>
        </div>
      </div>
      <div className="copyright">
        <span>© {anio} Café Mercadillo. Hecho con raíces lojanas.</span>
        <Enlace ruta="ayuda">Ayuda y contacto</Enlace>
      </div>
    </div>
  );
}
