const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');
const { cargarAplicacion, PUBLICA } = require('../scripts/cargar-aplicacion.cjs');

const CORREO_REGISTRADO = 'cliente@example.test';

function crearTablas() {
  return {
    producto: [{ prd_codigo__: 'P0000001', cat_codigo__: 'CAF', prd_nombre__: 'Café <img src=x onerror=alert(1)>', prd_descripcion__: 'Descripción: Café de prueba.\nOrigen: Origen de referencia: Alamor, provincia de Loja, Ecuador.\nCaracterísticas: Tostado medio, perfil equilibrado.', prd_imagen_url__: 'https://example.com/cafe.jpg', prd_iva_porcentaje__: 0 }],
    categoria: [{ cat_codigo__: 'CAF', cat_nombre__: 'Café' }],
    presentacion: [{ pre_codigo__: 'V0000101', prd_codigo__: 'P0000001', unm_codigo__: 'G', pre_cantidad__: 250, pre_molienda__: 'MOLIDO_MEDIA', pre_precio__: 17.25, pre_stock__: null }],
    metodo_pago: [{ met_codigo__: 'PAYPAL', met_nombre__: 'PayPal' }, { met_codigo__: 'TARJDEMO', met_nombre__: 'Tarjeta de prueba' }],
  };
}

function crearCliente(estado) {
  const tablas = crearTablas();
  const consulta = (nombre) => ({ order: async () => ({ data: tablas[nombre] }), then: (resolver) => resolver({ data: tablas[nombre] }) });
  return {
    from: (nombre) => ({ select: () => consulta(nombre) }),
    rpc: async (nombre, parametros) => {
      estado.llamadas.push({ nombre, parametros });
      if (nombre === 'tienda_correo_registrado') return estado.errorCorreo ? { error: { code: 'PGRST202' } } : { data: parametros.p_correo === CORREO_REGISTRADO };
      if (nombre === 'tienda_opiniones') return { data: [{ calificacion: 4, comentario: '<script>alert(1)</script>', fecha: '2026-11-02' }] };
      if (nombre === 'tienda_operacion') return operar(estado, parametros);
      return { data: { perfil: { codigo: 'U1', nombre: 'Cliente', apellido: 'Prueba', correo: CORREO_REGISTRADO, telefono: '0999999999' }, favoritos: estado.favoritos, direcciones: [], carrito: [], pedidos: estado.pedidos } };
    },
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: () => {},
      signInWithPassword: async () => { estado.conectado = true; return { error: null }; },
      resetPasswordForEmail: async () => ({ error: null }),
    },
  };
}

function operar(estado, { p_accion: accion, p_datos: datos }) {
  assert(estado.conectado, 'operación sin sesión');
  if (accion === 'favorito') estado.favoritos = datos.guardar ? ['P0000001'] : [];
  if (accion === 'pedido') {
    estado.pedidos = [{ codigo: 'PED1', fecha: '2026-12-01', estado: 'Recibido', total: 20.75, resumen: { metodo: 'TARJDEMO', items: [] }, pagos: [{ estado: 'SIMULADO' }] }];
    return { data: { pedido: 'PED1' } };
  }
  return { data: { ok: true } };
}

async function probarAcceso(app, cliente, estado) {
  const acceder = (correo) => app.ejecutar('accesoRemoto')({ email: correo, password: 'prueba123' }, null);
  cliente.auth.signInWithPassword = async () => ({ error: { code: 'invalid_credentials' } });
  await assert.rejects(acceder('nadie@example.test'), /^Error: El usuario no existe/);
  await assert.rejects(acceder(CORREO_REGISTRADO), /^Error: La contraseña es incorrecta/);
  estado.errorCorreo = true;
  await assert.rejects(acceder(CORREO_REGISTRADO), /^Error: El correo o la contraseña son incorrectos/);
  estado.errorCorreo = false;
  for (const [code, texto] of [['email_not_confirmed', 'Esta cuenta tiene pendiente'], ['over_request_rate_limit', 'Has realizado demasiados'], ['unexpected_failure', 'No se pudo conectar']]) {
    cliente.auth.signInWithPassword = async () => ({ error: { code, message: 'English message' } });
    await assert.rejects(acceder(CORREO_REGISTRADO), (error) => error.message.startsWith(texto));
  }
}

async function probarRecuperacion(app, cliente) {
  const recuperar = (correo) => app.ejecutar('solicitarRecuperacion')(correo);
  await assert.rejects(recuperar('nadie@example.test'), /El usuario no existe/);
  await recuperar(CORREO_REGISTRADO);
  for (const error of [{ code: 'over_email_send_rate_limit' }, { status: 429, message: 'For security purposes, you can only request this after 60 seconds.' }, { message: 'Some english failure' }]) {
    cliente.auth.resetPasswordForEmail = async () => ({ error });
    await assert.rejects(recuperar(CORREO_REGISTRADO), (e) => !/[a-z]+ purposes|english/i.test(e.message) && /espera|No se pudo/.test(e.message));
  }
}

function probarTarjeta(app) {
  const llamar = (fn, ...args) => app.ejecutar(fn)(...args);
  assert.equal(llamar('errorNumeroTarjeta', '4242 4242 4242 4242'), '');
  assert.equal(llamar('errorNumeroTarjeta', '378282246310005'), '');
  assert.match(llamar('errorNumeroTarjeta', '4242 4242 4242 4241'), /no es válido/);
  assert.match(llamar('errorNumeroTarjeta', '4242'), /16/);
  assert.match(llamar('errorNumeroTarjeta', '9999 9999 9999 9999'), /marca/);
  assert.equal(llamar('formatearNumeroTarjeta', '4242424242424242'), '4242 4242 4242 4242');
  assert.equal(llamar('formatearNumeroTarjeta', '378282246310005'), '3782 822463 10005');
  assert.equal(llamar('formatearVencimiento', '0829'), '08/29');
  assert.equal(llamar('errorVencimiento', '08/29', new Date(2026, 11, 1)), '');
  assert.match(llamar('errorVencimiento', '11/26', new Date(2026, 11, 1)), /vencida/);
  assert.match(llamar('errorVencimiento', '13/30', new Date(2026, 11, 1)), /mes/);
  assert.equal(llamar('errorCvv', '1234', '378282246310005'), '');
  assert.match(llamar('errorCvv', '123', '378282246310005'), /4 dígitos/);
  assert.equal(llamar('resultadoSimulacionTarjeta', '4242 4242 4242 4242').estado, 'APROBADO');
  assert.equal(llamar('resultadoSimulacionTarjeta', '4000 0000 0000 0002').estado, 'RECHAZADO');
}

function comprobarEstructura(documento, ruta) {
  assert.equal(documento.querySelectorAll('#app h1').length, 1, ruta);
  assert.equal(documento.querySelectorAll('#app [onerror]').length, 0, ruta);
  assert(documento.querySelector('#main-navigation'), 'encabezado completo en ' + ruta);
  assert(documento.querySelector('#footer .footer-grid'), 'pie completo en ' + ruta);
}

function probarImagenes(app) {
  for (const id of [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12]) {
    const rutas = new Set();
    for (const presentacion of ['Molido', 'En grano']) {
      for (const peso of ['250 g', '450 g', '900 g']) {
        const ruta = app.ejecutar('imagenProducto')({ id }, presentacion, peso);
        assert(fs.existsSync(path.join(PUBLICA, ruta)), ruta);
        assert(ruta.endsWith('.webp'), ruta);
        rutas.add(ruta);
      }
    }
    assert.equal(rutas.size, 6);
  }
  for (let id = 13; id <= 42; id++) assert(fs.existsSync(path.join(PUBLICA, app.ejecutar('imagenProducto')({ id }))), 'imagen ' + id);
  assert.equal(app.ejecutar("imagenProducto({ id: 99, image: 'original.jpg' })"), 'original.jpg');
}

function rellenarCheckout(documento, tarjeta) {
  const valores = {
    phone: '0999999999', address: 'Calle de prueba', cardName: 'CLIENTE PRUEBA',
    cardNumber: tarjeta, cardExpiry: '08/29', cardCvv: '123',
  };
  for (const [nombre, valor] of Object.entries(valores)) documento.querySelector(`[name="${nombre}"]`).value = valor;
  documento.querySelector('#province').value = 'Loja';
  documento.querySelector('#city').disabled = false;
  documento.querySelector('#city').innerHTML = '<option>Loja</option>';
  documento.querySelector('[name="terms"]').checked = true;
}

async function enviarCheckout(ventana) {
  ventana.document.querySelector('#checkout-form').dispatchEvent(new ventana.Event('submit', { cancelable: true, bubbles: true }));
  await new Promise((resolver) => setTimeout(resolver, 20));
}

async function probarCheckout(app, estado, navegar) {
  const documento = app.ventana.document;
  app.ejecutar("cart = [lineaDesdeVariante('V0000101', 1)]");
  navegar('checkout');
  assert.equal(documento.querySelector('[value="PAYPAL"]'), null, 'PayPal no se ofrece');
  assert(!documento.querySelector('#app').textContent.includes('PayPal'));
  assert.equal(documento.querySelector('[name="payment"]:checked').value, 'TARJDEMO');
  for (const campo of ['cardName', 'cardNumber', 'cardExpiry', 'cardCvv']) assert(documento.querySelector(`[name="${campo}"]`), campo);
  assert.equal(documento.querySelector('[name="cardResult"]'), null);

  rellenarCheckout(documento, '4242 4242 4242 4241');
  const antes = estado.llamadas.length;
  await enviarCheckout(app.ventana);
  assert.equal(documento.querySelector('[name="cardNumber"]').getAttribute('aria-invalid'), 'true');
  assert(!estado.llamadas.slice(antes).some((l) => l.parametros?.p_accion === 'pedido'));

  rellenarCheckout(documento, '4000 0000 0000 0002');
  await enviarCheckout(app.ventana);
  assert.match(documento.querySelector('#payment-status').textContent, /rechazado.*fondos insuficientes/);
  assert(!estado.llamadas.slice(antes).some((l) => l.parametros?.p_accion === 'pedido'));

  rellenarCheckout(documento, '4242 4242 4242 4242');
  await enviarCheckout(app.ventana);
  const pedido = estado.llamadas.find((l) => l.parametros?.p_accion === 'pedido');
  assert.equal(pedido.parametros.p_datos.simulacion, 'APROBADO');
  assert(!JSON.stringify(pedido.parametros).includes('4242'), 'el número de tarjeta no se envía');
  assert.equal(app.ventana.location.pathname, '/confirmacion.html');
  navegar('confirmacion?id=PED1');
  comprobarEstructura(documento, 'confirmacion');
  assert.match(documento.querySelector('.payment-receipt').textContent, /Visa terminada en 4242/);
}

async function probarCarritoTrasAcceso(app, estado, datos) {
  app.ejecutar('profile = null');
  await app.ejecutar('agregarRemoto')(1, 2, 'Molido', '250 g');
  const antes = estado.llamadas.length;
  await app.ejecutar('accesoRemoto')(datos, null);
  const operaciones = estado.llamadas.slice(antes).filter((l) => l.parametros?.p_accion === 'carrito');
  assert.equal(operaciones.length, 1);
  assert.equal(operaciones[0].parametros.p_datos.presentacion, 'V0000101');
  assert.equal(operaciones[0].parametros.p_datos.cantidad, 2);
  assert.equal(app.ventana.sessionStorage.getItem('mercadillo-carrito-pendiente'), null);
}

async function probarRegistro(app, cliente, estado) {
  const registro = { email: 'nuevo@example.test', password: 'prueba123', confirm: 'prueba123', name: 'Cliente', surname: 'Prueba' };
  app.ejecutar("authTab = 'register'");
  for (const code of ['user_already_exists', 'email_exists']) {
    cliente.auth.signUp = async () => ({ data: {}, error: { code } });
    await assert.rejects(app.ejecutar('accesoRemoto')(registro, null), /correo ya está registrado/);
  }
  cliente.auth.signUp = async () => ({ data: { user: { identities: [] }, session: null }, error: null });
  await assert.rejects(app.ejecutar('accesoRemoto')(registro, null), /correo ya está registrado/);
  cliente.auth.signUp = async () => ({ data: { user: { id: 'nuevo', identities: [{ provider: 'email' }] }, session: null }, error: null });
  await assert.rejects(app.ejecutar('accesoRemoto')(registro, null), /no se pudo iniciar la sesión automáticamente/);
  cliente.auth.signUp = async () => ({ data: { user: { id: 'nuevo', identities: [{ provider: 'email' }] }, session: { access_token: 'x' } }, error: null });
  await probarCarritoTrasAcceso(app, estado, registro);
  assert.equal(app.ventana.document.querySelector('#toast').textContent, 'Cuenta creada correctamente');
  app.ejecutar("authTab = 'login'");
}

async function probar() {
  const estado = { conectado: false, favoritos: [], pedidos: [], llamadas: [], errorCorreo: false };
  const cliente = crearCliente(estado);
  const app = cargarAplicacion({
    url: 'https://mercadillo.example/', supabase: { createClient: () => cliente },
    antesDeEjecutar: (ventana) => Object.defineProperty(ventana, 'crypto', { value: webcrypto }),
  });
  const documento = app.ventana.document;
  const navegar = (ruta) => { app.ventana.history.replaceState(null, '', app.ejecutar('urlPagina')(ruta)); app.ejecutar('cambiarRuta()'); };
  await app.ejecutar('conectarTienda()');
  app.ejecutar('irA = (ruta) => { history.replaceState(null, "", urlPagina(ruta)); }');

  await probarAcceso(app, cliente, estado);
  cliente.auth.signInWithPassword = async () => { estado.conectado = true; return { error: null }; };
  await probarRecuperacion(app, cliente);
  probarTarjeta(app);
  probarImagenes(app);

  assert.equal(app.ejecutar('products.length'), 1);
  assert.equal(app.ejecutar('products[0].price'), 17.25);
  assert.equal(app.ejecutar('products[0].stock'), false);
  for (const ruta of ['inicio', 'tienda', 'producto?id=1', 'carrito', 'checkout', 'login', 'recuperar', 'cuenta', 'direcciones', 'pedidos', 'favoritos', 'nosotros', 'ayuda', 'seguimiento', 'confirmacion']) {
    navegar(ruta);
    comprobarEstructura(documento, ruta);
  }

  navegar('producto?id=1');
  assert(documento.querySelector('[data-action="add-detail"]').disabled);
  assert.match(documento.querySelector('#unit-price').textContent, /17[,.]25/);
  await app.ejecutar('favoritoRemoto')({ dataset: { id: '1' } });
  assert.equal(app.ejecutar('favoritoPendiente'), 1);
  await app.ejecutar('accesoRemoto')({ email: CORREO_REGISTRADO, password: 'correcta' }, null);
  assert.equal(app.ejecutar('favorites[0]'), 1);
  await probarCarritoTrasAcceso(app, estado, { email: CORREO_REGISTRADO, password: 'correcta' });

  await probarCheckout(app, estado, navegar);
  app.ejecutar("addresses = [{ code: 'D1', province: 'Loja', city: 'Loja', address: 'Calle uno', reference: 'Puerta azul' }]");
  app.ejecutar("cart = [lineaDesdeVariante('V0000101', 1)]");
  navegar('checkout');
  app.ejecutar("cargarDireccionCompra('D1')");
  assert.equal(documento.querySelector('[name="reference"]').value, 'Puerta azul');
  assert.equal(documento.querySelector('[name="city"]').value, 'Loja');
  assert(app.ejecutar("estadoPagoVisible('SIMULADO')").includes('Sin cargo real'));
  navegar('producto?id=1');
  await app.ejecutar('cargarOpinionesRemotas()');
  assert(!documento.querySelector('#user-reviews').innerHTML.includes('<script>'));
  assert.equal(app.ventana.localStorage.getItem('mercadillo-accounts'), null);

  await probarRegistro(app, cliente, estado);
  app.ventana.close();
  console.log('Interfaz: usuario inexistente, recuperación en español, tarjeta simulada (validación, rechazo y aprobación sin enviar datos), sin PayPal, encabezado y pie en todas las vistas, imágenes WebP y flujos de cuenta correctos.');
}

probar().catch((error) => { console.error(error); process.exit(1); });
