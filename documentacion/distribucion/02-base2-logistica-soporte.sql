-- =====================================================================
-- CAFÉ MERCADILLO · BASE 2 · LOGÍSTICA Y SOPORTE (+ RÉPLICAS)
-- Motor: PostgreSQL (proyecto Supabase 2)
-- Orden de ejecución: 2 de 3  (después de 01-base1-tienda.sql)
--
-- Dominio: operación y postventa. Contiene:
--   public : 9 tablas propias
--            Logística : REPARTIDOR, ENTREGA, ESTADO_ENTREGA,
--                        HISTORIAL_ENTREGA, EVIDENCIA_ENTREGA
--            Soporte   : SOPORTE_INCIDENCIA, SOPORTE_MENSAJE,
--                        SOPORTE_NOTIFICACION, SOPORTE_AUDITORIA_ROL
--   tienda : tablas foráneas que apuntan a la Base 1 (el "DB Link")
--   repl   : 13 réplicas de solo lectura de la Base 1
--
-- Equivalencias con el Taller 6.3 (Oracle):
--   DB Link                 -> postgres_fdw (server + user mapping)
--   Procedimiento con MERGE -> repl.SP_SINCRONIZAR (PL/pgSQL + MERGE)
--   DBMS_SCHEDULER          -> pg_cron, cada minuto
--
-- Cambia todos los valores entre <...> y '...' antes de ejecutar.
-- Las contraseñas nunca se suben al repositorio.
-- =====================================================================

create extension if not exists postgres_fdw;
-- En Supabase, pg_cron también se activa en Database > Extensions.
create extension if not exists pg_cron;

-- ---------------------------------------------------------------------
-- 1. ENLACE A LA BASE 1 (equivalente al DB Link de Oracle)
--    Se usa el session pooler de Supabase (puerto 5432), porque la
--    conexión directa solo funciona por IPv6.
-- ---------------------------------------------------------------------
create server BASE1_TIENDA
   foreign data wrapper postgres_fdw
   options (host '<host-pooler-base1>.pooler.supabase.com', port '5432', dbname 'postgres');

create user mapping for postgres
   server BASE1_TIENDA
   options (user 'replicador.<ref-proyecto-base1>', password '...');

create schema TIENDA;

import foreign schema public
   limit to (categoria, unidad_medida, producto, presentacion, descuento, metodo_pago,
             direccion, pedido, detalle_pedido, orden_cobro, pago, resena)
   from server BASE1_TIENDA into TIENDA;

-- USUARIO se declara a mano para dejar fuera USR_PASSWORD_HASH.
create foreign table TIENDA.USUARIO (
   USR_CODIGO           VARCHAR(10)    not null,
   USR_NOMBRE           VARCHAR(100),
   USR_APELLIDO         VARCHAR(100),
   USR_CORREO           VARCHAR(254)   not null,
   USR_TELEFONO         VARCHAR(10),
   USR_FECHA_REGISTRO   DATE           not null,
   USR_ESTADO           VARCHAR(1)     not null,
   USR_AUTH_ID          UUID
) server BASE1_TIENDA options (schema_name 'public', table_name 'usuario');

-- ---------------------------------------------------------------------
-- 2. RÉPLICAS DE LA BASE 1 (esquema REPL, solo lectura)
--    Mismas columnas y claves primarias que en la Base 1, y las
--    mismas claves foráneas entre ellas, para que la integridad
--    referencial de la tienda también se vea aquí.
--    Las FK son DEFERRABLE: se revisan al final de cada
--    sincronización, cuando todas las tablas ya están al día.
-- ---------------------------------------------------------------------
create schema REPL;

create table REPL.CATEGORIA (
   CAT_CODIGO           VARCHAR(3)     not null,
   CAT_NOMBRE           VARCHAR(100)   not null,
   CAT_DESCRIPCION      VARCHAR(250)   not null,
   CAT_ESTADO           VARCHAR(1)     not null,
   constraint PK_R_CATEGORIA primary key (CAT_CODIGO)
);

create table REPL.UNIDAD_MEDIDA (
   UNM_CODIGO           VARCHAR(5)     not null,
   UNM_NOMBRE           VARCHAR(40)    not null,
   UNM_ABREVIATURA      VARCHAR(10)    not null,
   UNM_TIPO             VARCHAR(15)    not null,
   constraint PK_R_UNIDAD_MEDIDA primary key (UNM_CODIGO)
);

create table REPL.PRODUCTO (
   PRD_CODIGO           VARCHAR(8)     not null,
   CAT_CODIGO           VARCHAR(3)     not null,
   PRD_NOMBRE           VARCHAR(100)   not null,
   PRD_DESCRIPCION      VARCHAR(1000)  not null,
   PRD_IMAGEN_URL       VARCHAR(500)   not null,
   PRD_IVA_PORCENTAJE   NUMERIC(5,2)   not null,
   PRD_ESTADO           VARCHAR(1)     not null,
   constraint PK_R_PRODUCTO primary key (PRD_CODIGO)
);

create table REPL.PRESENTACION (
   PRD_CODIGO           VARCHAR(8)     not null,
   PRE_CODIGO           VARCHAR(8)     not null,
   UNM_CODIGO           VARCHAR(5)     not null,
   PRE_NOMBRE           VARCHAR(60),
   PRE_CANTIDAD         NUMERIC(10,3),
   PRE_MOLIENDA         VARCHAR(20),
   PRE_PRECIO           NUMERIC(10,2),
   PRE_STOCK            NUMERIC(7),
   PRE_ESTADO           VARCHAR(1)     not null,
   PRE_IMAGEN_URL       VARCHAR(500),
   constraint PK_R_PRESENTACION primary key (PRE_CODIGO)
);

create table REPL.DESCUENTO (
   DES_CODIGO           NUMERIC(10)    not null,
   DES_NOMBRE           VARCHAR(100)   not null,
   DES_CUPON            VARCHAR(30)    not null,
   DES_TIPO             VARCHAR(15)    not null,
   DES_VALOR            NUMERIC(10,2)  not null,
   DES_FECHA_INICIO     DATE           not null,
   DES_FECHA_FIN        DATE           not null,
   DES_ESTADO           VARCHAR(1)     not null,
   constraint PK_R_DESCUENTO primary key (DES_CODIGO)
);

create table REPL.METODO_PAGO (
   MET_CODIGO           VARCHAR(10)    not null,
   MET_NOMBRE           VARCHAR(50)    not null,
   MET_DESCRIPCION      VARCHAR(250)   not null,
   MET_ESTADO           VARCHAR(1)     not null,
   constraint PK_R_METODO_PAGO primary key (MET_CODIGO)
);

-- Sin USR_PASSWORD_HASH: la contraseña nunca sale de la Base 1.
create table REPL.USUARIO (
   USR_CODIGO           VARCHAR(10)    not null,
   USR_NOMBRE           VARCHAR(100),
   USR_APELLIDO         VARCHAR(100),
   USR_CORREO           VARCHAR(254)   not null,
   USR_TELEFONO         VARCHAR(10),
   USR_FECHA_REGISTRO   DATE           not null,
   USR_ESTADO           VARCHAR(1)     not null,
   USR_AUTH_ID          UUID,
   constraint PK_R_USUARIO primary key (USR_CODIGO),
   constraint UQ_R_USR_AUTH_ID unique (USR_AUTH_ID) deferrable initially deferred
);

create table REPL.DIRECCION (
   DIR_CODIGO           VARCHAR(10)    not null,
   USR_CODIGO           VARCHAR(10)    not null,
   DIR_PROVINCIA        VARCHAR(35)    not null,
   DIR_CIUDAD           VARCHAR(35)    not null,
   DIR_CALLE_PRINCIPAL  VARCHAR(120)   not null,
   DIR_CALLE_SECUNDARIA VARCHAR(120),
   DIR_NUMERO           VARCHAR(20),
   DIR_REFERENCIA       VARCHAR(60),
   DIR_PREDETERMINADA   BOOLEAN        not null,
   constraint PK_R_DIRECCION primary key (DIR_CODIGO)
);

create table REPL.PEDIDO (
   PED_CODIGO           VARCHAR(20)    not null,
   USR_CODIGO           VARCHAR(10)    not null,
   CAR_CODIGO           VARCHAR(20),   -- CARRITO no se replica: columna sin FK
   DES_CODIGO           NUMERIC(10),
   DIR_CODIGO           VARCHAR(10)    not null,
   PED_FECHA            DATE           not null,
   PED_ESTADO           VARCHAR(20)    not null,
   PED_SUBTOTAL         NUMERIC(12,2)  not null,
   PED_IVA              NUMERIC(12,2)  not null,
   PED_COSTO_ENVIO      NUMERIC(10,2)  not null,
   PED_TOTAL            NUMERIC(12,2)  not null,
   PED_RESUMEN          JSONB,
   PED_SOLICITUD        UUID,
   constraint PK_R_PEDIDO primary key (PED_CODIGO)
);

create table REPL.DETALLE_PEDIDO (
   PRE_CODIGO           VARCHAR(8)     not null,
   PED_CODIGO           VARCHAR(20)    not null,
   DES_CODIGO           NUMERIC(10),
   DPE_DESCRIPCION      VARCHAR(160)   not null,
   DPE_CANTIDAD         NUMERIC(5)     not null,
   DPE_PRECIO_UNITARIO  NUMERIC(10,2)  not null,
   constraint PK_R_DETALLE_PEDIDO primary key (PRE_CODIGO, PED_CODIGO)
);

create table REPL.ORDEN_COBRO (
   ORC_CODIGO            VARCHAR(20)   not null,
   PED_CODIGO            VARCHAR(20)   not null,
   ORC_FECHA_EMISION     DATE          not null,
   ORC_FECHA_VENCIMIENTO DATE          not null,
   ORC_MONTO             NUMERIC(10,2) not null,
   ORC_ESTADO            VARCHAR(15)   not null,
   constraint PK_R_ORDEN_COBRO primary key (ORC_CODIGO)
);

create table REPL.PAGO (
   PAG_CODIGO             VARCHAR(20)   not null,
   ORC_CODIGO             VARCHAR(20)   not null,
   MET_CODIGO             VARCHAR(10)   not null,
   PAG_FECHA              DATE          not null,
   PAG_MONTO              NUMERIC(10,2) not null,
   PAG_REFERENCIA         VARCHAR(100),
   PAG_ESTADO             VARCHAR(15)   not null,
   PAG_FECHA_CONFIRMACION DATE,
   PAG_CODIGO_ERROR       VARCHAR(30),
   constraint PK_R_PAGO primary key (PAG_CODIGO)
);

create table REPL.RESENA (
   RES_CODIGO           NUMERIC(10)    not null,
   USR_CODIGO           VARCHAR(10)    not null,
   PRD_CODIGO           VARCHAR(8)     not null,
   RES_CALIFICACION     NUMERIC(1)     not null,
   RES_COMENTARIO       VARCHAR(500)   not null,
   RES_FECHA            DATE           not null,
   constraint PK_R_RESENA primary key (RES_CODIGO)
);

-- Integridad referencial de la Base 1 entre las réplicas (15 FK).
alter table REPL.PRODUCTO
   add constraint FK_R_PRD_CATEGORIA foreign key (CAT_CODIGO)
      references REPL.CATEGORIA (CAT_CODIGO) deferrable initially deferred;

alter table REPL.PRESENTACION
   add constraint FK_R_PRE_PRODUCTO foreign key (PRD_CODIGO)
      references REPL.PRODUCTO (PRD_CODIGO) deferrable initially deferred,
   add constraint FK_R_PRE_UNIDAD foreign key (UNM_CODIGO)
      references REPL.UNIDAD_MEDIDA (UNM_CODIGO) deferrable initially deferred;

alter table REPL.DIRECCION
   add constraint FK_R_DIR_USUARIO foreign key (USR_CODIGO)
      references REPL.USUARIO (USR_CODIGO) deferrable initially deferred;

alter table REPL.PEDIDO
   add constraint FK_R_PED_USUARIO foreign key (USR_CODIGO)
      references REPL.USUARIO (USR_CODIGO) deferrable initially deferred,
   add constraint FK_R_PED_DESCUENTO foreign key (DES_CODIGO)
      references REPL.DESCUENTO (DES_CODIGO) deferrable initially deferred,
   add constraint FK_R_PED_DIRECCION foreign key (DIR_CODIGO)
      references REPL.DIRECCION (DIR_CODIGO) deferrable initially deferred;

alter table REPL.DETALLE_PEDIDO
   add constraint FK_R_DPE_PEDIDO foreign key (PED_CODIGO)
      references REPL.PEDIDO (PED_CODIGO) deferrable initially deferred,
   add constraint FK_R_DPE_PRESENTACION foreign key (PRE_CODIGO)
      references REPL.PRESENTACION (PRE_CODIGO) deferrable initially deferred,
   add constraint FK_R_DPE_DESCUENTO foreign key (DES_CODIGO)
      references REPL.DESCUENTO (DES_CODIGO) deferrable initially deferred;

alter table REPL.ORDEN_COBRO
   add constraint FK_R_ORC_PEDIDO foreign key (PED_CODIGO)
      references REPL.PEDIDO (PED_CODIGO) deferrable initially deferred;

alter table REPL.PAGO
   add constraint FK_R_PAG_ORDEN_COBRO foreign key (ORC_CODIGO)
      references REPL.ORDEN_COBRO (ORC_CODIGO) deferrable initially deferred,
   add constraint FK_R_PAG_METODO_PAGO foreign key (MET_CODIGO)
      references REPL.METODO_PAGO (MET_CODIGO) deferrable initially deferred;

alter table REPL.RESENA
   add constraint FK_R_RES_USUARIO foreign key (USR_CODIGO)
      references REPL.USUARIO (USR_CODIGO) deferrable initially deferred,
   add constraint FK_R_RES_PRODUCTO foreign key (PRD_CODIGO)
      references REPL.PRODUCTO (PRD_CODIGO) deferrable initially deferred;

create index R_PRD_CAT_FK on REPL.PRODUCTO (CAT_CODIGO);
create index R_PRE_PRD_FK on REPL.PRESENTACION (PRD_CODIGO);
create index R_DIR_USR_FK on REPL.DIRECCION (USR_CODIGO);
create index R_PED_USR_FK on REPL.PEDIDO (USR_CODIGO);
create index R_PED_FECHA  on REPL.PEDIDO (PED_FECHA);
create index R_DPE_PED_FK on REPL.DETALLE_PEDIDO (PED_CODIGO);
create index R_ORC_PED_FK on REPL.ORDEN_COBRO (PED_CODIGO);
create index R_PAG_ORC_FK on REPL.PAGO (ORC_CODIGO);
create index R_RES_PRD_FK on REPL.RESENA (PRD_CODIGO);

-- Bitácora de cada sincronización (filas fusionadas y borradas, o el error).
create table REPL.BITACORA_SINCRONIZACION (
   BIT_CODIGO           BIGINT         generated always as identity,
   BIT_INICIO           TIMESTAMPTZ    not null,
   BIT_FIN              TIMESTAMPTZ    not null,
   BIT_DETALLE          JSONB          not null default '{}',
   BIT_ERROR            TEXT,
   constraint PK_R_BITACORA primary key (BIT_CODIGO)
);

-- ---------------------------------------------------------------------
-- 3. TABLAS PROPIAS · LOGÍSTICA
--    Sus códigos se generan aquí, en la Base 2.
-- ---------------------------------------------------------------------
create table REPARTIDOR (
   REP_CODIGO           VARCHAR(10)    not null,
   USR_CODIGO           VARCHAR(10)    not null,   -- -> USUARIO (Base 1), por trigger
   REP_TIPO_VEHICULO    VARCHAR(30)    not null,
   REP_PLACA            VARCHAR(15)    not null,
   constraint PK_REPARTIDOR primary key (REP_CODIGO),
   constraint UQ_REP_USUARIO unique (USR_CODIGO),
   constraint UQ_REP_PLACA unique (REP_PLACA)
);

create table ESTADO_ENTREGA (
   EST_CODIGO           NUMERIC(10)    not null,
   EST_DESCRIPCION      VARCHAR(30)    not null,
   constraint PK_ESTADO_ENTREGA primary key (EST_CODIGO),
   constraint UQ_EST_DESCRIPCION unique (EST_DESCRIPCION)
);

create table ENTREGA (
   ENT_CODIGO           VARCHAR(20)    not null,
   PED_CODIGO           VARCHAR(20)    not null,   -- -> PEDIDO (Base 1), por trigger
   REP_CODIGO           VARCHAR(10)    not null,
   ENT_RECEPTOR         VARCHAR(100)   not null,
   ENT_TELEFONO         VARCHAR(10)    not null,
   ENT_FECHA_ENTREGA    DATE           null,
   ENT_OBSERVACION      VARCHAR(500)   null,
   constraint PK_ENTREGA primary key (ENT_CODIGO),
   constraint UQ_ENT_PEDIDO unique (PED_CODIGO),   -- un pedido, una entrega
   constraint CKC_ENT_TELEFONO check (ENT_TELEFONO ~ '^[0-9]{10}$')
);

create table HISTORIAL_ENTREGA (
   HIS_CODIGO           INTEGER        generated by default as identity,
   USR_CODIGO           VARCHAR(10)    null,       -- -> USUARIO (Base 1), por trigger
   ENT_CODIGO           VARCHAR(20)    not null,
   EST_CODIGO           NUMERIC(10)    not null,
   HIS_FECHA            DATE           not null default current_date,
   HIS_OBSERVACION      VARCHAR(500)   not null,
   constraint PK_HISTORIAL_ENTREGA primary key (HIS_CODIGO)
);

create table EVIDENCIA_ENTREGA (
   EVI_CODIGO           INTEGER        generated by default as identity,
   HIS_CODIGO           INTEGER        not null,
   EVI_IMAGEN_URL       VARCHAR(500)   null,
   EVI_FECHA            DATE           null default current_date,
   EVI_DESCRIPCION      VARCHAR(500)   null,
   constraint PK_EVIDENCIA_ENTREGA primary key (EVI_CODIGO)
);

-- ---------------------------------------------------------------------
-- 4. TABLAS PROPIAS · SOPORTE
-- ---------------------------------------------------------------------
create table SOPORTE_INCIDENCIA (
   INC_CODIGO           BIGINT         generated by default as identity,
   INC_SOLICITUD        UUID           not null,
   USR_AUTH_ID          UUID           null,       -- -> USUARIO.USR_AUTH_ID (Base 1), por trigger
   INC_TOKEN_HASH       BYTEA          not null,
   INC_NOMBRE           VARCHAR(150)   not null,
   INC_CORREO           VARCHAR(254)   not null,
   INC_ASUNTO           VARCHAR(150)   not null,
   INC_CATEGORIA        VARCHAR(20)    not null,
   INC_ESTADO           VARCHAR(30)    not null default 'Abierta',
   INC_CREADA           TIMESTAMPTZ    not null default now(),
   INC_ACTUALIZADA      TIMESTAMPTZ    not null default now(),
   INC_ULTIMO_CLIENTE   TIMESTAMPTZ    not null default now(),
   INC_ULTIMO_SOPORTE   TIMESTAMPTZ    null,
   INC_LEIDO_CLIENTE    TIMESTAMPTZ    null,
   INC_LEIDO_SOPORTE    TIMESTAMPTZ    null,
   constraint PK_SOPORTE_INCIDENCIA primary key (INC_CODIGO),
   constraint UQ_INC_SOLICITUD unique (INC_SOLICITUD),
   constraint CKC_INC_CATEGORIA check (INC_CATEGORIA in ('Compras','Envíos','Pagos','Cuenta','Otro')),
   constraint CKC_INC_ESTADO check (INC_ESTADO in ('Abierta','En atención','Esperando al usuario','Resuelta'))
);

create table SOPORTE_MENSAJE (
   MSJ_CODIGO           BIGINT         generated by default as identity,
   INC_CODIGO           BIGINT         not null,
   MSJ_SOLICITUD        UUID           not null,
   MSJ_AUTOR_AUTH_ID    UUID           null,       -- -> USUARIO.USR_AUTH_ID (Base 1), por trigger
   MSJ_AUTOR            VARCHAR(10)    not null,
   MSJ_TEXTO            VARCHAR(2000)  not null,
   MSJ_CREADO           TIMESTAMPTZ    not null default now(),
   constraint PK_SOPORTE_MENSAJE primary key (MSJ_CODIGO),
   constraint UQ_MSJ_SOLICITUD unique (MSJ_SOLICITUD),
   constraint CKC_MSJ_AUTOR check (MSJ_AUTOR in ('Cliente','Soporte','Sistema'))
);

create table SOPORTE_NOTIFICACION (
   NTF_CODIGO           BIGINT         generated by default as identity,
   INC_CODIGO           BIGINT         not null,
   NTF_AUDIENCIA        VARCHAR(10)    not null,
   NTF_CREADA           TIMESTAMPTZ    not null default now(),
   NTF_ESTADO           VARCHAR(15)    not null default 'pendiente',
   NTF_INTENTOS         INTEGER        not null default 0,
   NTF_PROXIMO_INTENTO  TIMESTAMPTZ    not null default now(),
   NTF_BLOQUEO          UUID           null,
   NTF_ENVIADOS         TEXT[]         not null default '{}',
   NTF_ERROR            VARCHAR(500)   null,
   constraint PK_SOPORTE_NOTIFICACION primary key (NTF_CODIGO),
   constraint CKC_NTF_AUDIENCIA check (NTF_AUDIENCIA in ('soporte','cliente')),
   constraint CKC_NTF_ESTADO check (NTF_ESTADO in ('pendiente','procesando','enviada','fallida'))
);

create table SOPORTE_AUDITORIA_ROL (
   AUD_CODIGO                BIGINT       generated by default as identity,
   AUD_ADMINISTRADOR_AUTH_ID UUID         not null, -- -> USUARIO.USR_AUTH_ID (Base 1), por trigger
   AUD_USUARIO               VARCHAR(254) not null,
   AUD_ROL                   VARCHAR(30)  not null,
   AUD_CONCEDIDO             BOOLEAN      not null,
   AUD_CREADA                TIMESTAMPTZ  not null default now(),
   constraint PK_SOPORTE_AUDITORIA_ROL primary key (AUD_CODIGO)
);

-- ---------------------------------------------------------------------
-- 5. INTEGRIDAD REFERENCIAL LOCAL (6 FK dentro de la Base 2)
-- ---------------------------------------------------------------------
alter table ENTREGA
   add constraint FK_ENT_REPARTIDOR foreign key (REP_CODIGO)
      references REPARTIDOR (REP_CODIGO) on delete restrict on update cascade;

alter table HISTORIAL_ENTREGA
   add constraint FK_HIS_ENTREGA foreign key (ENT_CODIGO)
      references ENTREGA (ENT_CODIGO) on delete cascade on update cascade,
   add constraint FK_HIS_ESTADO foreign key (EST_CODIGO)
      references ESTADO_ENTREGA (EST_CODIGO) on delete restrict on update cascade;

alter table EVIDENCIA_ENTREGA
   add constraint FK_EVI_HISTORIAL foreign key (HIS_CODIGO)
      references HISTORIAL_ENTREGA (HIS_CODIGO) on delete cascade;

alter table SOPORTE_MENSAJE
   add constraint FK_MSJ_INCIDENCIA foreign key (INC_CODIGO)
      references SOPORTE_INCIDENCIA (INC_CODIGO) on delete cascade;

alter table SOPORTE_NOTIFICACION
   add constraint FK_NTF_INCIDENCIA foreign key (INC_CODIGO)
      references SOPORTE_INCIDENCIA (INC_CODIGO) on delete cascade;

create index ENT_REP_FK on ENTREGA (REP_CODIGO);
create index HIS_ENT_FK on HISTORIAL_ENTREGA (ENT_CODIGO);
create index HIS_EST_FK on HISTORIAL_ENTREGA (EST_CODIGO);
create index HIS_USR_FK on HISTORIAL_ENTREGA (USR_CODIGO);
create index EVI_HIS_FK on EVIDENCIA_ENTREGA (HIS_CODIGO);
create index INC_USR_FK on SOPORTE_INCIDENCIA (USR_AUTH_ID);
create index MSJ_INC_FK on SOPORTE_MENSAJE (INC_CODIGO);
create index MSJ_AUT_FK on SOPORTE_MENSAJE (MSJ_AUTOR_AUTH_ID);
create index NTF_INC_FK on SOPORTE_NOTIFICACION (INC_CODIGO);
create index AUD_ADM_FK on SOPORTE_AUDITORIA_ROL (AUD_ADMINISTRADOR_AUTH_ID);

-- Códigos generados en la Base 2.
-- Cuando la Base 1 inserta por una tabla foránea, postgres_fdw envía
-- NULL en las columnas que no se escriben (no usa los valores por
-- defecto remotos). Este trigger toma el siguiente número de la
-- secuencia de la columna identity si el código llega vacío.
create or replace function public.TR_ASIGNAR_CODIGO() returns trigger
language plpgsql as $$
declare
   v_columna text := tg_argv[0];
begin
   if to_jsonb(new) ->> v_columna is null then
      new := jsonb_populate_record(new, jsonb_build_object(v_columna,
                nextval(pg_get_serial_sequence(tg_table_schema || '.' || tg_table_name, v_columna))));
   end if;
   return new;
end;
$$;

create trigger TR_CODIGO_HISTORIAL before insert on HISTORIAL_ENTREGA
   for each row execute function public.tr_asignar_codigo('his_codigo');
create trigger TR_CODIGO_EVIDENCIA before insert on EVIDENCIA_ENTREGA
   for each row execute function public.tr_asignar_codigo('evi_codigo');
create trigger TR_CODIGO_INCIDENCIA before insert on SOPORTE_INCIDENCIA
   for each row execute function public.tr_asignar_codigo('inc_codigo');
create trigger TR_CODIGO_MENSAJE before insert on SOPORTE_MENSAJE
   for each row execute function public.tr_asignar_codigo('msj_codigo');
create trigger TR_CODIGO_NOTIFICACION before insert on SOPORTE_NOTIFICACION
   for each row execute function public.tr_asignar_codigo('ntf_codigo');
create trigger TR_CODIGO_AUDITORIA before insert on SOPORTE_AUDITORIA_ROL
   for each row execute function public.tr_asignar_codigo('aud_codigo');

-- ---------------------------------------------------------------------
-- 6. INTEGRIDAD REFERENCIAL ENTRE BASES (6 referencias a la Base 1)
--    PostgreSQL no permite una FOREIGN KEY hacia otra base, así que
--    cada referencia se valida con un trigger, como en el modelo
--    Oracle.
--
--    Lado hijo (insertar o cambiar la columna en la Base 2):
--      1. Se busca el padre en la réplica local (rápido).
--      2. Si no está, puede ser un registro nuevo que aún no se
--         replica (la réplica va hasta un minuto atrás): se pregunta
--         a la Base 1 por la tabla foránea.
--      3. Si tampoco está, se rechaza con el código 23503, el mismo
--         de una violación de FOREIGN KEY.
--
--    Lado padre (borrar en la réplica): sección 7.
-- ---------------------------------------------------------------------
create or replace function public.FN_VALIDAR_REFERENCIA_BASE1(
   p_tabla text, p_columna text, p_valor anyelement)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
   v_existe boolean;
begin
   if p_valor is null then
      return;
   end if;

   execute format('select exists (select 1 from repl.%I where %I = $1)', p_tabla, p_columna)
      into v_existe using p_valor;

   if not v_existe then
      execute format('select exists (select 1 from tienda.%I where %I = $1)', p_tabla, p_columna)
         into v_existe using p_valor;
   end if;

   if not v_existe then
      raise exception 'Integridad referencial: % = % no existe en % (Base 1)',
            upper(p_columna), p_valor, upper(p_tabla)
            using errcode = '23503';
   end if;
end;
$$;

-- 6.1 ENTREGA.PED_CODIGO -> PEDIDO
create or replace function public.TR_ENTREGA_PEDIDO() returns trigger
language plpgsql as $$
begin
   perform public.fn_validar_referencia_base1('pedido', 'ped_codigo', new.ped_codigo);
   return new;
end;
$$;
create trigger TR_ENTREGA_PEDIDO
   before insert or update of PED_CODIGO on ENTREGA
   for each row execute function public.tr_entrega_pedido();

-- 6.2 REPARTIDOR.USR_CODIGO -> USUARIO
create or replace function public.TR_REPARTIDOR_USUARIO() returns trigger
language plpgsql as $$
begin
   perform public.fn_validar_referencia_base1('usuario', 'usr_codigo', new.usr_codigo);
   return new;
end;
$$;
create trigger TR_REPARTIDOR_USUARIO
   before insert or update of USR_CODIGO on REPARTIDOR
   for each row execute function public.tr_repartidor_usuario();

-- 6.3 HISTORIAL_ENTREGA.USR_CODIGO -> USUARIO
create or replace function public.TR_HISTORIAL_USUARIO() returns trigger
language plpgsql as $$
begin
   perform public.fn_validar_referencia_base1('usuario', 'usr_codigo', new.usr_codigo);
   return new;
end;
$$;
create trigger TR_HISTORIAL_USUARIO
   before insert or update of USR_CODIGO on HISTORIAL_ENTREGA
   for each row execute function public.tr_historial_usuario();

-- 6.4 SOPORTE_INCIDENCIA.USR_AUTH_ID -> USUARIO.USR_AUTH_ID
create or replace function public.TR_INCIDENCIA_USUARIO() returns trigger
language plpgsql as $$
begin
   perform public.fn_validar_referencia_base1('usuario', 'usr_auth_id', new.usr_auth_id);
   return new;
end;
$$;
create trigger TR_INCIDENCIA_USUARIO
   before insert or update of USR_AUTH_ID on SOPORTE_INCIDENCIA
   for each row execute function public.tr_incidencia_usuario();

-- 6.5 SOPORTE_MENSAJE.MSJ_AUTOR_AUTH_ID -> USUARIO.USR_AUTH_ID
create or replace function public.TR_MENSAJE_USUARIO() returns trigger
language plpgsql as $$
begin
   perform public.fn_validar_referencia_base1('usuario', 'usr_auth_id', new.msj_autor_auth_id);
   return new;
end;
$$;
create trigger TR_MENSAJE_USUARIO
   before insert or update of MSJ_AUTOR_AUTH_ID on SOPORTE_MENSAJE
   for each row execute function public.tr_mensaje_usuario();

-- 6.6 SOPORTE_AUDITORIA_ROL.AUD_ADMINISTRADOR_AUTH_ID -> USUARIO.USR_AUTH_ID
create or replace function public.TR_AUDITORIA_USUARIO() returns trigger
language plpgsql as $$
begin
   perform public.fn_validar_referencia_base1('usuario', 'usr_auth_id', new.aud_administrador_auth_id);
   return new;
end;
$$;
create trigger TR_AUDITORIA_USUARIO
   before insert or update of AUD_ADMINISTRADOR_AUTH_ID on SOPORTE_AUDITORIA_ROL
   for each row execute function public.tr_auditoria_usuario();

-- ---------------------------------------------------------------------
-- 7. REGLAS DEL LADO PADRE EN LAS RÉPLICAS
--    Si un PEDIDO o un USUARIO desaparece de la Base 1, la
--    sincronización lo borra de la réplica y aquí se aplica la regla
--    de cada referencia:
--      ENTREGA -> PEDIDO                   restrict (se rechaza)
--      REPARTIDOR -> USUARIO               restrict
--      SOPORTE_AUDITORIA_ROL -> USUARIO    restrict
--      HISTORIAL_ENTREGA -> USUARIO        set null
--      SOPORTE_INCIDENCIA -> USUARIO       set null (la incidencia se conserva)
--      SOPORTE_MENSAJE -> USUARIO          set null
--    El script 03 aplica las mismas reglas en la Base 1, antes del
--    borrado, así que en la práctica este trigger es la segunda
--    barrera.
-- ---------------------------------------------------------------------
create or replace function REPL.TR_PEDIDO_BORRADO() returns trigger
language plpgsql as $$
begin
   if exists (select 1 from public.entrega where ped_codigo = old.ped_codigo) then
      raise exception 'Integridad referencial: el pedido % tiene una ENTREGA en la Base 2', old.ped_codigo
            using errcode = '23503';
   end if;
   return old;
end;
$$;
create trigger TR_PEDIDO_BORRADO
   before delete on REPL.PEDIDO
   for each row execute function repl.tr_pedido_borrado();

create or replace function REPL.TR_USUARIO_BORRADO() returns trigger
language plpgsql as $$
begin
   if exists (select 1 from public.repartidor where usr_codigo = old.usr_codigo) then
      raise exception 'Integridad referencial: el usuario % es REPARTIDOR en la Base 2', old.usr_codigo
            using errcode = '23503';
   end if;
   if old.usr_auth_id is not null
      and exists (select 1 from public.soporte_auditoria_rol where aud_administrador_auth_id = old.usr_auth_id) then
      raise exception 'Integridad referencial: el usuario % tiene registros en SOPORTE_AUDITORIA_ROL', old.usr_codigo
            using errcode = '23503';
   end if;

   update public.historial_entrega set usr_codigo = null where usr_codigo = old.usr_codigo;
   if old.usr_auth_id is not null then
      update public.soporte_incidencia set usr_auth_id = null where usr_auth_id = old.usr_auth_id;
      update public.soporte_mensaje set msj_autor_auth_id = null where msj_autor_auth_id = old.usr_auth_id;
   end if;
   return old;
end;
$$;
create trigger TR_USUARIO_BORRADO
   before delete on REPL.USUARIO
   for each row execute function repl.tr_usuario_borrado();

-- ---------------------------------------------------------------------
-- 8. RÉPLICAS DE SOLO LECTURA
--    Solo la sincronización puede escribir en REPL: marca la
--    transacción con repl.sincronizando = 'on'. Cualquier otro
--    INSERT, UPDATE, DELETE o TRUNCATE se rechaza.
-- ---------------------------------------------------------------------
create or replace function REPL.TR_SOLO_LECTURA() returns trigger
language plpgsql as $$
begin
   if coalesce(current_setting('repl.sincronizando', true), '') <> 'on' then
      raise exception 'REPL.% es una réplica de solo lectura de la Base 1; los cambios se hacen en la Base 1',
            upper(tg_table_name)
            using errcode = '42501';
   end if;
   return null;
end;
$$;

do $$
declare v_tabla text;
begin
   foreach v_tabla in array array[
      'categoria','unidad_medida','producto','presentacion','descuento','metodo_pago',
      'usuario','direccion','pedido','detalle_pedido','orden_cobro','pago','resena']
   loop
      execute format(
         'create trigger tr_solo_lectura before insert or update or delete or truncate on repl.%I
             for each statement execute function repl.tr_solo_lectura()', v_tabla);
   end loop;
end $$;

-- ---------------------------------------------------------------------
-- 9. SINCRONIZACIÓN (equivalente al procedimiento MERGE del taller)
--    Para cada tabla:
--      FN_FUSIONAR_TABLA : MERGE desde TIENDA.<tabla> hacia REPL.<tabla>
--                          (inserta lo nuevo, actualiza lo que cambió)
--      FN_DEPURAR_TABLA  : borra de REPL lo que ya no existe en la Base 1
--    Las columnas y la clave primaria se leen del catálogo, así que
--    sirven para las 13 tablas sin repetir el código.
-- ---------------------------------------------------------------------
create or replace function REPL.FN_COLUMNAS(p_tabla text,
   out o_columnas text, out o_origen text, out o_destino text,
   out o_asignar text, out o_union_pk text)
language sql stable as $$
   select string_agg(quote_ident(a.attname), ', ' order by a.attnum),
          string_agg('s.' || quote_ident(a.attname), ', ' order by a.attnum),
          string_agg('t.' || quote_ident(a.attname), ', ' order by a.attnum),
          string_agg(format('%1$I = s.%1$I', a.attname), ', ' order by a.attnum),
          (select string_agg(format('t.%1$I = s.%1$I', k.attname), ' and ')
             from pg_index i
             join pg_attribute k on k.attrelid = i.indrelid and k.attnum = any (i.indkey)
            where i.indrelid = format('repl.%I', p_tabla)::regclass and i.indisprimary)
     from pg_attribute a
    where a.attrelid = format('repl.%I', p_tabla)::regclass
      and a.attnum > 0 and not a.attisdropped;
$$;

create or replace function REPL.FN_FUSIONAR_TABLA(p_tabla text) returns bigint
language plpgsql as $$
declare
   c record;
   v_filas bigint;
begin
   select * into c from repl.fn_columnas(p_tabla);
   execute format(
      'merge into repl.%1$I t
       using (select %2$s from tienda.%1$I) s
          on %3$s
       when matched and (%4$s) is distinct from (%5$s) then
          update set %6$s
       when not matched then
          insert (%2$s) values (%5$s)',
      p_tabla, c.o_columnas, c.o_union_pk, c.o_destino, c.o_origen, c.o_asignar);
   get diagnostics v_filas = row_count;
   return v_filas;
end;
$$;

create or replace function REPL.FN_DEPURAR_TABLA(p_tabla text) returns bigint
language plpgsql as $$
declare
   c record;
   v_filas bigint;
begin
   select * into c from repl.fn_columnas(p_tabla);
   execute format(
      'delete from repl.%1$I t
        where not exists (select 1 from tienda.%1$I s where %2$s)',
      p_tabla, c.o_union_pk);
   get diagnostics v_filas = row_count;
   return v_filas;
end;
$$;

create or replace procedure REPL.SP_SINCRONIZAR()
language plpgsql as $$
declare
   -- Padres primero: así cada hijo encuentra a su padre al insertarse.
   v_orden   text[] := array[
      'categoria','unidad_medida','producto','presentacion','descuento','metodo_pago',
      'usuario','direccion','pedido','detalle_pedido','orden_cobro','pago','resena'];
   v_tabla   text;
   v_i       integer;
   v_inicio  timestamptz := clock_timestamp();
   v_detalle jsonb := '{}';
begin
   perform set_config('repl.sincronizando', 'on', true);
   begin
      -- 1. Insertar y actualizar, padres primero.
      foreach v_tabla in array v_orden loop
         v_detalle := v_detalle || jsonb_build_object(v_tabla,
            jsonb_build_object('fusionadas', repl.fn_fusionar_tabla(v_tabla)));
      end loop;

      -- 2. Borrar lo que ya no está en la Base 1, hijos primero.
      for v_i in reverse array_length(v_orden, 1) .. 1 loop
         v_tabla := v_orden[v_i];
         v_detalle := jsonb_set(v_detalle, array[v_tabla, 'borradas'],
            to_jsonb(repl.fn_depurar_tabla(v_tabla)));
      end loop;

      -- 3. Revisar ya las FK diferidas, para registrar el error si lo hay.
      set constraints all immediate;

      insert into repl.bitacora_sincronizacion (bit_inicio, bit_fin, bit_detalle)
      values (v_inicio, clock_timestamp(), v_detalle);
   exception when others then
      -- Se deshace toda la sincronización y queda el error en la bitácora.
      insert into repl.bitacora_sincronizacion (bit_inicio, bit_fin, bit_detalle, bit_error)
      values (v_inicio, clock_timestamp(), v_detalle, sqlstate || ': ' || sqlerrm);
   end;
end;
$$;

-- Todas las lecturas de una sincronización ocurren en una sola
-- transacción, y postgres_fdw abre la transacción remota en modo
-- REPEATABLE READ: las 13 tablas se copian desde la misma foto de la
-- Base 1, así que un pedido nunca llega sin sus detalles.

-- ---------------------------------------------------------------------
-- 10. PROGRAMACIÓN (equivalente a DBMS_SCHEDULER)
-- ---------------------------------------------------------------------
select cron.schedule('sincronizar-base1', '* * * * *', 'call repl.sp_sincronizar()');

-- La bitácora guarda una fila por minuto: se limpia cada noche.
select cron.schedule('limpiar-bitacora-replicacion', '17 3 * * *',
   $$delete from repl.bitacora_sincronizacion where bit_inicio < now() - interval '7 days'$$);

-- ---------------------------------------------------------------------
-- 11. SEGURIDAD
--    Los esquemas TIENDA y REPL no se exponen por la API de Supabase.
--    Las tablas propias tienen RLS; la Base 1 entra con el usuario
--    ENLACE_TIENDA (script 03) y la Base 3 con LECTOR_DW.
-- ---------------------------------------------------------------------
revoke all on schema TIENDA, REPL from public;
revoke all on all tables in schema TIENDA, REPL from public;
do $$
begin
   if exists (select 1 from pg_roles where rolname = 'anon') then
      execute 'revoke all on schema tienda, repl from anon, authenticated';
      execute 'revoke all on all tables in schema tienda, repl from anon, authenticated';
   end if;
end $$;

-- Cambia '...' por contraseñas reales; nunca las subas al repositorio.
create role ENLACE_TIENDA with login password '...';   -- lo usa la Base 1
create role LECTOR_DW     with login password '...';   -- lo usará la Base 3

grant usage on schema public to ENLACE_TIENDA;
grant select, insert, update on
   REPARTIDOR, ENTREGA, ESTADO_ENTREGA, HISTORIAL_ENTREGA, EVIDENCIA_ENTREGA,
   SOPORTE_INCIDENCIA, SOPORTE_MENSAJE, SOPORTE_NOTIFICACION, SOPORTE_AUDITORIA_ROL
to ENLACE_TIENDA;
grant usage on all sequences in schema public to ENLACE_TIENDA;
-- Las validaciones de la sección 6 corren con SECURITY DEFINER, así
-- que ENLACE_TIENDA no necesita permisos sobre REPL ni TIENDA.

-- El DW lee réplicas y tablas propias, nunca escribe.
grant usage on schema public, REPL to LECTOR_DW;
grant select on all tables in schema REPL to LECTOR_DW;
grant select on
   REPARTIDOR, ENTREGA, ESTADO_ENTREGA, HISTORIAL_ENTREGA,
   SOPORTE_INCIDENCIA, SOPORTE_MENSAJE
to LECTOR_DW;

do $$
declare v_tabla text;
begin
   foreach v_tabla in array array[
      'repartidor','entrega','estado_entrega','historial_entrega','evidencia_entrega',
      'soporte_incidencia','soporte_mensaje','soporte_notificacion','soporte_auditoria_rol']
   loop
      execute format('alter table public.%I enable row level security', v_tabla);
      execute format('create policy enlace_tienda_todo on public.%I to enlace_tienda using (true) with check (true)', v_tabla);
      execute format('create policy lector_dw_lee on public.%I for select to lector_dw using (true)', v_tabla);
   end loop;
end $$;

-- ---------------------------------------------------------------------
-- 12. PRIMERA CARGA Y VERIFICACIÓN
-- ---------------------------------------------------------------------
call repl.sp_sincronizar();

-- select * from repl.bitacora_sincronizacion order by bit_codigo desc limit 5;
-- select jobname, schedule, active from cron.job;
