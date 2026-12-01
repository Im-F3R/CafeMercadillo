import { reiniciarDatosCuenta } from '../modelos/estado.js';
import { crearClienteSupabase, obtenerBaseDatos } from '../modelos/supabase.js';
import { cargarCatalogoRemoto } from '../modelos/catalogo.js';
import { cargarCuentaRemota } from '../modelos/cuenta.js';
import { obtenerSesion } from '../modelos/autenticacion.js';
import { irA } from './navegacion.js';

const CLAVES_LOCALES_ANTIGUAS = ['accounts', 'profile', 'favoriteAccounts', 'favorites', 'orders', 'addresses', 'lastOrder', 'cart', 'coupon'];

function borrarDatosLocalesAntiguos() {
  CLAVES_LOCALES_ANTIGUAS.forEach((clave) => window.localStorage.removeItem('mercadillo-' + clave));
}

function vieneDeRecuperacion() {
  return new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery';
}

function escucharCambiosDeSesion() {
  obtenerBaseDatos().auth.onAuthStateChange((evento) => {
    if (evento === 'PASSWORD_RECOVERY') setTimeout(() => irA('recuperar'), 0);
    if (evento === 'SIGNED_OUT') setTimeout(reiniciarDatosCuenta, 0);
  });
}

export async function conectarTienda() {
  const recuperando = vieneDeRecuperacion();
  crearClienteSupabase();
  borrarDatosLocalesAntiguos();
  await cargarCatalogoRemoto();
  const sesion = await obtenerSesion();
  if (sesion) await cargarCuentaRemota();
  if (sesion && recuperando) irA('recuperar');
  escucharCambiosDeSesion();
}
