import { useCallback, useState } from 'react';
import { anunciar, mostrarMensaje } from '../../controladores/mensajes.js';

// Ejecuta una acción asíncrona de un botón: lo deshabilita mientras dura e informa los errores.
export function useAccion(accion) {
  const [ocupado, setOcupado] = useState(false);
  const ejecutar = useCallback(async () => {
    setOcupado(true);
    try { await accion(); }
    catch (error) {
      const mensaje = error?.message || 'No se pudo completar la operación';
      mostrarMensaje(mensaje);
      anunciar(mensaje);
    } finally { setOcupado(false); }
  }, [accion]);
  return [ejecutar, ocupado];
}
