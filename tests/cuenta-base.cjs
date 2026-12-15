const { PGlite } = require('@electric-sql/pglite');
const fs = require('node:fs');
const { aplicarModelo } = require('./modelo-base.cjs');

async function crearBaseCuenta({ modelo = true } = {}) {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key, email text);
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;`);
  await db.exec(fs.readFileSync('tests/esquema-base.sql', 'utf8'));
  await db.exec(`alter table public.usuario add column usr_auth_id uuid;
    alter table public.usuario alter column usr_password_hash__ drop not null;`);
  for (const file of ['database/catalogo-demostracion.sql', 'database/002-integracion-tienda.sql', 'supabase/migrations/20261106200000_checkout_solo_tarjeta.sql']) {
    await db.exec(fs.readFileSync(file, 'utf8'));
  }
  await db.exec(`insert into auth.users values ('00000000-0000-0000-0000-000000000001','uno@example.test'),('00000000-0000-0000-0000-000000000002','dos@example.test');
    insert into public.usuario(usr_codigo__,usr_nombre__,usr_apellido,usr_correo__,usr_telefono__,usr_fecha_registro__,usr_estado__,usr_auth_id)
    values ('U1','Uno','Cliente','uno@example.test','0999999999',current_date,'A','00000000-0000-0000-0000-000000000001'),
    ('U2','Dos','Cliente','dos@example.test','0999999998',current_date,'A','00000000-0000-0000-0000-000000000002');
    insert into public.direccion(dir_codigo__,usr_codigo__,dir_provincia__,dir_ciudad__,dir_calle_principal__,dir_referencia__)
    values ('D1','U1','Loja','Loja','Casa uno',''),('D2','U1','Loja','Loja','Oficina dos',''),('D3','U2','Loja','Loja','Casa ajena','');
    update public.presentacion set pre_stock__=100 where pre_codigo__='V0000101';
    grant usage on schema public,auth to authenticated;`);
  await db.exec(fs.readFileSync('supabase/migrations/20261204103416_direcciones_y_tarjetas_guardadas.sql', 'utf8'));
  if (modelo) await aplicarModelo(db);
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);`);
  return db;
}

module.exports = { crearBaseCuenta };
