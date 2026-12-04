import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { validarFormulario, validarControl } from '../../controladores/validacion.js';
import { anunciar, mostrarMensaje, enfocar } from '../../controladores/mensajes.js';

export const FormularioContexto = createContext({ errores: {}, limpiarError: () => {} });

export const useErroresFormulario = () => useContext(FormularioContexto);

function enfocarCampo(formulario, nombre) {
  enfocar(formulario?.elements.namedItem(nombre), false);
}

function informarError(error) {
  const mensaje = error?.message || 'No se pudo completar la operación. Inténtalo de nuevo.';
  mostrarMensaje(mensaje);
  anunciar(mensaje);
}

// Valida, envía una sola vez y muestra los errores junto a cada campo.
export function useFormulario(accion) {
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const enviandoRef = useRef(false);

  const limpiarError = useCallback((nombre) => {
    setErrores((actuales) => (actuales[nombre] ? { ...actuales, [nombre]: '' } : actuales));
  }, []);

  const mostrarErrorCampo = useCallback((formulario, nombre, mensaje) => {
    setErrores((actuales) => ({ ...actuales, [nombre]: mensaje }));
    enfocarCampo(formulario, nombre);
    anunciar(mensaje);
  }, []);

  // Errores de validación del servidor: { campo: mensaje }. Enfoca el primer campo que exista en el formulario.
  const mostrarErroresCampos = useCallback((formulario, detalles, mensaje) => {
    setErrores((actuales) => ({ ...actuales, ...detalles }));
    const primero = Object.keys(detalles).find((nombre) => formulario?.elements.namedItem(nombre));
    if (primero) enfocarCampo(formulario, primero);
    anunciar(mensaje || 'Hay errores en el formulario.');
  }, []);

  const validarCampo = useCallback((formulario, nombre) => {
    const control = formulario.elements.namedItem(nombre);
    const mensaje = control ? validarControl(control) : '';
    if (mensaje) mostrarErrorCampo(formulario, nombre, mensaje);
    return !mensaje;
  }, [mostrarErrorCampo]);

  const enviar = useCallback(async (formulario) => {
    const datos = Object.fromEntries(new FormData(formulario));
    enviandoRef.current = true;
    setEnviando(true);
    try { await accion(datos, formulario); }
    catch (error) {
      if (error.detalles) mostrarErroresCampos(formulario, error.detalles, error.message);
      else if (error.campo) mostrarErrorCampo(formulario, error.campo, error.message);
      else informarError(error);
    } finally {
      enviandoRef.current = false;
      setEnviando(false);
    }
  }, [accion, mostrarErrorCampo, mostrarErroresCampos]);

  const alEnviar = useCallback((evento) => {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    if (enviandoRef.current) return;
    const encontrados = validarFormulario(formulario);
    setErrores(encontrados);
    const primero = Object.keys(encontrados)[0];
    if (primero) {
      enfocarCampo(formulario, primero);
      anunciar('Hay errores en el formulario. Revisa el campo seleccionado.');
      return;
    }
    enviar(formulario);
  }, [enviar]);

  return { errores, enviando, alEnviar, limpiarError, validarCampo, mostrarErrorCampo, contexto: { errores, limpiarError } };
}
