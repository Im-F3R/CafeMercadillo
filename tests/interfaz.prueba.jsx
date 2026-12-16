import { ventana } from './entorno-dom.js';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../src/vistas/App.jsx';
import { estado, actualizarEstado, reiniciarDatosCuenta } from '../src/modelos/estado.js';
import { cargarCuentaRemota } from '../src/modelos/cuenta.js';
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
    producto: [{ prd_codigo: 'P0000001', cat_codigo: 'CAF', prd_nombre: 'Café <img src=x onerror=alert(1)>', prd_descripcion: 'Descripción: Café de prueba.\nOrigen: Origen de referencia: Alamor, provincia de Loja, Ecuador.\nCaracterísticas: Tostado medio, perfil equilibrado.', prd_imagen_url: 'https://example.com/cafe.jpg', prd_iva_porcentaje: 0, prd_estado: 'A' }, { prd_codigo: 'P0000099', cat_codigo: 'CAF', prd_nombre: 'Producto retirado', prd_descripcion: '', prd_imagen_url: '', prd_iva_porcentaje: 0, prd_estado: 'I' }],
    categoria: [{ cat_codigo: 'CAF', cat_nombre: 'Café' }],
    presentacion: [{ pre_codigo: 'V0000101', prd_codigo: 'P0000001', unm_codigo: 'G', pre_cantidad: 250, pre_molienda: 'MOLIDO_MEDIA', pre_precio: 17.25, pre_stock: null, pre_estado: 'A' }, { pre_codigo: 'V0000102', prd_codigo: 'P0000001', unm_codigo: 'G', pre_cantidad: 250, pre_molienda: 'EN_GRANO', pre_precio: 18, pre_stock: 5, pre_estado: 'I' }],
    metodo_pago: [{ met_codigo: 'PAYPAL', met_nombre: 'PayPal' }, { met_codigo: 'TARJDEMO', met_nombre: 'Tarjeta de prueba' }],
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

const INCIDENCIA = {
  numero: 'INC-000001', asunto: 'Pedido sin llegar', categoria: 'Envíos', estado: 'Abierta', nombre: 'Cliente Prueba',
  correo: CORREO_REGISTRADO, creada: '2026-12-01T10:00:00Z', actualizada: '2026-12-01T12:00:00Z', sin_leer: true,
};
const MENSAJES = [
  { autor: 'Cliente', texto: 'Mi pedido no llegó.', creado: '2026-12-01T10:00:00Z' },
  { autor: 'Soporte', texto: 'Llega mañana <b>sin falta</b>.', creado: '2026-12-01T12:00:00Z' },
];

function responderSoporte(simulado, nombre, parametros) {
  simulado.soporte.push({ nombre, parametros });
  const detalle = (extra = {}) => ({ ...INCIDENCIA, sin_leer: false, mensajes: MENSAJES, vista: simulado.roles.includes('SOPORTE') ? 'soporte' : 'cliente', ...extra });
  const respuestas = {
    soporte_resumen: () => ({ roles: simulado.roles, sin_leer_cliente: 1, sin_leer_soporte: simulado.roles.includes('SOPORTE') ? 2 : 0 }),
    soporte_crear_incidencia: () => ({ numero: 'INC-000001' }),
    soporte_mis_incidencias: () => [INCIDENCIA],
    soporte_incidencia: () => detalle(),
    soporte_responder_cliente: () => detalle({ mensajes: [...MENSAJES, { autor: 'Cliente', texto: parametros.p_datos.texto, creado: '2026-12-01T13:00:00Z' }] }),
    soporte_bandeja: () => ({ incidencias: [INCIDENCIA], resumen: { Abierta: 1, 'En atención': 0, 'Esperando al usuario': 0, Resuelta: 0, 'Sin leer': 1 } }),
    soporte_atender: () => detalle({ estado: parametros.p_datos.estado }),
    soporte_equipo: () => ({ miembros: [{ codigo: 'U3', nombre: 'Técnica', correo: 'tecnica@example.test', roles: ['SOPORTE'] }], auditoria: [] }),
    soporte_cambiar_rol: () => ({ miembros: [], auditoria: [{ usuario: parametros.p_correo, rol: parametros.p_rol, concedido: parametros.p_conceder, creada: '2026-12-01T14:00:00Z' }] }),
  };
  return respuestas[nombre]();
}

function crearCliente(simulado) {
  const tablas = crearTablas();
  const consulta = (nombre) => ({ order: async () => ({ data: tablas[nombre] }), then: (resolver) => resolver({ data: tablas[nombre] }) });
  return {
    from: (nombre) => ({ select: () => consulta(nombre) }),
    rpc: async (nombre, parametros) => {
      simulado.llamadas.push({ nombre, parametros });
      if (nombre === 'bodega_catalogo') return { data: { categorias: { CAF: 'Café' }, productos: [
        { codigo: 'P1', nombre: 'Café', categoria: 'CAF', version: '3', variantes: [{ codigo: 'V1', nombre: '250 g', stock: 8, precio: 5, version: '7' }] },
      ] } };
      if (nombre === 'bodega_guardar_producto') return { data: 'P1' };
      if (nombre === 'repartidor_panel') return { data: { estados: ['En camino','Entregado'], entregas: simulado.entregas || [] } };
      if (nombre === 'repartidor_cambiar_estado') {
        simulado.entregas[0].estado = parametros.p_datos.estado;
        return { data: { cambio: true } };
      }
      if (nombre === 'tienda_correo_registrado') return simulado.errorCorreo ? { error: { code: 'PGRST202' } } : { data: parametros.p_correo === CORREO_REGISTRADO };
      if (nombre === 'tienda_opiniones') return { data: [{ calificacion: 4, comentario: '<script>alert(1)</script>', fecha: '2026-11-02' }] };
      if (nombre === 'tienda_operacion') return operar(simulado, parametros);
      if (nombre.startsWith('soporte_')) return { data: responderSoporte(simulado, nombre, parametros) };
      return { data: { perfil: { codigo: 'U1', nombre: 'Cliente', apellido: 'Prueba', correo: CORREO_REGISTRADO, telefono: '0999999999' }, favoritos: simulado.favoritos, direcciones: simulado.direcciones || [], tarjetas: simulado.tarjetas || [], carrito: [], pedidos: simulado.pedidos } };
    },
    functions: { invoke: async (nombre) => { simulado.invocaciones.push(nombre); return { error: null }; } },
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

const llamadasSoporte = (simulado, nombre) => simulado.soporte.filter((l) => l.nombre === nombre);

function rellenar(selector, valor) {
  const control = documento.querySelector(selector);
  const prototipo = { SELECT: ventana.HTMLSelectElement, TEXTAREA: ventana.HTMLTextAreaElement }[control.tagName] || ventana.HTMLInputElement;
  act(() => {
    Object.getOwnPropertyDescriptor(prototipo.prototype, 'value').set.call(control, valor);
    control.dispatchEvent(new ventana.Event(control.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}

async function probarSoporteCliente(simulado) {
  actualizarEstado({ profile: null });
  await mostrar('ayuda');
  assert.equal(documento.querySelector('#contacto form'), null, 'sin sesión no hay formulario');
  await pulsar('#contacto .btn');
  assert.equal(navegaciones.at(-1), 'login.html');
  assert.equal(ventana.sessionStorage.getItem('mercadillo-retorno'), 'ayuda');
  desmontar();
  await accesoRemoto({ email: CORREO_REGISTRADO, password: 'correcta' });
  assert.deepEqual(estado.soporte, { roles: ['CLIENTE'], sinLeerCliente: 1, sinLeerSoporte: 0 });
  await mostrar('ayuda');
  await enviar('#contacto form');
  for (const campo of ['asunto', 'categoria', 'descripcion']) {
    assert.equal(documento.querySelector(`#campo-${campo}`).getAttribute('aria-invalid'), 'true', campo);
  }
  assert.equal(llamadasSoporte(simulado, 'soporte_crear_incidencia').length, 0);
  rellenar('#campo-asunto', 'Pedido sin llegar');
  rellenar('#campo-categoria', 'Envíos');
  rellenar('#campo-descripcion', 'Mi pedido PED1 no ha llegado.');
  await enviar('#contacto form');
  const [creacion] = llamadasSoporte(simulado, 'soporte_crear_incidencia');
  assert.equal(creacion.parametros.p_datos.categoria, 'Envíos');
  assert.match(creacion.parametros.p_datos.solicitud, /^[0-9a-f-]{36}$/);
  assert.deepEqual(simulado.invocaciones, ['soporte-notificaciones'], 'avisa a soporte por correo');
  assert.match(documento.querySelector('#contacto').textContent, /Recibimos tu consulta INC-000001/);
  assert.equal(documento.querySelector('#contacto a').getAttribute('href'), 'incidencias.html?n=INC-000001');
  assert.equal(documento.querySelector('[aria-label^="Mi cuenta, 1"]').getAttribute('href'), 'incidencias.html');

  await mostrar('incidencias');
  assert.match(documento.querySelector('.incident-card').textContent, /Nueva respuesta de soporte/);
  assert.equal(documento.querySelector('.account-menu').textContent.includes('Panel de soporte'), false);
  await mostrar('incidencias?n=INC-000001');
  assert.deepEqual([...documento.querySelectorAll('.message strong')].map((e) => e.textContent), ['Tú', 'Equipo de soporte']);
  assert(documento.querySelector('.message-soporte p').textContent.includes('<b>'), 'texto sin interpretar como HTML');
  rellenar('#campo-texto', 'Gracias, lo espero.');
  await enviar('.reply-form');
  assert.equal(llamadasSoporte(simulado, 'soporte_responder_cliente')[0].parametros.p_datos.texto, 'Gracias, lo espero.');
  assert.equal(documento.querySelectorAll('.message').length, 3);
  await mostrar('soporte');
  assert.match(documento.querySelector('#app').textContent, /solo para el equipo de soporte/);
  await mostrar('equipo');
  assert.match(documento.querySelector('#app').textContent, /solo para administradores/);
}

async function probarSoporteTecnico(simulado) {
  simulado.roles = ['SOPORTE', 'ADMIN'];
  desmontar();
  await accesoRemoto({ email: CORREO_REGISTRADO, password: 'correcta' });
  await mostrar('soporte');
  assert.match(documento.querySelector('.inbox').textContent, /INC-000001/);
  assert.match(documento.querySelector('.inbox .chips').textContent, /Sin leer \(1\)/);
  await pulsar('.inbox-item');
  assert.equal(ventana.location.search, '?n=INC-000001');
  assert.match(documento.querySelector('.incident-head').textContent, /cliente@example.test/);
  assert.equal(documento.querySelector('#campo-estado').value, 'Esperando al usuario');
  rellenar('#campo-estado', 'Abierta');
  await enviar('.reply-form');
  assert.match(documento.querySelector('#campo-texto-error').textContent, /Escribe una respuesta o cambia el estado/);
  assert.equal(llamadasSoporte(simulado, 'soporte_atender').length, 0);
  const avisosPrevios = simulado.invocaciones.length;
  rellenar('#campo-estado', 'Esperando al usuario');
  rellenar('#campo-texto', 'Ya lo revisamos.');
  await enviar('.reply-form');
  const [atencion] = llamadasSoporte(simulado, 'soporte_atender');
  assert.deepEqual({ ...atencion.parametros.p_datos, solicitud: 'x' }, { solicitud: 'x', numero: 'INC-000001', texto: 'Ya lo revisamos.', estado: 'Esperando al usuario' });
  assert.equal(simulado.invocaciones.length, avisosPrevios + 1, 'avisa al cliente por correo');
  assert.match(documento.querySelector('.account-menu, #app').textContent, /Panel de soporte/);

  await mostrar('equipo');
  assert.match(documento.querySelector('.team-table').textContent, /tecnica@example.test/);
  rellenar('#campo-correo', 'nuevo@example.test');
  rellenar('#campo-rol', 'SOPORTE');
  await pulsar('button[value="asignar"]');
  const [cambio] = llamadasSoporte(simulado, 'soporte_cambiar_rol');
  assert.deepEqual(cambio.parametros, { p_correo: 'nuevo@example.test', p_rol: 'SOPORTE', p_conceder: true });
  assert.match(documento.querySelector('.audit-list').textContent, /asignado a nuevo@example.test/);
  desmontar();
  simulado.roles = ['CLIENTE'];
}

function crearApiSimulada() {
  const peticiones = [];
  const producto = {
    codigo: 'P0000001', nombre: 'Café Premium Loja', categoria: 'CAF', categoria_nombre: 'Café', descripcion: 'Café', imagen: '', iva: 15, estado: 'A',
    presentaciones: [
      { codigo: 'V0000101', nombre: 'Bolsa', unidad: 'G', cantidad: 250, molienda: 'MOLIDO_MEDIA', precio: 17.25, stock: 3, estado: 'A' },
      { codigo: 'V0000104', nombre: 'Bolsa', unidad: 'G', cantidad: 250, molienda: 'EN_GRANO', precio: 18, stock: 40, estado: 'A' },
    ],
  };
  const respuestas = { siguientePost: null };
  const responder = (estado, cuerpo) => ({ ok: estado < 400, status: estado, json: async () => cuerpo });
  const fetchSimulado = async (ruta, opciones) => {
    const cuerpo = opciones.body ? JSON.parse(opciones.body) : undefined;
    peticiones.push({ metodo: opciones.method, ruta, cuerpo, autorizacion: opciones.headers.Authorization });
    if (opciones.method === 'GET') return responder(200, { productos: [producto], categorias: [{ codigo: 'CAF', nombre: 'Café' }, { codigo: 'DUL', nombre: 'Dulces' }], unidades: [{ codigo: 'G', nombre: 'Gramo' }, { codigo: 'UND', nombre: 'Unidad' }], moliendas: ['MOLIDO_MEDIA', 'MOLIDO_FINA', 'MOLIDO_GRUESA', 'EN_GRANO', 'NO_APLICA'] });
    if (opciones.method === 'POST') return respuestas.siguientePost || responder(201, { ...cuerpo, codigo: 'P0000043', categoria_nombre: 'Dulces', estado: 'A', presentaciones: cuerpo.presentaciones.map((v, i) => ({ ...v, codigo: `V00043${String(i + 1).padStart(2, '0')}`, nombre: v.nombre || 'Unidad', estado: 'A' })) });
    if (ruta.includes('/presentaciones/')) return responder(200, { codigo: 'V0000101', producto: 'P0000001', stock: cuerpo.stock, precio: cuerpo.precio });
    if (opciones.method === 'DELETE') return responder(200, { codigo: 'P0000001', modo: 'desactivado' });
    return responder(200, { ...producto, estado: 'A' });
  };
  return { peticiones, respuestas, responder, fetchSimulado };
}

async function probarInventario(cliente, simulado) {
  const api = crearApiSimulada();
  ventana.fetch = api.fetchSimulado;
  const sesionOriginal = cliente.auth.getSession;
  cliente.auth.getSession = async () => ({ data: { session: { access_token: 'token-admin' } } });
  desmontar();
  await accesoRemoto({ email: CORREO_REGISTRADO, password: 'correcta' });
  await mostrar('inventario');
  assert.match(documento.querySelector('#app').textContent, /solo para administradores/, 'un cliente no entra');

  simulado.roles = ['ADMIN'];
  desmontar();
  await accesoRemoto({ email: CORREO_REGISTRADO, password: 'correcta' });
  await mostrar('inventario');
  assert.equal(api.peticiones[0].autorizacion, 'Bearer token-admin');
  assert.match(documento.querySelector('.account-menu').textContent, /Productos e inventario/);
  assert.match(documento.querySelector('.admin-summary').textContent, /1a la venta/);
  assert.match(documento.querySelector('.admin-summary').textContent, /1presentaciones con stock bajo/);
  assert.equal(documento.querySelectorAll('tr.low-stock').length, 1);

  const fila = 'Bolsa · 250 g · Molido medio · filtrado';
  const valor = (etiqueta) => documento.querySelector(`[aria-label="${etiqueta} de ${fila}"]`).value;
  assert.deepEqual([valor('Precio sin IVA'), valor('Precio con IVA')], ['17.25', '19.84'], 'con IVA = 17,25 × 1,15');
  rellenar(`[aria-label="Precio con IVA de ${fila}"]`, '23');
  assert.equal(valor('Precio sin IVA'), '20.00', 'editar el precio con IVA recalcula el precio sin IVA');
  rellenar(`[aria-label="Precio sin IVA de ${fila}"]`, '17.25');
  assert.equal(valor('Precio con IVA'), '19.84', 'y al revés');
  rellenar(`[aria-label="Precio sin IVA de ${fila}"]`, '8.5');
  assert.equal(valor('Precio con IVA'), '9.78', '8,50 × 1,15 = 9,775 se redondea a 9,78');
  rellenar(`[aria-label="Precio sin IVA de ${fila}"]`, '17.25');
  assert.match(documento.querySelector('.admin-table thead').textContent, /Precio con IVA 15 %/);
  rellenar('[aria-label="Stock de Bolsa · 250 g · Molido medio · filtrado"]', '50');
  await pulsar('[aria-label="Guardar Bolsa · 250 g · Molido medio · filtrado"]');
  const cambio = api.peticiones.find((p) => p.metodo === 'PATCH');
  assert.deepEqual([cambio.ruta, cambio.cuerpo], ['/api/admin/presentaciones/V0000101', { stock: 50, precio: 17.25 }]);
  assert.equal(documento.querySelectorAll('tr.low-stock').length, 0, 'el stock nuevo ya no es bajo');

  await pulsar('.stack > .btn');
  await enviar('.admin-form');
  for (const campo of ['nombre', 'categoria', 'descripcion', 'p1_precio', 'p1_stock']) {
    assert.equal(documento.querySelector(`#campo-${campo}`).getAttribute('aria-invalid'), 'true', campo);
  }
  assert.equal(api.peticiones.filter((p) => p.metodo === 'POST').length, 0);
  rellenar('#campo-nombre', 'Cocadas de Catamayo');
  rellenar('#campo-categoria', 'DUL');
  rellenar('#campo-descripcion', 'Cocadas artesanales de Catamayo.');
  rellenar('#campo-p1_unidad', 'UND');
  rellenar('#campo-p1_cantidad', '6');
  rellenar('#campo-p1_precio', '4.5');
  assert.equal(documento.querySelector('#campo-p1_precio_iva').value, '5.18', 'alta: el precio con IVA se calcula al escribir');
  rellenar('#campo-p1_precio_iva', '5.75');
  assert.equal(documento.querySelector('#campo-p1_precio').value, '5.00');
  rellenar('#campo-p1_precio', '4.5');
  rellenar('#campo-p1_stock', '20');
  assert.equal(documento.querySelector('#campo-p1_molienda'), null, 'sin molienda para unidades');
  api.respuestas.siguientePost = api.responder(409, { error: 'Ya existe un producto activo con ese nombre', detalles: { nombre: 'Usa otro nombre.' } });
  await enviar('.admin-form');
  assert.equal(documento.querySelector('#campo-nombre-error').textContent, 'Usa otro nombre.');
  api.respuestas.siguientePost = null;
  rellenar('#campo-nombre', 'Cocadas de Catamayo artesanales');
  await enviar('.admin-form');
  const alta = api.peticiones.filter((p) => p.metodo === 'POST').at(-1).cuerpo;
  assert.deepEqual(alta.presentaciones, [{ unidad: 'UND', cantidad: 6, molienda: 'NO_APLICA', precio: 4.5, stock: 20 }]);
  assert.equal(documento.querySelector('.admin-form'), null, 'el formulario se cierra');
  assert.equal(documento.querySelectorAll('.admin-product').length, 2);

  await pulsar('.admin-product .btn.secondary');
  await pulsar('.btn.danger');
  assert(api.peticiones.some((p) => p.metodo === 'DELETE' && p.ruta === '/api/admin/productos/P0000001'));
  assert.equal(documento.querySelectorAll('.admin-product').length, 1, 'desactivado: sale de la vista de activos');
  rellenar('.admin-filters label:nth-child(2) select', '');
  assert.match(documento.querySelector('.admin-product.is-inactive').textContent, /Desactivado/);
  await pulsar('.admin-product.is-inactive .btn.secondary');
  assert.deepEqual(api.peticiones.at(-1).cuerpo, { activo: true });
  assert.equal(documento.querySelectorAll('.admin-product.is-inactive').length, 0);

  desmontar();
  cliente.auth.getSession = sesionOriginal;
  simulado.roles = ['CLIENTE'];
}

async function probarIva() {
  desmontar();
  const original = estado.products;
  actualizarEstado({ products: original.map((p) => ({ ...p, iva: 15 })), cart: [lineaDesdeVariante('V0000101', 1)] });
  await mostrar('carrito');
  const filas = [...documento.querySelectorAll('.summary .sumrow')].map((f) => f.textContent.replace(/\s+/g, ' ').trim());
  assert.deepEqual(filas, ['Subtotal sin IVA$17,25', 'IVA (15 %)$2,59', 'Envío$3,50', 'Total a pagar$23,34']);
  await mostrar('producto?id=1');
  assert.match(documento.querySelector('#price-description').textContent, /más IVA \(15 %\)/);
  desmontar();
  actualizarEstado({ products: original, cart: [] });
}

export async function probar() {
  const simulado = { conectado: false, favoritos: [], pedidos: [], llamadas: [], errorCorreo: false, soporte: [], invocaciones: [], roles: ['CLIENTE'] };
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
  await probarIva();
  desmontar();

  await favoritoRemoto(1);
  assert.equal(estado.favoritoPendiente, 1);
  await accesoRemoto({ email: CORREO_REGISTRADO, password: 'correcta' });
  assert.equal(estado.favorites[0], 1);
  await probarCarritoTrasAcceso(simulado, { email: CORREO_REGISTRADO, password: 'correcta' });

  await probarCheckout(simulado);
  await probarPreferenciasCuenta(simulado);
  desmontar();
  assert.equal(ventana.localStorage.getItem('mercadillo-accounts'), null);
  await probarSoporteCliente(simulado);
  await probarSoporteTecnico(simulado);
  await probarInventario(cliente, simulado);
  await probarRegistro(cliente, simulado);
  desmontar();
  simulado.roles = ['BODEGA', 'CLIENTE'];
  await cargarCuentaRemota();
  await mostrar('cuenta');
  assert.match(documento.querySelector('main').textContent, /Control de stock/);
  assert.doesNotMatch(documento.querySelector('main').textContent, /Añadir producto|Borrar|Eliminar|Desactivar|Mi perfil/);
  escribir('#registro-personal','P1');
  assert.match(documento.querySelector('main').textContent, /Stock actual 8/);
  assert.deepEqual([...documento.querySelectorAll('main input:not([type=hidden]),main textarea')].map(x => x.name), ['stock']);
  escribir('[name=stock]','12');
  await enviar('main form');
  const guardado = simulado.llamadas.find(l => l.nombre === 'bodega_guardar_producto');
  assert.deepEqual(Object.keys(guardado.parametros.p_datos).sort(), ['codigo','stock','variante','version_variante']);
  assert.equal(guardado.parametros.p_datos.stock,'12');
  assert.equal(guardado.parametros.p_datos.version_variante,'7');
  desmontar();
  simulado.roles = ['REPARTIDOR'];
  await cargarCuentaRemota();
  await mostrar('cuenta');
  assert.match(documento.querySelector('main').textContent, /No tienes entregas/);
  simulado.entregas = [{ entrega:'E1', pedido:'P1', estado:'En camino', version:1 }];
  await mostrar('tienda');
  escribir('[name=estado]', 'Entregado');
  await enviar('main form');
  assert.match(documento.querySelector('main').textContent, /Entrega finalizada/);
  assert.equal(simulado.llamadas.find(l => l.nombre === 'repartidor_cambiar_estado').parametros.p_datos.entrega, 'E1');
  desmontar();
  reiniciarDatosCuenta();
  assert.equal(estado.savedCards.length, 0, 'limpia tarjetas al cerrar la sesión');
  console.log('Interfaz React: usuario inexistente, recuperación en español, tarjeta simulada (validación, rechazo y aprobación sin enviar datos), sin PayPal, encabezado y pie en todas las vistas, imágenes WebP, flujos de cuenta, soporte (consulta, Mis incidencias, panel técnico y equipo) e inventario de administración correctos.');
  setTimeout(() => process.exit(0), 10);
}

async function probarPreferenciasCuenta(simulado) {
  desmontar();
  const direccion = (codigo, calle, predeterminada = false) => ({ dir_codigo: codigo, dir_provincia: 'Loja', dir_ciudad: 'Loja', dir_calle_principal: calle, dir_referencia: '', dir_predeterminada: predeterminada });
  simulado.direcciones = [direccion('D1', 'Casa'), direccion('D2', 'Oficina', true)];
  simulado.tarjetas = [{ codigo: 'T1', marca: 'Visa', ultimos: '4242', mes: 12, anio: 2029, tipo: 'Débito', predeterminada: true }];
  await cargarCuentaRemota();
  actualizarEstado({ cart: [lineaDesdeVariante('V0000101', 1)] });
  await mostrar('checkout');
  assert.equal(documento.querySelector('[name="savedAddress"]').value, 'D2');
  assert.equal(documento.querySelector('[name="address"]').value, 'Oficina');
  assert.equal(documento.querySelector('[name="savedCard"]').value, 'T1');
  assert.equal(documento.querySelector('[name="cardNumber"]'), null);
  escribir('[name="savedAddress"]', 'D1');
  assert.equal(documento.querySelector('[name="address"]').value, 'Casa');
  escribir('[name="address"]', 'Casa modificada');
  assert.equal(documento.querySelector('[name="savedAddress"]').value, '', 'editar durante checkout prepara una nueva dirección');
  escribir('[name="savedAddress"]', 'D2');
  documento.querySelector('[name="terms"]').checked = true;
  await enviar('#checkout-form');
  const ultimoPedido = () => simulado.llamadas.filter((l) => l.parametros?.p_accion === 'pedido').at(-1).parametros.p_datos;
  assert.equal(ultimoPedido().direccion_codigo, 'D2');
  assert.equal(ultimoPedido().tarjeta_codigo, 'T1');
  assert.equal(ultimoPedido().guardar_tarjeta, false);

  desmontar();
  simulado.direcciones = [direccion('D1', 'Única casa')];
  await cargarCuentaRemota();
  actualizarEstado({ cart: [lineaDesdeVariante('V0000101', 1)] });
  await mostrar('checkout');
  assert.equal(documento.querySelector('[name="address"]').value, 'Única casa', 'selecciona también una única dirección sin bandera');
  escribir('[name="savedCard"]', '');
  assert.equal(documento.querySelector('[name="saveCard"]').checked, false, 'guardar es opcional');
  rellenarCheckout('4242424242424242');
  escribir('[name="cardType"]', 'Débito');
  documento.querySelector('[name="saveCard"]').checked = true;
  await enviar('#checkout-form');
  assert.deepEqual(ultimoPedido().tarjeta, { marca: 'Visa', ultimos: '4242', mes: 8, anio: 2029, tipo: 'Débito' });
  assert(!JSON.stringify(ultimoPedido()).includes('4242424242424242'));
  assert(!/cardCvv|cardNumber|cardName/.test(JSON.stringify(ultimoPedido())));
  await mostrar('cuenta');
  assert.match(documento.querySelector('#mis-tarjetas').parentElement.textContent, /Visa •••• 4242/);
  await pulsar('[aria-label="Eliminar Visa terminada en 4242"]');
  assert(simulado.llamadas.some((l) => l.parametros?.p_accion === 'eliminar_tarjeta' && l.parametros.p_datos.codigo === 'T1'));
  desmontar();
  simulado.direcciones = [];
  simulado.tarjetas = [];
  await cargarCuentaRemota();
}
