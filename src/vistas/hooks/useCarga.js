import { useCallback, useEffect, useState } from 'react';

// Carga datos al montar (solo en el navegador) y permite recargarlos o reemplazarlos.
export function useCarga(cargar, dependencias) {
  const [estado, setEstado] = useState({ datos: null, error: '', cargando: true });
  const recargar = useCallback(async () => {
    setEstado((actual) => ({ ...actual, cargando: true }));
    try { setEstado({ datos: await cargar(), error: '', cargando: false }); }
    catch (error) { setEstado({ datos: null, error: error.message || 'No se pudo cargar la información.', cargando: false }); }
  }, dependencias);
  useEffect(() => { recargar(); }, [recargar]);
  const reemplazar = useCallback((datos) => setEstado({ datos, error: '', cargando: false }), []);
  return { ...estado, recargar, reemplazar };
}
