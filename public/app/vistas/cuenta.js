'use strict';

function crearCamposRegistro() {
  return authTab === 'register' ? crearCampo('Nombre', 'name') + crearCampo('Apellido', 'surname') : '';
}

function crearConfirmacionRegistro() {
  if (authTab !== 'register') return '';
  return crearCampo('Confirmar contraseña', 'confirm', 'password') +
    '<label><input type="checkbox" name="terms" required>Acepto los términos de esta demostración.</label>';
}

function crearBotonRecuperacion() {
  return authTab === 'login' ? '<button class="chip recovery-button" type="button" data-action="recover">¿Olvidaste tu contraseña?</button>' : '';
}

function mostrarAcceso() {
  const iniciando = authTab === 'login';
  return plantilla('acceso', {
    claseAcceso: iniciando ? 'active' : '',
    claseRegistro: iniciando ? '' : 'active',
    titulo: iniciando ? 'Bienvenido de nuevo' : 'Un gusto conocerte',
    datosRegistro: crearCamposRegistro(),
    correo: crearCampo('Correo electrónico', 'email', 'email'),
    contrasena: crearCampo('Contraseña', 'password', 'password'),
    confirmacion: crearConfirmacionRegistro(),
    textoBoton: iniciando ? 'Iniciar sesión' : 'Crear cuenta',
    recuperacion: crearBotonRecuperacion(),
  });
}

function mostrarRecuperacion() {
  return html`
    <div class="wrap narrow">
      <div class="auth panel">
        ${crearRuta('Recuperar acceso')}
        <h1 class="auth-title">Nueva contraseña</h1>
        <p>Escribe la nueva contraseña para tu cuenta.</p>
        <form data-form="password">
          ${crearCampo('Contraseña nueva', 'password', 'password')}
          <button class="btn full">Guardar contraseña</button>
        </form>
      </div>
    </div>
  `;
}

function crearDireccionGuardada(direccion, indice) {
  const etiqueta = escaparTexto(`${direccion.address}, ${direccion.city}`);
  return html`
    <article class="panel order">
      <h3>${escaparTexto(direccion.address)}</h3>
      <p>${escaparTexto(direccion.city)} · ${escaparTexto(direccion.reference)}</p>
      <div class="buttons">
        <button class="btn secondary" data-action="edit-address" data-index="${indice}" aria-label="Editar dirección ${etiqueta}">Editar</button>
        <button class="btn secondary" data-action="delete-address" data-index="${indice}" aria-label="Eliminar dirección ${etiqueta}">Eliminar</button>
      </div>
    </article>
  `;
}

function crearDirecciones() {
  return html`
    <h2>Mis direcciones</h2>
    ${lista(addresses, crearDireccionGuardada) || '<p>Aún no tienes direcciones guardadas.</p>'}
    <button class="btn" data-action="new-address">Añadir nueva dirección</button>
    <form class="panel hidden spaced-panel" id="address-form" data-form="address">
      <input type="hidden" name="index" value="-1" />
      <div class="fields">
        ${crearCampo('Dirección', 'address')}${crearUbicacion()}${crearCampo('Referencia', 'reference', 'text', '', false)}
      </div>
      <button class="btn full">Guardar dirección</button>
    </form>
  `;
}

function crearFormularioPerfil() {
  const correo = crearCampo('Correo de acceso', 'email', 'email', profile.email).replace('<input ', '<input readonly ');
  return html`
    <div class="panel">
      <h2>Mi perfil</h2>
      <form data-form="profile">
        <div class="fields">
          ${crearCampo('Nombre', 'name', 'text', profile.name)}${crearCampo('Apellido', 'surname', 'text', profile.surname)}
          ${correo}${crearCampo('Teléfono', 'phone', 'tel', profile.phone, false)}
        </div>
        <button class="btn save-profile-button">Guardar información</button>
      </form>
    </div>
  `;
}

function mostrarCuenta(direcciones = false) {
  if (!profile) return plantilla('cuenta-vacio', { boton: crearBoton('Iniciar sesión', 'login') });
  return plantilla('cuenta', {
    ruta: crearRuta('Mi cuenta'),
    nombre: escaparTexto(profile.name),
    menu: crearMenuCuenta(direcciones ? 'direcciones' : 'cuenta'),
    contenido: direcciones ? crearDirecciones() : crearFormularioPerfil(),
  });
}

function mostrarFavoritos() {
  if (!profile) return plantilla('favoritos-vacio', { boton: crearBoton('Iniciar sesión', 'login') });
  const guardados = products.filter((p) => favorites.includes(p.id));
  return plantilla('favoritos', {
    ruta: crearRuta('Favoritos'),
    productos: guardados.length ? crearCuadricula(guardados) : crearVacio({
      icono: '♡',
      titulo: 'Aún no tienes productos favoritos.',
      texto: 'Guarda productos para encontrarlos fácilmente después.',
      accion: crearBoton('Explorar productos', 'tienda'),
    }),
  });
}
