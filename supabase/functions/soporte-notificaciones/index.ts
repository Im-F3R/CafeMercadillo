// Edge Function «soporte-notificaciones»: procesa la cola public.soporte_notificacion y envía los correos con Brevo.
// La web la llama después de crear una incidencia o de responder; también puede llamarse periódicamente.
// No recibe datos del navegador: lee la cola con la clave de servicio, así que nadie puede usarla para enviar correos arbitrarios.
// Secretos necesarios (Edge Functions → Secrets): BREVO_API_KEY y CORREO_SOPORTE. Opcional: SITIO_URL.

type Notificacion = {
  id: number;
  audiencia: 'soporte' | 'cliente';
  numero: string;
  asunto: string;
  categoria: string;
  estado: string;
  nombre: string;
  nueva: boolean;
  mensaje: string | null;
  destinatarios: string[];
  ya_enviados: number;
};

type Configuracion = {
  supabaseUrl: string;
  claveServicio: string;
  brevoClave: string;
  remitente: string;
  sitio: string;
  fetch: typeof fetch;
};

type Correo = { asunto: string; html: string; texto: string };

const ENTIDADES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const CABECERAS_CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function escaparHtml(texto: string): string {
  return String(texto ?? '').replace(/[&<>"']/g, (c) => ENTIDADES[c]);
}

export function recortar(texto: string | null, maximo = 600): string {
  const limpio = String(texto ?? '').trim();
  return limpio.length > maximo ? limpio.slice(0, maximo - 1) + '…' : limpio;
}

export function enlaceIncidencia(notificacion: Notificacion, sitio: string): string {
  const pagina = notificacion.audiencia === 'soporte' ? 'soporte.html' : 'incidencias.html';
  return `${sitio.replace(/\/$/, '')}/${pagina}?n=${encodeURIComponent(notificacion.numero)}`;
}

function asuntoCorreo(n: Notificacion): string {
  if (n.audiencia === 'cliente') return `Respondimos tu incidencia ${n.numero}`;
  return n.nueva ? `[Soporte] Nueva incidencia ${n.numero}: ${n.asunto}` : `[Soporte] Nuevo mensaje en ${n.numero}: ${n.asunto}`;
}

function introduccion(n: Notificacion): string {
  if (n.audiencia === 'cliente') return `Hola ${n.nombre}, el equipo de soporte respondió tu incidencia.`;
  return n.nueva ? 'Hay una nueva incidencia en Café Mercadillo.' : 'El cliente escribió un nuevo mensaje en esta incidencia.';
}

function datosIncidencia(n: Notificacion): [string, string][] {
  const datos: [string, string][] = [['Incidencia', n.numero], ['Asunto', n.asunto], ['Categoría', n.categoria], ['Estado', n.estado]];
  if (n.audiencia === 'soporte') datos.push(['Cliente', n.nombre]);
  return datos;
}

export function crearCorreo(n: Notificacion, sitio: string): Correo {
  const enlace = enlaceIncidencia(n, sitio);
  const boton = n.audiencia === 'soporte' ? 'Abrir en el panel de soporte' : 'Ver la conversación';
  const etiquetaMensaje = n.audiencia === 'soporte' ? 'Mensaje del cliente' : 'Respuesta de soporte';
  const mensaje = recortar(n.mensaje);
  const filas = datosIncidencia(n).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#6b5b4b">${k}</td><td style="padding:4px 0"><strong>${escaparHtml(v)}</strong></td></tr>`).join('');
  const html = `<div style="font-family:Arial,sans-serif;color:#24180c;max-width:560px">
  <h2 style="margin:0 0 12px">Café Mercadillo · Soporte</h2>
  <p>${escaparHtml(introduccion(n))}</p>
  <table style="border-collapse:collapse;margin:12px 0">${filas}</table>
  ${mensaje ? `<p style="margin:12px 0 4px;color:#6b5b4b">${etiquetaMensaje}:</p><blockquote style="margin:0;padding:10px 14px;background:#f6f1e9;border-left:3px solid #8a6a43;white-space:pre-wrap">${escaparHtml(mensaje)}</blockquote>` : ''}
  <p style="margin:20px 0"><a href="${escaparHtml(enlace)}" style="background:#24180c;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">${boton}</a></p>
  <p style="font-size:12px;color:#6b5b4b">Este es un aviso automático. Responde desde la página, no desde este correo.</p>
</div>`;
  const texto = [introduccion(n), '', ...datosIncidencia(n).map(([k, v]) => `${k}: ${v}`), '',
    ...(mensaje ? [`${etiquetaMensaje}:`, mensaje, ''] : []), `${boton}: ${enlace}`,
    '', 'Este es un aviso automático. Responde desde la página, no desde este correo.'].join('\n');
  return { asunto: asuntoCorreo(n), html, texto };
}

function cabecerasServicio(clave: string): Record<string, string> {
  const cabeceras: Record<string, string> = { apikey: clave, 'Content-Type': 'application/json' };
  if (!clave.startsWith('sb_')) cabeceras.Authorization = `Bearer ${clave}`;
  return cabeceras;
}

async function llamarRpc(config: Configuracion, nombre: string, parametros: Record<string, unknown>) {
  const respuesta = await config.fetch(`${config.supabaseUrl}/rest/v1/rpc/${nombre}`, {
    method: 'POST', headers: cabecerasServicio(config.claveServicio), body: JSON.stringify(parametros),
  });
  if (!respuesta.ok) throw new Error(`Supabase ${nombre} ${respuesta.status}: ${(await respuesta.text()).slice(0, 200)}`);
  const texto = await respuesta.text();
  return texto ? JSON.parse(texto) : null;
}

export async function enviarCorreo(config: Configuracion, destinatario: string, correo: Correo): Promise<void> {
  const respuesta = await config.fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': config.brevoClave, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Soporte Café Mercadillo', email: config.remitente },
      to: [{ email: destinatario }],
      subject: correo.asunto,
      htmlContent: correo.html,
      textContent: correo.texto,
    }),
  });
  if (!respuesta.ok) throw new Error(`Brevo ${respuesta.status} (${destinatario}): ${(await respuesta.text()).slice(0, 200)}`);
}

function errorSinDestinatarios(n: Notificacion): string | null {
  if (n.destinatarios.length || n.ya_enviados) return null;
  return n.audiencia === 'soporte' ? 'No hay usuarios activos con el rol SOPORTE' : 'La incidencia no tiene correo de cliente';
}

export async function procesarNotificacion(config: Configuracion, bloqueo: string, n: Notificacion) {
  const correo = crearCorreo(n, config.sitio);
  const enviados: string[] = [];
  const errores: string[] = [];
  const sinDestinatarios = errorSinDestinatarios(n);
  if (sinDestinatarios) errores.push(sinDestinatarios);
  for (const destinatario of n.destinatarios) {
    try {
      await enviarCorreo(config, destinatario, correo);
      enviados.push(destinatario);
    } catch (error) {
      errores.push(error instanceof Error ? error.message : String(error));
    }
  }
  const error = errores.length ? errores.join(' | ') : null;
  await llamarRpc(config, 'soporte_resultado_notificacion', { p_id: n.id, p_bloqueo: bloqueo, p_enviados: enviados, p_error: error });
  return { id: n.id, enviados: enviados.length, error };
}

export async function procesarCola(config: Configuracion, limite = 10) {
  const bloqueo = crypto.randomUUID();
  const lote: Notificacion[] = await llamarRpc(config, 'soporte_reclamar_notificaciones', { p_bloqueo: bloqueo, p_limite: limite }) ?? [];
  const resultados = [];
  for (const notificacion of lote) resultados.push(await procesarNotificacion(config, bloqueo, notificacion));
  return {
    procesadas: resultados.length,
    correos: resultados.reduce((suma, r) => suma + r.enviados, 0),
    fallidas: resultados.filter((r) => r.error).length,
  };
}

function respuestaJson(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...CABECERAS_CORS, 'Content-Type': 'application/json' } });
}

export function configuracionDesde(leer: (nombre: string) => string | undefined): Configuracion {
  const faltan = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'BREVO_API_KEY', 'CORREO_SOPORTE'].filter((nombre) => !leer(nombre));
  if (faltan.length) throw new Error(`Faltan secretos de la función: ${faltan.join(', ')}`);
  return {
    supabaseUrl: leer('SUPABASE_URL')!, claveServicio: leer('SUPABASE_SERVICE_ROLE_KEY')!,
    brevoClave: leer('BREVO_API_KEY')!, remitente: leer('CORREO_SOPORTE')!,
    sitio: leer('SITIO_URL') || 'https://cafe-mercadillo.vercel.app', fetch: globalThis.fetch.bind(globalThis),
  };
}

export async function manejarSolicitud(solicitud: Request, leer: (nombre: string) => string | undefined): Promise<Response> {
  if (solicitud.method === 'OPTIONS') return new Response('ok', { headers: CABECERAS_CORS });
  if (solicitud.method !== 'POST') return respuestaJson({ error: 'Usa POST' }, 405);
  try {
    return respuestaJson(await procesarCola(configuracionDesde(leer)));
  } catch (error) {
    console.error(error);
    return respuestaJson({ error: error instanceof Error ? error.message : 'Error interno' }, 500);
  }
}

declare const Deno: { serve: (manejador: (solicitud: Request) => Promise<Response>) => void; env: { get: (nombre: string) => string | undefined } } | undefined;

if (typeof Deno !== 'undefined') Deno.serve((solicitud) => manejarSolicitud(solicitud, (nombre) => Deno!.env.get(nombre)));
