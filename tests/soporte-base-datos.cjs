const { PGlite } = require('@electric-sql/pglite');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { aplicarModelo } = require('./modelo-base.cjs');

const USUARIOS = {
  cliente: '00000000-0000-0000-0000-000000000001',
  otro: '00000000-0000-0000-0000-000000000002',
  tecnico: '00000000-0000-0000-0000-000000000003',
  admin: '00000000-0000-0000-0000-000000000004',
};
let contador = 0;
const solicitud = () => `20000000-0000-0000-0000-${String(++contador).padStart(12, '0')}`;

async function crearBase() {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key, email text);
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;`);
  await db.exec(fs.readFileSync('tests/esquema-base.sql', 'utf8'));
  await db.exec(`alter table public.usuario add column usr_auth_id uuid unique, add column usr_apellido varchar(100);
    insert into public.rol values (1, 'CLIENTE', 'Comprador', 'A'), (2, 'ADMIN', 'Administración', 'A'), (3, 'SOPORTE', 'Soporte', 'A');`);
  for (const [i, [nombre, id]] of Object.entries(Object.entries(USUARIOS))) {
    const codigo = 'U' + String(Number(i) + 1).padStart(9, '0');
    await db.query('insert into auth.users values ($1, $2)', [id, `${nombre}@example.test`]);
    await db.query(`insert into public.usuario values ($1, $2, $3, '0999999999', 'x', current_date, 'A', $4, 'Prueba')`, [codigo, nombre, `${nombre}@example.test`, id]);
    await db.query("insert into public.usuario_rol values (1, $1, current_date)", [codigo]);
  }
  await db.exec(`insert into public.usuario_rol values (3, 'U000000003', current_date), (2, 'U000000004', current_date);`);
  await db.exec(fs.readFileSync('supabase/migrations/20261202120000_soporte_incidencias.sql', 'utf8'));
  // Reproduce un RPC anterior para comprobar que la migración de cierre lo deshabilita.
  await db.exec(`create function public.soporte_contexto() returns boolean language sql as $$select true$$;
    grant execute on function public.soporte_contexto() to anon,authenticated,service_role;`);
  await db.exec(fs.readFileSync('supabase/migrations/20261202192209_cerrar_api_soporte_sustituida.sql', 'utf8'));
  assert.equal((await db.query("select has_function_privilege('anon','public.soporte_contexto()','execute') as permitido")).rows[0].permitido, false);
  assert.equal((await db.query("select has_function_privilege('authenticated','public.soporte_contexto()','execute') as permitido")).rows[0].permitido, false);
  assert.equal((await db.query("select has_function_privilege('service_role','public.soporte_contexto()','execute') as permitido")).rows[0].permitido, false);
  await db.exec('grant usage on schema public, auth to anon, authenticated, service_role;');
  await aplicarModelo(db);
  return db;
}

function crearSesion(db) {
  async function como(usuario) {
    await db.exec('reset role');
    if (usuario === 'service_role' || usuario === 'anon') {
      await db.exec(`set role ${usuario}; select set_config('request.jwt.claim.sub', '', false);`);
      return;
    }
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${USUARIOS[usuario]}', false);`);
  }
  const llamar = async (funcion, ...parametros) => {
    const marcadores = parametros.map((_, i) => `$${i + 1}`).join(', ');
    return (await db.query(`select public.${funcion}(${marcadores}) as r`, parametros)).rows[0].r;
  };
  return { como, llamar };
}

async function probarCliente({ como, llamar }) {
  await como('cliente');
  const datos = { solicitud: solicitud(), asunto: 'Pedido sin llegar', categoria: 'Envíos', descripcion: 'Mi pedido PED1 no ha llegado todavía.' };
  const creada = await llamar('soporte_crear_incidencia', JSON.stringify(datos));
  assert.equal(creada.numero, 'INC-000001');
  assert.deepEqual(await llamar('soporte_crear_incidencia', JSON.stringify(datos)), creada, 'idempotente');
  await assert.rejects(llamar('soporte_crear_incidencia', JSON.stringify({ ...datos, solicitud: solicitud(), asunto: 'ab' })), /asunto/);
  await assert.rejects(llamar('soporte_crear_incidencia', JSON.stringify({ ...datos, solicitud: solicitud(), categoria: 'Spam' })), /categoría/);
  await assert.rejects(llamar('soporte_crear_incidencia', JSON.stringify({ ...datos, solicitud: solicitud(), descripcion: 'corto' })), /descripción/);
  await assert.rejects(llamar('soporte_crear_incidencia', JSON.stringify({ ...datos, solicitud: 'x' })), /identificador/);
  const mias = await llamar('soporte_mis_incidencias');
  assert.equal(mias.length, 1);
  assert.equal(mias[0].estado, 'Abierta');
  await assert.rejects(llamar('soporte_bandeja', ''), /equipo de soporte/);
  await assert.rejects(llamar('soporte_equipo'), /administradores/);
  assert.deepEqual((await llamar('soporte_resumen')).roles, ['CLIENTE']);
  await como('otro');
  await assert.rejects(llamar('soporte_incidencia', 'INC-000001'), /No encontramos/);
  assert.equal((await llamar('soporte_mis_incidencias')).length, 0);
  await assert.rejects(llamar('soporte_responder_cliente', JSON.stringify({ numero: 'INC-000001', solicitud: solicitud(), texto: 'hola' })), /No encontramos/);
}

async function probarTecnico({ como, llamar }) {
  await como('tecnico');
  const resumen = await llamar('soporte_resumen');
  assert.deepEqual(resumen.roles, ['CLIENTE', 'SOPORTE']);
  assert.equal(resumen.sin_leer_soporte, 1);
  const bandeja = await llamar('soporte_bandeja', '');
  assert.equal(bandeja.incidencias.length, 1);
  assert.equal(bandeja.incidencias[0].sin_leer, true);
  assert.equal(bandeja.resumen.Abierta, 1);
  const detalle = await llamar('soporte_incidencia', 'inc-000001');
  assert.equal(detalle.vista, 'soporte');
  assert.equal(detalle.mensajes[0].texto, 'Mi pedido PED1 no ha llegado todavía.');
  assert.equal((await llamar('soporte_bandeja', 'Sin leer')).incidencias.length, 0);
  await assert.rejects(llamar('soporte_atender', JSON.stringify({ numero: 'INC-000001', solicitud: solicitud(), texto: '', estado: 'Abierta' })), /Escribe una respuesta/);
  await assert.rejects(llamar('soporte_atender', JSON.stringify({ numero: 'INC-000001', solicitud: solicitud(), estado: 'Cerrada' })), /estado válido/);
  const datos = { numero: 'INC-000001', solicitud: solicitud(), texto: 'Lo revisamos: llega mañana.', estado: 'Esperando al usuario' };
  const atendida = await llamar('soporte_atender', JSON.stringify(datos));
  assert.equal(atendida.estado, 'Esperando al usuario');
  assert.deepEqual(atendida.mensajes.map((m) => m.autor), ['Cliente', 'Soporte', 'Sistema']);
  assert.equal((await llamar('soporte_atender', JSON.stringify(datos))).mensajes.length, 3, 'idempotente');
}

async function probarRespuestaCliente({ como, llamar }) {
  await como('cliente');
  assert.equal((await llamar('soporte_resumen')).sin_leer_cliente, 1);
  assert.equal((await llamar('soporte_mis_incidencias'))[0].sin_leer, true);
  const vista = await llamar('soporte_incidencia', 'INC-000001');
  assert.equal(vista.vista, 'cliente');
  assert.equal((await llamar('soporte_resumen')).sin_leer_cliente, 0);
  const respuesta = await llamar('soporte_responder_cliente', JSON.stringify({ numero: 'INC-000001', solicitud: solicitud(), texto: 'Sigue sin llegar.' }));
  assert.equal(respuesta.estado, 'Abierta');
  assert.equal(respuesta.mensajes.at(-1).texto, 'La incidencia se reabrió con un nuevo mensaje del cliente.');
}

async function probarCola(db, { como, llamar }) {
  await como('cliente');
  await assert.rejects(llamar('soporte_reclamar_notificaciones', solicitud(), 10), /permission denied/);
  await como('service_role');
  const bloqueo = solicitud();
  const lote = await llamar('soporte_reclamar_notificaciones', bloqueo, 10);
  assert.deepEqual(lote.map((n) => n.audiencia), ['soporte', 'cliente', 'soporte']);
  assert.deepEqual(lote[0].destinatarios, ['tecnico@example.test']);
  assert.equal(lote[0].nueva, true);
  assert.equal(lote[2].nueva, false);
  assert.deepEqual(lote[1].destinatarios, ['cliente@example.test']);
  assert.equal(lote[1].mensaje, 'Lo revisamos: llega mañana.');
  assert.equal((await llamar('soporte_reclamar_notificaciones', solicitud(), 10)).length, 0, 'bloqueadas');
  await llamar('soporte_resultado_notificacion', lote[0].id, bloqueo, ['tecnico@example.test'], null);
  await llamar('soporte_resultado_notificacion', lote[1].id, solicitud(), ['cliente@example.test'], null);
  await llamar('soporte_resultado_notificacion', lote[2].id, bloqueo, [], 'Brevo 401');
  await db.exec('reset role');
  const estados = (await db.query('select ntf_estado as estado, ntf_error as error, ntf_proximo_intento > now() as espera from public.soporte_notificacion order by ntf_codigo')).rows;
  assert.deepEqual(estados.map((e) => e.estado), ['enviada', 'procesando', 'fallida']);
  assert.equal(estados[2].espera, true);
  await db.exec("update public.soporte_notificacion set ntf_proximo_intento = now(), ntf_enviados = '{tecnico@example.test}' where ntf_codigo = 3");
  await como('service_role');
  const reintento = await llamar('soporte_reclamar_notificaciones', solicitud(), 10);
  assert.deepEqual(reintento.map((n) => [n.id, n.destinatarios.length]), [[3, 0]], 'no repite destinatarios ya enviados');
}

async function probarAdministrador({ como, llamar }) {
  await como('tecnico');
  await assert.rejects(llamar('soporte_cambiar_rol', 'otro@example.test', 'SOPORTE', true), /administradores/);
  await como('admin');
  const equipo = await llamar('soporte_equipo');
  assert.deepEqual(equipo.miembros.map((m) => [m.correo, m.roles]), [['admin@example.test', ['ADMIN']], ['tecnico@example.test', ['SOPORTE']]]);
  const nuevo = await llamar('soporte_cambiar_rol', 'OTRO@example.test', 'soporte', true);
  assert.equal(nuevo.miembros.length, 3);
  assert.deepEqual(nuevo.auditoria[0], { ...nuevo.auditoria[0], usuario: 'otro@example.test', rol: 'SOPORTE', concedido: true });
  await assert.rejects(llamar('soporte_cambiar_rol', 'admin@example.test', 'ADMIN', false), /propio rol/);
  await assert.rejects(llamar('soporte_cambiar_rol', 'nadie@example.test', 'SOPORTE', true), /No hay una cuenta/);
  await assert.rejects(llamar('soporte_cambiar_rol', 'otro@example.test', 'CLIENTE', false), /rol de soporte o de administrador/);
  assert.equal((await llamar('soporte_bandeja', '')).incidencias.length, 1, 'el administrador ve la bandeja');
  await como('otro');
  assert.equal((await llamar('soporte_bandeja', '')).incidencias.length, 1, 'el nuevo técnico ve la bandeja');
  await llamar('soporte_crear_incidencia', JSON.stringify({ solicitud: solicitud(), asunto: 'Cobro duplicado', categoria: 'Pagos', descripcion: 'Me aparece dos veces el pago.' }));
  await como('service_role');
  const lote = await llamar('soporte_reclamar_notificaciones', solicitud(), 10);
  assert.deepEqual(lote.at(-1).destinatarios.sort(), ['otro@example.test', 'tecnico@example.test']);
}

async function probarAccesoDirecto({ como, llamar }, db) {
  await como('anon');
  await assert.rejects(llamar('soporte_crear_incidencia', JSON.stringify({ solicitud: solicitud() })), /permission denied/);
  await como('cliente');
  await assert.rejects(db.query('select * from public.soporte_incidencia'), /permission denied/);
  await assert.rejects(db.query('select * from public.soporte_notificacion'), /permission denied/);
}

async function probarIncidenciaSinPropietario({ como, llamar }, db) {
  await db.exec('reset role');
  const { rows } = await db.query(`insert into public.soporte_incidencia(inc_solicitud,inc_token_hash,inc_nombre,inc_correo,inc_asunto,inc_categoria)
    values($1,''::bytea,'Visitante','visitante@example.test','Consulta antigua','Cuenta') returning public.soporte_numero(inc_codigo) as numero`, [solicitud()]);
  const numero = rows[0].numero;
  await como('cliente');
  await assert.rejects(llamar('soporte_incidencia', numero), /No encontramos/, 'NULL no concede acceso a otro cliente');
  await como('tecnico');
  assert.equal((await llamar('soporte_incidencia', numero)).vista, 'soporte');
}

async function probar() {
  const db = await crearBase();
  const sesion = crearSesion(db);
  await probarCliente(sesion);
  await probarTecnico(sesion);
  await probarRespuestaCliente(sesion);
  await probarCola(db, sesion);
  await probarAdministrador(sesion);
  await probarAccesoDirecto(sesion, db);
  await probarIncidenciaSinPropietario(sesion, db);
  await db.close();
  console.log('Soporte en PostgreSQL: incidencias INC-000001, permisos por rol, conversación, estados, lectura, cola de correos con reintentos y auditoría de roles correctos.');
}

probar().catch((error) => { console.error(error); process.exit(1); });
