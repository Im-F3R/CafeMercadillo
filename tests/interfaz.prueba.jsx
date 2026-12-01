import { ventana } from './entorno-dom.js';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../src/vistas/App.jsx';
import { estado, actualizarEstado } from '../src/modelos/estado.js';
import { obtenerRuta } from '../src/modelos/rutas.js';
import { establecerFabricaCliente } from '../src/modelos/supabase.js';
import { lineaDesdeVariante } from '../src/modelos/catalogo.js';
import { imagenProducto } from '../src/modelos/imagenes.js';
import { solicitarRecuperacion } from '../src/modelos/autenticacion.js';
import * as tarjeta from '../src/modelos/tarjeta.js';
import { conectarTienda } from '../src/controladores/sesion.js';
import { establecerNavegador } from '../src/controladores/navegacion.js';
import { accesoRemoto } from '../src/controladores/acceso.js';
import { favoritoRemoto, agregarRemoto } from '../src/controladores/carrito.js';

const PUBLICA = path.resolve('public');
const CORREO_REGISTRADO = 'cliente@example.test';
const documento = ventana.document;
const esperar = (ms = 30) => new Promise((resolver) => setTimeout(resolver, ms));
const navegaciones = [];

function crearTablas() {
  return {
    producto: [{ prd_codigo__: 'P0000001', cat_codigo__: 'CAF', prd_nombre__: 'Café <img src=x onerror=alert(1)>', prd_descripcion__: 'Descripción: Café de prueba.\nOrigen: Origen de referencia: Alamor, provincia de Loja, Ecuador.\nCaracterísticas: Tostado medio, perfil equilibrado.', prd_imagen_url__: 'https://example.com/cafe.jpg', prd_iva_porcentaje__: 0 }],
    categoria: [{ cat_codigo__: 'CAF', cat_nombre__: 'Café' }],
    presentacion: [{ pre_codigo__: 'V0000101', prd_codigo__: 'P0000001', unm_codigo__: 'G', pre_cantidad__: 250, pre_molienda__: 'MOLIDO_MEDIA', pre_precio__: 17.25, pre_stock__: null }],
    metodo_pago: [{ met_codigo__: 'PAYPAL', met_nombre__: 'PayPal' }, { met_codigo__: 'TARJDEMO', met_nombre__: 'Tarjeta de prueba' }],
  };
}

function operar(simulado, { p_accion: accion, p_datos: datos }) {
  assert(simulado.conectado, 'operación sin sesión');
  if (accion === 'favorito') simulado.favoritos = datos.guardar ? ['P0000001'] : [];
  if (accion === 'pedido') {
    simulado.pedidos = [{ codigo: 'PED1', fecha: '2026-12-01', estado: 'Recibido', total: 20.75, resumen: { metodo: 'TARJDEMO', items: [] }, pagos: [{ estado: 'SIMULADO' }] }];
    return { data: { pedido: 'PED1' } };
  }
  return { data: { ok: true } };
}

function crearCliente(simulado) {
  const tablas = crearTablas();
  const consulta = (nombre) => ({ order: async () => ({ data: tablas[nombre] }), then: (resolver) => resolver({ data: tablas[nombre] }) });
  return {
    from: (nombre) => ({ select: () => consulta(nombre) }),
    rpc: async (nombre, parametros) => {
      simulado.llamadas.push({ nombre, parametros });
      if (nombre === 'tienda_correo_registrado') return simulado.errorCorreo ? { error: { code: 'PGRST202' } } : { data: parametros.p_correo === CORREO_REGISTRADO };
      if (nombre === 'tienda_opiniones') return { data: [{ calificacion: 4, comentario: '<script>alert(1)</script>', fecha: '2026-11-02' }] };
      if (nombre === 'tienda_operacion') return operar(simulado, parametros);
      return { data: { perfil: { codigo: 'U1', nombre: 'Cliente', apellido: 'Prueba', correo: CORREO_REGISTRADO, telefono: '0999999999' }, favoritos: simulado.favoritos, direcciones: [], carrito: [], pedidos: simulado.pedidos } };
    },
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: () => {},
      signInWithPassword: async () => { simulado.conectado = true; return { error: null }; },
      resetPasswordForEmail: async () => ({ error: null }),
    },
  };
}

let raiz = null;

function desmontar() {
  if (raiz) act(() => raiz.unmount());
  raiz = null;
}

async function mostrar(ruta) {
  if (raiz) act(() => raiz.unmount());
  ventana.history.replaceState(null, '', '/' + ruta.replace(/^inicio/, 'index').replace(/^([a-z]+)/, '$1.html'));
  const contenedor = documento.getElementById('root');
  raiz = createRoot(contenedor);
  await act(async () => { raiz.render(<App ruta={obtenerRuta()} anio={2026} />); await esperar(); });
}

function escribir(selector, valor) {
  const control = documento.querySelector(selector);
  const prototipo = control.tagName === 'SELECT' ? ventana.HTMLSelectElement.prototype : ventana.HTMLInputElement.prototype;
  act(() => {
    Object.getOwnPropertyDescriptor(prototipo, 'value').set.call(control, valor);
    control.dispatchEvent(new ventana.Event(control.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}

async function enviar(selector) {
  await act(async () => {
    documento.querySelector(selector).dispatchEvent(new ventana.Event('submit', { bubbles: true, cancelable: true }));
    await esperar(60);
  });
}

async function pulsar(selector) {
  await act(async () => { documento.querySelector(selector).click(); await esperar(60); });
}

async function probarAcceso(cliente, simulado) {
  const acceder = (correo) => accesoRemoto({ email: correo, password: 'prueba123' });
  cliente.auth.signInWithPassword = async () => ({ error: { code: 'invalid_credentials' } });
  await assert.rejects(acceder('nadie@example.test'), /^Error: El usuario no existe/);
  await assert.rejects(acceder(CORREO_REGISTRADO), /^Error: La contraseña es incorrecta/);
  simulado.errorCorreo = true;
  await assert.rejects(acceder(CORREO_REGISTRADO), /^Error: El correo o la contraseña son incorrectos/);
  simulado.errorCorreo = false;
  for (const [code, texto] of [['email_not_confirmed', 'Esta cuenta tiene pendiente'], ['over_request_rate_limit', 'Has realizado demasiados'], ['unexpected_failure', 'No se pudo conectar']]) {
    cliente.auth.signInWithPassword = async () => ({ error: { code, message: 'English message' } });
    await assert.rejects(acceder(CORREO_REGISTRADO), (error) => error.message.startsWith(texto));
  }
}

async function probarAccesoEnPantalla(cliente) {
  cliente.auth.signInWithPassword = async () => ({ error: { code: 'invalid_credentials' } });
  await mostrar('login');
  escribir('[name="email"]', 'nadie@example.test');
  escribir('[name="password"]', 'prueba123');
  await enviar('form');
  assert.match(documento.querySelector('#toast').textContent, /^El usuario no existe/);
  escribir('[name="email"]', '');
  await pulsar('.recovery-button');
  assert.match(documento.querySelector('#campo-email-error').textContent, /Escribe tu correo/);
  assert.equal(documento.querySelector('#campo-email').getAttribute('aria-invalid'), 'true');
}

async function probarRecuperacion(cliente) {
  await assert.rejects(solicitarRecuperacion('nadie@example.test'), /El usuario no existe/);
  await solicitarRecuperacion(CORREO_REGISTRADO);
  for (const error of [{ code: 'over_email_send_rate_limit' }, { status: 429, message: 'For security purposes, you can only request this after 60 seconds.' }, { message: 'Some english failure' }]) {
    cliente.auth.resetPasswordForEmail = async () => ({ error });
    await assert.rejects(solicitarRecuperacion(CORREO_REGISTRADO), (e) => !/purposes|english/i.test(e.message) && /espera|No se pudo/.test(e.message));
  }
}

function probarTarjeta() {
  assert.equal(tarjeta.errorNumeroTarjeta('4242 4242 4242 4242'), '');
  assert.equal(tarjeta.errorNumeroTarjeta('378282246310005'), '');
  assert.match(tarjeta.errorNumeroTarjeta('4242 4242 4242 4241'), /no es válido/);
  assert.match(tarjeta.errorNumeroTarjeta('4242'), /16/);
  assert.match(tarjeta.errorNumeroTarjeta('9999 9999 9999 9999'), /marca/);
  assert.equal(tarjeta.formatearNumeroTarjeta('4242424242424242'), '4242 4242 4242 4242');
  assert.equal(tarjeta.formatearNumeroTarjeta('378282246310005'), '3782 822463 10005');
  assert.equal(tarjeta.formatearVencimiento('0829'), '08/29');
  assert.equal(tarjeta.errorVencimiento('08/29', new Date(2026, 11, 1)), '');
  assert.match(tarjeta.errorVencimiento('11/26', new Date(2026, 11, 1)), /vencida/);
  assert.match(tarjeta.errorVencimiento('13/30', new Date(2026, 11, 1)), /mes/);
  assert.equal(tarjeta.errorCvv('1234', '378282246310005'), '');
  assert.match(tarjeta.errorCvv('123', '378282246310005'), /4 dígitos/);
  assert.equal(tarjeta.resultadoSimulacionTarjeta('4242 4242 4242 4242').estado, 'APROBADO');
  assert.equal(tarjeta.resultadoSimulacionTarjeta('4000 0000 0000 0002').estado, 'RECHAZADO');
}

function probarImagenes() {
  for (const id of [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12]) {
    const rutas = new Set();
    for (const presentacion of ['Molido', 'En grano']) {
      for (const peso of ['250 g', '450 g', '900 g']) {
        const ruta = imagenProducto({ id }, presentacion, peso);
        assert(fs.existsSync(path.join(PUBLICA, ruta)) && ruta.endsWith('.webp'), ruta);
        rutas.add(ruta);
      }
    }
    assert.equal(rutas.size, 6);
  }
  for (let id = 13; id <= 42; id++) assert(fs.existsSync(path.join(PUBLICA, imagenProducto({ id }))), 'imagen ' + id);
  assert.equal(imagenProducto({ id: 99, image: 'original.jpg' }), 'original.jpg');
}

function comprobarEstructura(ruta) {
  assert.equal(documento.querySelectorAll('#app h1').length, 1, ruta);
  assert.equal(documento.querySelectorAll('[onerror]').length, 0, ruta);
  assert(documento.querySelector('#main-navigation'), 'encabezado completo en ' + ruta);
  assert(documento.querySelector('#footer .footer-grid'), 'pie completo en ' + ruta);
}

function rellenarCheckout(numeroTarjeta) {
  documento.querySelector('[name="phone"]').value = '0999999999';
  escribir('#campo-province', 'Loja');
  escribir('#campo-city', 'Loja');
  escribir('[name="address"]', 'Calle de prueba');
  escribir('[name="cardName"]', 'cliente prueba');
  escribir('[name="cardNumber"]', numeroTarjeta);
  escribir('[name="cardExpiry"]', '0829');
  escribir('[name="cardCvv"]', '123');
  documento.querySelector('[name="terms"]').checked = true;
}

async function probarCheckout(simulado) {
  actualizarEstado({ cart: [lineaDesdeVariante('V0000101', 1)] });
  await mostrar('checkout');
  assert.equal(documento.querySelector('[value="PAYPAL"]'), null, 'PayPal no se ofrece');
  assert(!documento.querySelector('#app').textContent.includes('PayPal'));
  assert.equal(documento.querySelector('[name="payment"]:checked').value, 'TARJDEMO');
  for (const campo of ['cardName', 'cardNumber', 'cardExpiry', 'cardCvv']) assert(documento.querySelector(`[name="${campo}"]`), campo);
  const antes = simulado.llamadas.length;
  const pedidos = () => simulado.llamadas.slice(antes).filter((l) => l.parametros?.p_accion === 'pedido');

  rellenarCheckout('4242 4242 4242 4241');
  assert.equal(documento.querySelector('[name="cardName"]').value, 'CLIENTE PRUEBA');
  assert.equal(documento.querySelector('[name="cardExpiry"]').value, '08/29');
  assert.equal(documento.querySelector('.card-preview-number').textContent, '•••• •••• •••• 4241');
  await enviar('#checkout-form');
  assert.equal(documento.querySelector('[name="cardNumber"]').getAttribute('aria-invalid'), 'true');
  assert.match(documento.querySelector('#campo-cardNumber-error').textContent, /no es válido/);
  assert.equal(pedidos().length, 0);

  escribir('[name="cardNumber"]', '4000000000000002');
  await enviar('#checkout-form');
  assert.match(documento.querySelector('#payment-status').textContent, /rechazado.*fondos insuficientes/);
  assert.equal(pedidos().length, 0);

  escribir('[name="cardNumber"]', '4242424242424242');
  await enviar('#checkout-form');
  assert.equal(pedidos().length, 1);
  assert.equal(pedidos()[0].parametros.p_datos.simulacion, 'APROBADO');
  assert(!JSON.stringify(pedidos()[0].parametros).includes('4242'), 'el número de tarjeta no se envía');
  assert.equal(navegaciones.at(-1), 'confirmacion.html?id=PED1');

  ventana.history.replaceState(null, '', '/confirmacion.html?id=PED1');
  if (raiz) act(() => raiz.unmount());
  raiz = createRoot(documento.getElementById('root'));
  await act(async () => { raiz.render(<App ruta={obtenerRuta()} anio={2026} />); await esperar(); });
  comprobarEstructura('confirmacion');
  assert.match(documento.querySelector('.payment-receipt').textContent, /Visa terminada en 4242/);
}

async function probarCarritoTrasAcceso(simulado, datos) {
  desmontar();
  actualizarEstado({ profile: null });
  await agregarRemoto(1, 2, 'Molido', '250 g');
  assert.equal(navegaciones.at(-1), 'login.html');
  const antes = simulado.llamadas.length;
  await accesoRemoto(datos);
  const operaciones = simulado.llamadas.slice(antes).filter((l) => l.parametros?.p_accion === 'carrito');
  assert.equal(operaciones.length, 1);
  assert.equal(operaciones[0].parametros.p_datos.presentacion, 'V0000101');
  assert.equal(operaciones[0].parametros.p_datos.cantidad, 2);
  assert.equal(ventana.sessionStorage.getItem('mercadillo-carrito-pendiente'), null);
}

async function probarRegistro(cliente, simulado) {
  const registro = { email: 'nuevo@example.test', password: 'prueba123', confirm: 'prueba123', name: 'Cliente', surname: 'Prueba' };
  actualizarEstado({ authTab: 'register' });
  await assert.rejects(accesoRemoto({ ...registro, confirm: 'otra' }), (e) => e.campo === 'confirm');
  for (const code of ['user_already_exists', 'email_exists']) {
    cliente.auth.signUp = async () => ({ data: {}, error: { code } });
    await assert.rejects(accesoRemoto(registro), /correo ya está registrado/);
  }
  cliente.auth.signUp = async () => ({ data: { user: { identities: [] }, session: null }, error: null });
  await assert.rejects(accesoRemoto(registro), /correo ya está registrado/);
  cliente.auth.signUp = async () => ({ data: { user: { id: 'nuevo', identities: [{ provider: 'email' }] }, session: null }, error: null });
  await assert.rejects(accesoRemoto(registro), /no se pudo iniciar la sesión automáticamente/);
  cliente.auth.signUp = async () => ({ data: { user: { id: 'nuevo', identities: [{ provider: 'email' }] }, session: { access_token: 'x' } }, error: null });
  await probarCarritoTrasAcceso(simulado, registro);
  assert.equal(estado.mensaje.texto, 'Cuenta creada correctamente');
  actualizarEstado({ authTab: 'login' });
}

async function probarProducto() {
  await mostrar('producto?id=1');
  assert(documento.querySelector('[data-action="add-detail"]').disabled, 'stock por confirmar');
  assert.match(documento.querySelector('#unit-price').textContent, /17[,.]25/);
  assert.equal(documento.querySelector('.stock').textContent, 'Disponibilidad por confirmar');
  escribir('#product-qty', '3');
  await act(async () => { await esperar(); });
  assert.equal(documento.querySelector('#quantity-description').textContent, 'Total por 3 unidades');
  assert(!documento.querySelector('#user-reviews').innerHTML.includes('<script>'));
  assert(documento.querySelector('#user-reviews').textContent.includes('<script>alert(1)</script>'));
}

export async function probar() {
  const simulado = { conectado: false, favoritos: [], pedidos: [], llamadas: [], errorCorreo: false };
  const cliente = crearCliente(simulado);
  establecerFabricaCliente(() => cliente);
  establecerNavegador((url) => navegaciones.push(url));
  await conectarTienda();

  await probarAcceso(cliente, simulado);
  await probarAccesoEnPantalla(cliente);
  cliente.auth.signInWithPassword = async () => { simulado.conectado = true; return { error: null }; };
  await probarRecuperacion(cliente);
  probarTarjeta();
  probarImagenes();

  assert.equal(estado.products.length, 1);
  assert.equal(estado.products[0].price, 17.25);
  assert.equal(estado.products[0].stock, false);
  for (const ruta of ['inicio', 'tienda', 'producto?id=1', 'carrito', 'checkout', 'login', 'recuperar', 'cuenta', 'direcciones', 'pedidos', 'favoritos', 'nosotros', 'ayuda', 'seguimiento', 'confirmacion']) {
    await mostrar(ruta);
    comprobarEstructura(ruta);
  }
  await probarProducto();
  desmontar();

  await favoritoRemoto(1);
  assert.equal(estado.favoritoPendiente, 1);
  await accesoRemoto({ email: CORREO_REGISTRADO, password: 'correcta' });
  assert.equal(estado.favorites[0], 1);
  await probarCarritoTrasAcceso(simulado, { email: CORREO_REGISTRADO, password: 'correcta' });

  await probarCheckout(simulado);
  desmontar();
  assert.equal(ventana.localStorage.getItem('mercadillo-accounts'), null);
  await probarRegistro(cliente, simulado);
  console.log('Interfaz React: usuario inexistente, recuperación en español, tarjeta simulada (validación, rechazo y aprobación sin enviar datos), sin PayPal, encabezado y pie en todas las vistas, imágenes WebP y flujos de cuenta correctos.');
  setTimeout(() => process.exit(0), 10);
}
