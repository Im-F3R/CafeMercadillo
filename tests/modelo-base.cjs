// Aplica la migración que alinea los nombres de la base con el modelo documentado
// (sin sufijo "__" y con prefijo de tabla en soporte y tarjetas).
// Antes completa las migraciones anteriores que la prueba no haya cargado, para que la base
// tenga la misma historia que la de Supabase cuando se ejecute la migración.
const fs = require('node:fs');

const MIGRACION = 'supabase/migrations/20261215120000_modelo_prefijos.sql';

const existe = async (db, sql) => (await db.query(sql)).rows.length > 0;

async function completarHistorial(db) {
  await db.exec('reset role');
  for (const rol of ['anon', 'authenticated', 'service_role']) {
    if (!(await existe(db, `select 1 from pg_roles where rolname = '${rol}'`))) await db.exec(`create role ${rol}`);
  }
  if (!(await existe(db, "select 1 from pg_namespace where nspname = 'auth'"))) {
    await db.exec(`create schema auth;
      create table auth.users(id uuid primary key, email text);
      create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;`);
  }
  if (!(await existe(db, "select 1 from information_schema.columns where table_name = 'usuario' and column_name = 'usr_apellido'"))) {
    await db.exec('alter table public.usuario add column usr_apellido varchar(100)');
  }
  if (!(await existe(db, "select 1 from pg_class where relname = 'tienda_codigo_seq'"))) {
    await db.exec('create sequence public.tienda_codigo_seq');
  }
  if (!(await existe(db, "select 1 from pg_class where relname = 'soporte_incidencia'"))) {
    await db.exec(fs.readFileSync('supabase/migrations/20261202120000_soporte_incidencias.sql', 'utf8'));
    await db.exec(fs.readFileSync('supabase/migrations/20261202192209_cerrar_api_soporte_sustituida.sql', 'utf8'));
  }
  if (!(await existe(db, "select 1 from pg_class where relname in ('tarjeta_guardada', 'tarjeta_bancaria')"))) {
    await db.exec(fs.readFileSync('supabase/migrations/20261204103416_direcciones_y_tarjetas_guardadas.sql', 'utf8'));
  }
  if (!(await existe(db, "select 1 from information_schema.columns where table_name = 'pedido' and column_name in ('ped_iva__', 'ped_iva')"))) {
    await db.exec(fs.readFileSync('supabase/migrations/20261208120000_iva_separado.sql', 'utf8'));
  }
}

async function aplicarModelo(db) {
  await completarHistorial(db);
  await db.exec(fs.readFileSync(MIGRACION, 'utf8'));
}

module.exports = { aplicarModelo, MIGRACION };
