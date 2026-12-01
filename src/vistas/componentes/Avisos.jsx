import { useEstado } from '../hooks/useEstado.js';

// Aviso visible (toast) y región viva para lectores de pantalla.
export function Avisos() {
  const { mensaje, anuncio } = useEstado();
  return (
    <>
      <div id="toast" className={mensaje.visible ? 'visible' : undefined} role="status" aria-live="polite">{mensaje.texto}</div>
      <div id="accessibility-status" className="sr-only" role="status" aria-live="polite" aria-atomic="true">{anuncio}</div>
    </>
  );
}
