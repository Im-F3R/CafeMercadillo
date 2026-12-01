'use strict';

function cambiarPestanaAcceso(boton) {
  const correo = $('[data-form="auth"] [name="email"]')?.value || '';
  authTab = boton.dataset.value;
  mostrarPagina();
  const campoCorreo = $('[data-form="auth"] [name="email"]');
  if (campoCorreo) campoCorreo.value = correo;
  enfocar($(`[data-action="auth-tab"][data-value="${authTab}"]`));
  anunciar(authTab === 'register' ? 'Formulario para crear cuenta.' : 'Formulario para iniciar sesión.');
}

function contrasenasCoinciden(datos, formulario) {
  if (datos.password === datos.confirm) return true;
  errorFormulario(formulario, 'confirm', 'Las contraseñas no coinciden');
  return false;
}

function datosRegistro(datos) {
  return { correo: datos.email.trim(), contrasena: datos.password, nombre: datos.name.trim(), apellido: datos.surname.trim() };
}

async function restaurarCarritoPendiente() {
  const linea = leerPendiente('carrito-pendiente');
  if (linea) await sumarAlCarrito(linea.presentacion, linea.cantidad);
}

async function restaurarFavoritoPendiente() {
  const producto = buscarProducto(favoritoPendiente ?? leerPendiente('favorito-pendiente'));
  favoritoPendiente = null;
  guardarPendiente('favorito-pendiente', null);
  if (producto) await operacionRemota('favorito', { producto: producto.code, guardar: true });
}

function volverTrasAcceso(mensaje) {
  sessionStorage.removeItem('mercadillo-retorno');
  irA(returnTo);
  returnTo = 'cuenta';
  mostrarPagina();
  mostrarMensaje(mensaje);
}

async function completarAcceso(mensaje) {
  await cargarCuentaRemota();
  await restaurarCarritoPendiente();
  await restaurarFavoritoPendiente();
  volverTrasAcceso(mensaje);
}

async function accesoRemoto(datos, formulario) {
  if (authTab === 'register') {
    if (!contrasenasCoinciden(datos, formulario)) return;
    await registrarCuenta(datosRegistro(datos));
    await completarAcceso('Cuenta creada correctamente');
    return;
  }
  await iniciarSesion(datos.email.trim(), datos.password);
  await completarAcceso('Sesión iniciada');
}

function correoRecuperacionValido(correo) {
  if (!correo) return false;
  if (!correo.value.trim()) {
    errorFormulario(correo.form, 'email', 'Escribe tu correo para recuperar la contraseña.');
    return false;
  }
  if (validarControl(correo)) return true;
  enfocar(correo, false);
  return false;
}

async function recuperarContrasena() {
  const correo = $('[data-form="auth"] [name="email"]');
  if (!correoRecuperacionValido(correo)) return;
  await solicitarRecuperacion(correo.value.trim());
  mostrarMensaje('Te enviamos un correo con las instrucciones para recuperar tu contraseña.');
  anunciar('Correo de recuperación enviado.');
}

async function guardarNuevaContrasena(datos) {
  await cambiarContrasena(datos.password);
  mostrarMensaje('Contraseña actualizada');
  irA('cuenta');
}

async function salirDeCuenta() {
  await cerrarSesion();
  irA('login');
}
