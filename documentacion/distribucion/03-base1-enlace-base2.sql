-- =====================================================================
-- CAFÉ MERCADILLO · BASE 1 · ENLACE CON LA BASE 2
-- Motor: PostgreSQL (proyecto Supabase 1)
-- Orden de ejecución: 3 de 3  (cuando la Base 2 ya existe)
--
-- 1. La Base 1 ve las 9 tablas de la Base 2 como tablas foráneas con
--    el mismo nombre, en el esquema LOGISTICA (transparencia de
--    ubicación: la tienda consulta LOGISTICA.ENTREGA sin saber que
--    vive en otro servidor).
-- 2. Triggers en PEDIDO y USUARIO que aplican, antes de borrar o
--    cambiar la clave, las reglas de las 6 referencias que llegan
--    desde la Base 2. Es el lado padre de la integridad entre bases;
--    el lado hijo está en el script 02, sección 6.
--
-- Cambia todos los valores entre <...> y '...' antes de ejecutar.
-- =====================================================================

create extension if not exists postgres_fdw;

-- ---------------------------------------------------------------------
-- 1. ENLACE A LA BASE 2
-- ---------------------------------------------------------------------
create server BASE2_OPERACIONES
   foreign data wrapper postgres_fdw
   options (host '<host-pooler-base2>.pooler.supabase.com', port '5432', dbname 'postgres');

create user mapping for postgres
   server BASE2_OPERACIONES
   options (user 'enlace_tienda.<ref-proyecto-base2>', password '...');

create schema LOGISTICA;

import foreign schema public
   limit to (repartidor, entrega, estado_entrega, historial_entrega, evidencia_entrega,
             soporte_incidencia, soporte_mensaje, soporte_notificacion, soporte_auditoria_rol)
   from server BASE2_OPERACIONES into LOGISTICA;

-- Las tablas foráneas no heredan los valores por defecto remotos:
-- se repiten aquí para que un INSERT desde la Base 1 no envíe NULL.
-- Los códigos (HIS, EVI, INC, MSJ, NTF, AUD) los pone la Base 2.
alter foreign table LOGISTICA.HISTORIAL_ENTREGA
   alter column HIS_FECHA set default current_date;
alter foreign table LOGISTICA.EVIDENCIA_ENTREGA
   alter column EVI_FECHA set default current_date;
alter foreign table LOGISTICA.SOPORTE_INCIDENCIA
   alter column INC_ESTADO set default 'Abierta',
   alter column INC_CREADA set default now(),
   alter column INC_ACTUALIZADA set default now(),
   alter column INC_ULTIMO_CLIENTE set default now();
alter foreign table LOGISTICA.SOPORTE_MENSAJE
   alter column MSJ_CREADO set default now();
alter foreign table LOGISTICA.SOPORTE_NOTIFICACION
   alter column NTF_CREADA set default now(),
   alter column NTF_ESTADO set default 'pendiente',
   alter column NTF_INTENTOS set default 0,
   alter column NTF_PROXIMO_INTENTO set default now(),
   alter column NTF_ENVIADOS set default '{}';
alter foreign table LOGISTICA.SOPORTE_AUDITORIA_ROL
   alter column AUD_CREADA set default now();

-- El esquema no se expone por la API de Supabase.
revoke all on schema LOGISTICA from public;
revoke all on all tables in schema LOGISTICA from public;
do $$
begin
   if exists (select 1 from pg_roles where rolname = 'anon') then
      execute 'revoke all on schema logistica from anon, authenticated';
      execute 'revoke all on all tables in schema logistica from anon, authenticated';
   end if;
end $$;

-- ---------------------------------------------------------------------
-- 2. INTEGRIDAD ENTRE BASES · LADO PADRE (Base 1)
--
--    Referencia (hija en Base 2 -> padre en Base 1)     Al borrar el padre
--    ENTREGA.PED_CODIGO              -> PEDIDO          restrict
--    REPARTIDOR.USR_CODIGO           -> USUARIO         restrict
--    SOPORTE_AUDITORIA_ROL.AUD_ADMINISTRADOR_AUTH_ID
--                                    -> USUARIO         restrict
--    HISTORIAL_ENTREGA.USR_CODIGO    -> USUARIO         set null
--    SOPORTE_INCIDENCIA.USR_AUTH_ID  -> USUARIO         set null
--    SOPORTE_MENSAJE.MSJ_AUTOR_AUTH_ID -> USUARIO       set null
--
--    Cambiar la clave de un padre que tiene hijos en la Base 2 se
--    rechaza siempre: no hay on update cascade entre bases.
--
--    Los set null se escriben en la Base 2 por la tabla foránea, en
--    la misma transacción: si el borrado local falla, postgres_fdw
--    deshace también la parte remota.
-- ---------------------------------------------------------------------
create or replace function public.TR_PEDIDO_REFERENCIAS_BASE2() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
   if tg_op = 'UPDATE' and new.ped_codigo = old.ped_codigo then
      return new;
   end if;

   if exists (select 1 from logistica.entrega where ped_codigo = old.ped_codigo) then
      raise exception 'Integridad referencial: el pedido % tiene una ENTREGA en la Base 2', old.ped_codigo
            using errcode = '23503';
   end if;

   return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger TR_PEDIDO_REFERENCIAS_BASE2
   before delete or update of PED_CODIGO on PEDIDO
   for each row execute function public.tr_pedido_referencias_base2();

create or replace function public.TR_USUARIO_REFERENCIAS_BASE2() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
   v_cambia_codigo boolean := tg_op = 'UPDATE' and new.usr_codigo is distinct from old.usr_codigo;
   v_cambia_auth   boolean := tg_op = 'UPDATE' and new.usr_auth_id is distinct from old.usr_auth_id;
begin
   if tg_op = 'UPDATE' and not v_cambia_codigo and not v_cambia_auth then
      return new;
   end if;

   -- Referencias por USR_CODIGO
   if tg_op = 'DELETE' or v_cambia_codigo then
      if exists (select 1 from logistica.repartidor where usr_codigo = old.usr_codigo) then
         raise exception 'Integridad referencial: el usuario % es REPARTIDOR en la Base 2', old.usr_codigo
               using errcode = '23503';
      end if;
      if tg_op = 'UPDATE'
         and exists (select 1 from logistica.historial_entrega where usr_codigo = old.usr_codigo) then
         raise exception 'Integridad referencial: el usuario % tiene HISTORIAL_ENTREGA en la Base 2', old.usr_codigo
               using errcode = '23503';
      end if;
   end if;

   -- Referencias por USR_AUTH_ID
   if old.usr_auth_id is not null and (tg_op = 'DELETE' or v_cambia_auth) then
      if exists (select 1 from logistica.soporte_auditoria_rol
                  where aud_administrador_auth_id = old.usr_auth_id) then
         raise exception 'Integridad referencial: el usuario % tiene registros en SOPORTE_AUDITORIA_ROL', old.usr_codigo
               using errcode = '23503';
      end if;
      if tg_op = 'UPDATE'
         and (exists (select 1 from logistica.soporte_incidencia where usr_auth_id = old.usr_auth_id)
              or exists (select 1 from logistica.soporte_mensaje where msj_autor_auth_id = old.usr_auth_id)) then
         raise exception 'Integridad referencial: el usuario % tiene incidencias de soporte en la Base 2', old.usr_codigo
               using errcode = '23503';
      end if;
   end if;

   if tg_op = 'DELETE' then
      update logistica.historial_entrega set usr_codigo = null where usr_codigo = old.usr_codigo;
      if old.usr_auth_id is not null then
         update logistica.soporte_incidencia set usr_auth_id = null where usr_auth_id = old.usr_auth_id;
         update logistica.soporte_mensaje set msj_autor_auth_id = null where msj_autor_auth_id = old.usr_auth_id;
      end if;
      return old;
   end if;

   return new;
end;
$$;

create trigger TR_USUARIO_REFERENCIAS_BASE2
   before delete or update of USR_CODIGO, USR_AUTH_ID on USUARIO
   for each row execute function public.tr_usuario_referencias_base2();

-- Estas funciones solo las disparan los triggers.
revoke execute on function public.tr_pedido_referencias_base2() from public;
revoke execute on function public.tr_usuario_referencias_base2() from public;

-- ---------------------------------------------------------------------
-- 3. VERIFICACIÓN
-- ---------------------------------------------------------------------
-- select count(*) from logistica.entrega;
-- delete from pedido where ped_codigo = '<pedido con entrega>';  -- debe fallar con 23503
