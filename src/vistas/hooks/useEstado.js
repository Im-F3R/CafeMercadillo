import { useSyncExternalStore } from 'react';
import { estado, suscribir, obtenerVersion } from '../../modelos/estado.js';

// Devuelve el estado de la tienda y vuelve a dibujar el componente cuando cambia.
export function useEstado() {
  useSyncExternalStore(suscribir, obtenerVersion, obtenerVersion);
  return estado;
}
