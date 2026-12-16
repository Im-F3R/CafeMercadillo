const { PGlite } = require('@electric-sql/pglite');
const fs = require('node:fs');
const assert = require('node:assert/strict');

async function probarBodega() {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated;
    create schema tienda_privado;
    create schema auth;
    create function auth.uid() returns text language sql as $$ select 'auth1'::text $$;
    create table usuario(usr_codigo text,usr_auth_id text,usr_estado text);
    insert into usuario values ('U1','auth1','A');
    create schema logistica;
    create table logistica.repartidor(rep_codigo text,usr_codigo text);
    create table logistica.entrega(ent_codigo text,rep_codigo text,ped_codigo text,ent_receptor text,ent_telefono text,ent_fecha_entrega date);
    create table logistica.historial_entrega(his_codigo int generated always as identity,usr_codigo text,ent_codigo text,est_codigo numeric,his_fecha date,his_observacion text);
    create view logistica.nuevo_estado as select usr_codigo,ent_codigo,est_codigo,his_fecha,his_observacion from logistica.historial_entrega;
    create table logistica.estado_entrega(est_codigo numeric primary key,est_descripcion text);
    insert into logistica.estado_entrega values(2,'En camino'),(4,'Entregado');
    insert into logistica.repartidor values ('R1','U1'),('R2','U2');
    insert into logistica.entrega(ent_codigo,rep_codigo) values ('E1','R1'),('E2','R2');
    create function tienda_privado.tiene_rol(text[]) returns boolean language sql as $$
      select coalesce(current_setting('test.rol',true)=any($1),false) $$;
    create table categoria(cat_codigo text primary key, cat_nombre text, cat_estado text);
    insert into categoria values ('CAF','Café','A'),('DUL','Dulces','A');
    create table producto(prd_codigo text primary key,cat_codigo text,prd_nombre text,prd_descripcion text,
      prd_imagen_url text,prd_iva_porcentaje numeric,prd_estado text);
    create table presentacion(prd_codigo text references producto,pre_codigo text primary key,unm_codigo text,
      pre_nombre text,pre_cantidad numeric,pre_molienda text,pre_precio numeric,pre_stock numeric,pre_estado text);`);
  await db.exec(fs.readFileSync('supabase/migrations/20261216000100_paneles_personal.sql','utf8').replace(/create foreign table[\s\S]*?table_name 'historial_entrega'\);/,''));
  await db.exec(fs.readFileSync('supabase/migrations/20261216000200_bodega_solo_stock.sql','utf8'));
  await db.exec("insert into producto values ('P1','CAF','Prueba','Local',null,15,'A'); insert into presentacion values ('P1','V1','G','250 g',250,'MOLIDO_MEDIA',7,10,'A')");
  const datos = { categoria: 'CAF', peso: 250, molienda: 'MOLIDO_MEDIA', nombre: 'Prueba',
    descripcion: 'Café local', imagen: 'https://example.test/a.jpg', precio: 7, stock: 10, iva: 15 };
  const guardar = d => db.query('select public.bodega_guardar_producto($1::jsonb)', [JSON.stringify(d)]);
  const leer = async () => (await db.query('select public.bodega_catalogo() as panel')).rows[0].panel;
  await db.exec('set role anon');
  await assert.rejects(guardar(datos), /permission denied/);
  await db.exec("set role authenticated; set test.rol='CLIENTE'");
  await assert.rejects(leer(), /rol de bodega/);
  await assert.rejects(guardar(datos), /rol de bodega/);
  await db.exec("set test.rol='BODEGA'");
  await assert.rejects(guardar(datos), /solo puede cambiar/);
  const p = (await leer()).productos[0], v = p.variantes[0];
  const editar = { codigo: p.codigo, variante: v.codigo, version_variante: v.version, stock: 12 };
  assert.deepEqual(Object.keys(v).sort(), ['codigo','nombre','stock','version']);
  for (const campo of ['nombre','iva','precio','categoria','descripcion','imagen']) {
    await assert.rejects(guardar({ ...editar, [campo]: '1' }), /solo puede cambiar/);
  }
  for (const stock of [-1, 0.5, 10000000, null, '']) {
    await assert.rejects(guardar({ ...editar, stock }), /entero/);
  }
  await assert.rejects(guardar({ ...editar, prd_estado: 'I' }), /solo puede cambiar/);
  await assert.rejects(db.exec('delete from producto'), /permission denied/);
  await assert.rejects(db.exec('delete from presentacion'), /permission denied/);
  await db.exec('reset role; update presentacion set pre_stock=9; set role authenticated');
  await assert.rejects(guardar(editar), /presentación cambió/);
  const actual = (await leer()).productos[0];
  assert.equal(actual.nombre, datos.nombre);
  assert.equal(actual.variantes[0].stock, 9);
  await guardar({ ...editar, version_variante: actual.variantes[0].version, stock: 0 });
  const agotada = (await leer()).productos[0].variantes[0];
  assert.equal(agotada.stock, 0);
  await guardar({ ...editar, version_variante: agotada.version, stock: 11 });
  assert.equal((await leer()).productos[0].variantes[0].stock, 11);
  const cambiar = (entrega,estado,version) => db.query('select public.repartidor_cambiar_estado($1::jsonb)',[JSON.stringify({entrega,estado,version})]);
  const panel = async () => (await db.query('select public.repartidor_panel() as panel')).rows[0].panel;
  await assert.rejects(panel(), /rol de repartidor/);
  await db.exec("set test.rol='REPARTIDOR'");
  await assert.rejects(guardar(datos), /rol de bodega/);
  assert.equal((await panel()).entregas.length,1);
  await assert.rejects(cambiar('E2','En camino',0), /asignada/);
  await assert.rejects(cambiar('E1','Inventado',0), /válido/);
  await cambiar('E1','En camino',0);
  await cambiar('E1','En camino',0);
  assert.equal((await panel()).entregas[0].version,1);
  await assert.rejects(cambiar('E1','Entregado',0), /cambió/);
  await cambiar('E1','Entregado',1);
  assert.equal((await panel()).entregas[0].estado,'Entregado');
  await assert.rejects(cambiar('E1','En camino',2), /finalizó/);
  await db.close();
  console.log('Bodega y reparto: permisos, solo existencias, conflicto de stock y bloqueo de borrado correctos.');
}
probarBodega().catch(e => { console.error(e.message,e.where); process.exitCode = 1; });
