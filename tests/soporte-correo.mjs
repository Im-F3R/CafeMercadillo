// Prueba la Edge Function de correos con Supabase y Brevo simulados (no envía nada real).
import assert from 'node:assert/strict';
import { procesarCola, crearCorreo, manejarSolicitud, configuracionDesde } from '../supabase/functions/soporte-notificaciones/index.ts';

const BASE = { categoria: 'Envíos', estado: 'Abierta', nombre: 'Ana <b>Prueba</b>', mensaje: 'No llega <script>alert(1)</script>', ya_enviados: 0 };
const LOTE = [
  { ...BASE, id: 1, audiencia: 'soporte', numero: 'INC-000001', asunto: 'Pedido <roto>', nueva: true, destinatarios: ['tecnico@example.test', 'caido@example.test'] },
  { ...BASE, id: 2, audiencia: 'cliente', numero: 'INC-000001', asunto: 'Pedido <roto>', nueva: false, estado: 'Esperando al usuario', mensaje: 'Llega mañana.', destinatarios: ['ana@example.test'] },
  { ...BASE, id: 3, audiencia: 'soporte', numero: 'INC-000002', asunto: 'Sin técnicos', nueva: true, destinatarios: [] },
];

function crearSimulacion(clave) {
  const llamadas = { rpc: [], brevo: [] };
  const fetchSimulado = async (url, opciones) => {
    const cuerpo = JSON.parse(opciones.body);
    if (url.includes('/rest/v1/rpc/')) {
      llamadas.rpc.push({ nombre: url.split('/').pop(), cuerpo, cabeceras: opciones.headers });
      const respuesta = url.endsWith('soporte_reclamar_notificaciones') ? LOTE : null;
      return respuesta ? new Response(JSON.stringify(respuesta), { status: 200 }) : new Response(null, { status: 204 });
    }
    llamadas.brevo.push({ cuerpo, cabeceras: opciones.headers });
    const caido = cuerpo.to[0].email.startsWith('caido');
    return new Response(caido ? '{"message":"Key not found"}' : '{"messageId":"x"}', { status: caido ? 401 : 201 });
  };
  const config = { supabaseUrl: 'https://proyecto.supabase.co', claveServicio: clave, brevoClave: 'brevo-prueba', remitente: 'soporte@example.test', sitio: 'https://tienda.example/', fetch: fetchSimulado };
  return { config, llamadas };
}

async function probarCola() {
  const { config, llamadas } = crearSimulacion('sb_secret_prueba');
  const resumen = await procesarCola(config);
  assert.deepEqual(resumen, { procesadas: 3, correos: 2, fallidas: 2 });
  assert.equal(llamadas.rpc[0].cabeceras.apikey, 'sb_secret_prueba');
  assert.equal(llamadas.rpc[0].cabeceras.Authorization, undefined, 'las claves sb_ no van como Bearer');
  assert.deepEqual(llamadas.brevo.map((b) => b.cuerpo.to[0].email), ['tecnico@example.test', 'caido@example.test', 'ana@example.test']);
  const aviso = llamadas.brevo[0];
  assert.equal(aviso.cabeceras['api-key'], 'brevo-prueba');
  assert.deepEqual(aviso.cuerpo.sender, { name: 'Soporte Café Mercadillo', email: 'soporte@example.test' });
  assert.equal(aviso.cuerpo.subject, '[Soporte] Nueva incidencia INC-000001: Pedido <roto>');
  assert(aviso.cuerpo.htmlContent.includes('https://tienda.example/soporte.html?n=INC-000001'));
  assert(!aviso.cuerpo.htmlContent.includes('<script>') && aviso.cuerpo.htmlContent.includes('&lt;script&gt;'), 'HTML escapado');
  assert(!aviso.cuerpo.htmlContent.includes('<b>Prueba</b>'));
  const alCliente = llamadas.brevo[2].cuerpo;
  assert.equal(alCliente.subject, 'Respondimos tu incidencia INC-000001');
  assert(alCliente.textContent.includes('https://tienda.example/incidencias.html?n=INC-000001'));
  assert(alCliente.textContent.includes('Llega mañana.'));
  const resultados = llamadas.rpc.filter((r) => r.nombre === 'soporte_resultado_notificacion').map((r) => r.cuerpo);
  assert.deepEqual(resultados[0].p_enviados, ['tecnico@example.test']);
  assert.match(resultados[0].p_error, /Brevo 401 \(caido@example.test\)/);
  assert.equal(resultados[1].p_error, null);
  assert.equal(resultados[2].p_error, 'No hay usuarios activos con el rol SOPORTE');
  assert(resultados.every((r) => r.p_bloqueo === llamadas.rpc[0].cuerpo.p_bloqueo), 'mismo bloqueo');
}

async function probarSolicitudes() {
  const { config } = crearSimulacion('eyJ-legacy');
  assert.equal(crearCorreo({ ...LOTE[0], nueva: false }, config.sitio).asunto, '[Soporte] Nuevo mensaje en INC-000001: Pedido <roto>');
  const opciones = await manejarSolicitud(new Request('https://f.example', { method: 'OPTIONS' }), () => undefined);
  assert.equal(opciones.headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal((await manejarSolicitud(new Request('https://f.example', { method: 'GET' }), () => undefined)).status, 405);
  const registrarError = console.error;
  console.error = () => {};
  const sinSecretos = await manejarSolicitud(new Request('https://f.example', { method: 'POST' }), (n) => (n === 'SUPABASE_URL' ? 'x' : undefined));
  console.error = registrarError;
  assert.equal(sinSecretos.status, 500);
  assert.match((await sinSecretos.json()).error, /BREVO_API_KEY, CORREO_SOPORTE/);
  assert.equal(configuracionDesde((n) => `valor-${n}`).sitio, 'valor-SITIO_URL');
}

await probarCola();
await probarSolicitudes();
console.log('Correo de soporte: aviso a técnicos, respuesta al cliente, HTML escapado, fallos de Brevo con reintento parcial y configuración correctos.');
