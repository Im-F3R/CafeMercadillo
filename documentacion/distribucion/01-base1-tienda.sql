-- =====================================================================
-- CAFÉ MERCADILLO · BASE 1 · TIENDA EN LÍNEA
-- Motor: PostgreSQL (proyecto Supabase 1)
-- Orden de ejecución: 1 de 3  (luego 02-base2-logistica-soporte.sql
--                                y 03-base1-enlace-base2.sql)
--
-- Dominio: venta en línea, desde que el cliente entra a la tienda
-- hasta que paga. 19 tablas en 5 subdominios:
--   Seguridad : USUARIO, ROL, USUARIO_ROL
--   Cliente   : DIRECCION, TARJETA_BANCARIA, FAVORITO, RESENA
--   Catálogo  : CATEGORIA, PRODUCTO, PRESENTACION, UNIDAD_MEDIDA, DESCUENTO
--   Ventas    : CARRITO, DETALLE_CARRITO, PEDIDO, DETALLE_PEDIDO
--   Cobro     : METODO_PAGO, ORDEN_COBRO, PAGO
--
-- Todas las relaciones de esta base son locales, así que la
-- integridad referencial se declara con FOREIGN KEY normales.
-- Las referencias que llegan desde la Base 2 se protegen en el
-- script 03 con triggers.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. SEGURIDAD
-- ---------------------------------------------------------------------
create table USUARIO (
   USR_CODIGO           VARCHAR(10)    not null,
   USR_NOMBRE           VARCHAR(100)   null,
   USR_APELLIDO         VARCHAR(100)   null,
   USR_CORREO           VARCHAR(254)   not null,
   USR_TELEFONO         VARCHAR(10)    null,
   USR_PASSWORD_HASH    VARCHAR(255)   null,
   USR_FECHA_REGISTRO   DATE           not null default current_date,
   USR_ESTADO           VARCHAR(1)     not null default 'A',
   USR_AUTH_ID          UUID           null,
   constraint PK_USUARIO primary key (USR_CODIGO),
   constraint UQ_USR_AUTH_ID unique (USR_AUTH_ID),
   constraint CKC_USR_ESTADO check (USR_ESTADO in ('A','I')),
   constraint CKC_USR_TELEFONO check (USR_TELEFONO is null or USR_TELEFONO ~ '^[0-9]{10}$')
);

create table ROL (
   ROL_CODIGO           NUMERIC(3)     not null,
   ROL_NOMBRE           VARCHAR(30)    not null,
   ROL_DESCRIPCION      VARCHAR(250)   not null,
   ROL_ESTADO           VARCHAR(1)     not null default 'A',
   constraint PK_ROL primary key (ROL_CODIGO),
   constraint UQ_ROL_NOMBRE unique (ROL_NOMBRE),
   constraint CKC_ROL_ESTADO check (ROL_ESTADO in ('A','I'))
);

create table USUARIO_ROL (
   ROL_CODIGO           NUMERIC(3)     not null,
   USR_CODIGO           VARCHAR(10)    not null,
   URO_FECHA_ASIGNACION DATE           not null default current_date,
   constraint PK_USUARIO_ROL primary key (ROL_CODIGO, USR_CODIGO)
);

-- ---------------------------------------------------------------------
-- 2. CLIENTE
-- ---------------------------------------------------------------------
create table DIRECCION (
   DIR_CODIGO           VARCHAR(10)    not null,
   USR_CODIGO           VARCHAR(10)    not null,
   DIR_PROVINCIA        VARCHAR(35)    not null,
   DIR_CIUDAD           VARCHAR(35)    not null,
   DIR_CALLE_PRINCIPAL  VARCHAR(120)   not null,
   DIR_CALLE_SECUNDARIA VARCHAR(120)   null,
   DIR_NUMERO           VARCHAR(20)    null,
   DIR_REFERENCIA       VARCHAR(60)    null,
   DIR_PREDETERMINADA   BOOLEAN        not null default false,
   constraint PK_DIRECCION primary key (DIR_CODIGO)
);

create table TARJETA_BANCARIA (
   TRJ_CODIGO           VARCHAR(36)    not null default gen_random_uuid()::text,
   USR_CODIGO           VARCHAR(10)    not null,
   TRJ_MARCA            VARCHAR(20)    not null,
   TRJ_ULTIMOS          VARCHAR(4)     not null,
   TRJ_MES              INTEGER        not null,
   TRJ_ANIO             INTEGER        not null,
   TRJ_TIPO             VARCHAR(10)    not null,
   TRJ_PREDETERMINADA   BOOLEAN        not null default false,
   TRJ_CREADA           TIMESTAMPTZ    not null default now(),
   constraint PK_TARJETA_BANCARIA primary key (TRJ_CODIGO),
   constraint CKC_TRJ_MARCA check (TRJ_MARCA in ('Visa','Mastercard','American Express','Diners Club','Discover')),
   constraint CKC_TRJ_ULTIMOS check (TRJ_ULTIMOS ~ '^[0-9]{4}$'),
   constraint CKC_TRJ_MES check (TRJ_MES between 1 and 12),
   constraint CKC_TRJ_ANIO check (TRJ_ANIO between 2000 and 2200),
   constraint CKC_TRJ_TIPO check (TRJ_TIPO in ('Crédito','Débito'))
);

create table FAVORITO (
   USR_CODIGO           VARCHAR(10)    not null,
   PRD_CODIGO           VARCHAR(8)     not null,
   FAV_FECHA            DATE           not null default current_date,
   constraint PK_FAVORITO primary key (USR_CODIGO, PRD_CODIGO)
);

create table RESENA (
   RES_CODIGO           NUMERIC(10)    not null,
   USR_CODIGO           VARCHAR(10)    not null,
   PRD_CODIGO           VARCHAR(8)     not null,
   RES_CALIFICACION     NUMERIC(1)     not null,
   RES_COMENTARIO       VARCHAR(500)   not null,
   RES_FECHA            DATE           not null default current_date,
   constraint PK_RESENA primary key (RES_CODIGO),
   constraint CKC_RES_CALIFICACION check (RES_CALIFICACION between 1 and 5)
);

-- ---------------------------------------------------------------------
-- 3. CATÁLOGO
-- ---------------------------------------------------------------------
create table CATEGORIA (
   CAT_CODIGO           VARCHAR(3)     not null,
   CAT_NOMBRE           VARCHAR(100)   not null,
   CAT_DESCRIPCION      VARCHAR(250)   not null,
   CAT_ESTADO           VARCHAR(1)     not null default 'A',
   constraint PK_CATEGORIA primary key (CAT_CODIGO),
   constraint CKC_CAT_ESTADO check (CAT_ESTADO in ('A','I'))
);

create table PRODUCTO (
   PRD_CODIGO           VARCHAR(8)     not null,
   CAT_CODIGO           VARCHAR(3)     not null,
   PRD_NOMBRE           VARCHAR(100)   not null,
   PRD_DESCRIPCION      VARCHAR(1000)  not null,
   PRD_IMAGEN_URL       VARCHAR(500)   not null,
   PRD_IVA_PORCENTAJE   NUMERIC(5,2)   not null default 15,
   PRD_ESTADO           VARCHAR(1)     not null default 'A',
   constraint PK_PRODUCTO primary key (PRD_CODIGO),
   constraint CKC_PRD_IVA check (PRD_IVA_PORCENTAJE between 0 and 100),
   constraint CKC_PRD_ESTADO check (PRD_ESTADO in ('A','I'))
);

create table UNIDAD_MEDIDA (
   UNM_CODIGO           VARCHAR(5)     not null,
   UNM_NOMBRE           VARCHAR(40)    not null,
   UNM_ABREVIATURA      VARCHAR(10)    not null,
   UNM_TIPO             VARCHAR(15)    not null,
   constraint PK_UNIDAD_MEDIDA primary key (UNM_CODIGO),
   constraint CKC_UNM_TIPO check (UNM_TIPO in ('PESO','UNIDAD'))
);

create table PRESENTACION (
   PRD_CODIGO           VARCHAR(8)     not null,
   PRE_CODIGO           VARCHAR(8)     not null,
   UNM_CODIGO           VARCHAR(5)     not null,
   PRE_NOMBRE           VARCHAR(60)    null,
   PRE_CANTIDAD         NUMERIC(10,3)  null,
   PRE_MOLIENDA         VARCHAR(20)    null,
   PRE_PRECIO           NUMERIC(10,2)  null,
   PRE_STOCK            NUMERIC(7)     null,
   PRE_ESTADO           VARCHAR(1)     not null default 'A',
   PRE_IMAGEN_URL       VARCHAR(500)   null,
   constraint PK_PRESENTACION primary key (PRE_CODIGO),
   constraint CKC_PRE_MOLIENDA check (PRE_MOLIENDA is null or PRE_MOLIENDA in
              ('MOLIDO_MEDIA','MOLIDO_FINA','MOLIDO_GRUESA','EN_GRANO','NO_APLICA')),
   constraint CKC_PRE_PRECIO check (PRE_PRECIO is null or PRE_PRECIO >= 0),
   constraint CKC_PRE_STOCK check (PRE_STOCK is null or PRE_STOCK >= 0),
   constraint CKC_PRE_ESTADO check (PRE_ESTADO in ('A','I'))
);

create table DESCUENTO (
   DES_CODIGO           NUMERIC(10)    not null,
   DES_NOMBRE           VARCHAR(100)   not null,
   DES_CUPON            VARCHAR(30)    not null,
   DES_TIPO             VARCHAR(15)    not null,
   DES_VALOR            NUMERIC(10,2)  not null,
   DES_FECHA_INICIO     DATE           not null,
   DES_FECHA_FIN        DATE           not null,
   DES_ESTADO           VARCHAR(1)     not null default 'A',
   constraint PK_DESCUENTO primary key (DES_CODIGO),
   constraint UQ_DES_CUPON unique (DES_CUPON),
   constraint CKC_DES_VALOR check (DES_VALOR > 0),
   constraint CKC_DES_FECHAS check (DES_FECHA_FIN >= DES_FECHA_INICIO),
   constraint CKC_DES_ESTADO check (DES_ESTADO in ('A','I'))
);

-- ---------------------------------------------------------------------
-- 4. VENTAS
-- ---------------------------------------------------------------------
create table CARRITO (
   CAR_CODIGO              VARCHAR(20)  not null,
   USR_CODIGO              VARCHAR(10)  not null,
   CAR_FECHA_CREACION      DATE         not null default current_date,
   CAR_FECHA_ACTUALIZACION DATE         not null default current_date,
   CAR_ESTADO              VARCHAR(15)  not null,
   constraint PK_CARRITO primary key (CAR_CODIGO)
);

create table DETALLE_CARRITO (
   PRE_CODIGO           VARCHAR(8)     not null,
   CAR_CODIGO           VARCHAR(20)    not null,
   DCA_CANTIDAD         NUMERIC(6)     not null,
   DCA_FECHA_AGREGADO   DATE           not null default current_date,
   constraint PK_DETALLE_CARRITO primary key (PRE_CODIGO, CAR_CODIGO),
   constraint CKC_DCA_CANTIDAD check (DCA_CANTIDAD > 0)
);

create table PEDIDO (
   PED_CODIGO           VARCHAR(20)    not null,
   USR_CODIGO           VARCHAR(10)    not null,
   CAR_CODIGO           VARCHAR(20)    null,
   DES_CODIGO           NUMERIC(10)    null,
   DIR_CODIGO           VARCHAR(10)    not null,
   PED_FECHA            DATE           not null default current_date,
   PED_ESTADO           VARCHAR(20)    not null default 'Recibido',
   PED_SUBTOTAL         NUMERIC(12,2)  not null,
   PED_IVA              NUMERIC(12,2)  not null default 0,
   PED_COSTO_ENVIO      NUMERIC(10,2)  not null,
   PED_TOTAL            NUMERIC(12,2)  not null,
   PED_RESUMEN          JSONB          null,
   PED_SOLICITUD        UUID           null,
   constraint PK_PEDIDO primary key (PED_CODIGO),
   constraint UQ_PED_SOLICITUD unique (PED_SOLICITUD),
   constraint CKC_PED_ESTADO check (PED_ESTADO in ('Recibido','Preparando','Enviado','Entregado')),
   constraint CKC_PED_MONTOS check (PED_SUBTOTAL >= 0 and PED_IVA >= 0 and PED_COSTO_ENVIO >= 0 and PED_TOTAL >= 0)
);

create table DETALLE_PEDIDO (
   PRE_CODIGO           VARCHAR(8)     not null,
   PED_CODIGO           VARCHAR(20)    not null,
   DES_CODIGO           NUMERIC(10)    null,
   DPE_DESCRIPCION      VARCHAR(160)   not null,
   DPE_CANTIDAD         NUMERIC(5)     not null,
   DPE_PRECIO_UNITARIO  NUMERIC(10,2)  not null,
   constraint PK_DETALLE_PEDIDO primary key (PRE_CODIGO, PED_CODIGO),
   constraint CKC_DPE_CANTIDAD check (DPE_CANTIDAD > 0),
   constraint CKC_DPE_PRECIO check (DPE_PRECIO_UNITARIO >= 0)
);

-- ---------------------------------------------------------------------
-- 5. COBRO
-- ---------------------------------------------------------------------
create table METODO_PAGO (
   MET_CODIGO           VARCHAR(10)    not null,
   MET_NOMBRE           VARCHAR(50)    not null,
   MET_DESCRIPCION      VARCHAR(250)   not null,
   MET_ESTADO           VARCHAR(1)     not null default 'A',
   constraint PK_METODO_PAGO primary key (MET_CODIGO),
   constraint CKC_MET_ESTADO check (MET_ESTADO in ('A','I'))
);

create table ORDEN_COBRO (
   ORC_CODIGO            VARCHAR(20)   not null,
   PED_CODIGO            VARCHAR(20)   not null,
   ORC_FECHA_EMISION     DATE          not null default current_date,
   ORC_FECHA_VENCIMIENTO DATE          not null,
   ORC_MONTO             NUMERIC(10,2) not null,
   ORC_ESTADO            VARCHAR(15)   not null,
   constraint PK_ORDEN_COBRO primary key (ORC_CODIGO),
   constraint CKC_ORC_MONTO check (ORC_MONTO >= 0),
   constraint CKC_ORC_FECHAS check (ORC_FECHA_VENCIMIENTO >= ORC_FECHA_EMISION)
);

create table PAGO (
   PAG_CODIGO             VARCHAR(20)   not null,
   ORC_CODIGO             VARCHAR(20)   not null,
   MET_CODIGO             VARCHAR(10)   not null,
   PAG_FECHA              DATE          not null default current_date,
   PAG_MONTO              NUMERIC(10,2) not null,
   PAG_REFERENCIA         VARCHAR(100)  null,
   PAG_ESTADO             VARCHAR(15)   not null,
   PAG_FECHA_CONFIRMACION DATE          null,
   PAG_CODIGO_ERROR       VARCHAR(30)   null,
   constraint PK_PAGO primary key (PAG_CODIGO),
   constraint CKC_PAG_MONTO check (PAG_MONTO >= 0)
);

-- ---------------------------------------------------------------------
-- 6. INTEGRIDAD REFERENCIAL (24 claves foráneas locales)
--    on delete restrict: no se borra un padre que tenga hijos.
--    Las únicas excepciones con cascade son los datos propios del
--    cliente que no tienen sentido sin él (carrito y su detalle).
-- ---------------------------------------------------------------------
alter table USUARIO_ROL
   add constraint FK_URO_ROL foreign key (ROL_CODIGO)
      references ROL (ROL_CODIGO) on delete restrict on update cascade,
   add constraint FK_URO_USUARIO foreign key (USR_CODIGO)
      references USUARIO (USR_CODIGO) on delete cascade on update cascade;

alter table DIRECCION
   add constraint FK_DIR_USUARIO foreign key (USR_CODIGO)
      references USUARIO (USR_CODIGO) on delete restrict on update cascade;

alter table TARJETA_BANCARIA
   add constraint FK_TRJ_USUARIO foreign key (USR_CODIGO)
      references USUARIO (USR_CODIGO) on delete cascade on update cascade;

alter table FAVORITO
   add constraint FK_FAV_USUARIO foreign key (USR_CODIGO)
      references USUARIO (USR_CODIGO) on delete cascade on update cascade,
   add constraint FK_FAV_PRODUCTO foreign key (PRD_CODIGO)
      references PRODUCTO (PRD_CODIGO) on delete cascade on update cascade;

alter table RESENA
   add constraint FK_RES_USUARIO foreign key (USR_CODIGO)
      references USUARIO (USR_CODIGO) on delete restrict on update cascade,
   add constraint FK_RES_PRODUCTO foreign key (PRD_CODIGO)
      references PRODUCTO (PRD_CODIGO) on delete restrict on update cascade;

alter table PRODUCTO
   add constraint FK_PRD_CATEGORIA foreign key (CAT_CODIGO)
      references CATEGORIA (CAT_CODIGO) on delete restrict on update cascade;

alter table PRESENTACION
   add constraint FK_PRE_PRODUCTO foreign key (PRD_CODIGO)
      references PRODUCTO (PRD_CODIGO) on delete restrict on update cascade,
   add constraint FK_PRE_UNIDAD foreign key (UNM_CODIGO)
      references UNIDAD_MEDIDA (UNM_CODIGO) on delete restrict on update cascade;

alter table CARRITO
   add constraint FK_CAR_USUARIO foreign key (USR_CODIGO)
      references USUARIO (USR_CODIGO) on delete cascade on update cascade;

alter table DETALLE_CARRITO
   add constraint FK_DCA_CARRITO foreign key (CAR_CODIGO)
      references CARRITO (CAR_CODIGO) on delete cascade on update cascade,
   add constraint FK_DCA_PRESENTACION foreign key (PRE_CODIGO)
      references PRESENTACION (PRE_CODIGO) on delete restrict on update cascade;

alter table PEDIDO
   add constraint FK_PED_USUARIO foreign key (USR_CODIGO)
      references USUARIO (USR_CODIGO) on delete restrict on update cascade,
   add constraint FK_PED_CARRITO foreign key (CAR_CODIGO)
      references CARRITO (CAR_CODIGO) on delete set null on update cascade,
   add constraint FK_PED_DESCUENTO foreign key (DES_CODIGO)
      references DESCUENTO (DES_CODIGO) on delete restrict on update cascade,
   add constraint FK_PED_DIRECCION foreign key (DIR_CODIGO)
      references DIRECCION (DIR_CODIGO) on delete restrict on update cascade;

alter table DETALLE_PEDIDO
   add constraint FK_DPE_PEDIDO foreign key (PED_CODIGO)
      references PEDIDO (PED_CODIGO) on delete restrict on update cascade,
   add constraint FK_DPE_PRESENTACION foreign key (PRE_CODIGO)
      references PRESENTACION (PRE_CODIGO) on delete restrict on update cascade,
   add constraint FK_DPE_DESCUENTO foreign key (DES_CODIGO)
      references DESCUENTO (DES_CODIGO) on delete restrict on update cascade;

alter table ORDEN_COBRO
   add constraint FK_ORC_PEDIDO foreign key (PED_CODIGO)
      references PEDIDO (PED_CODIGO) on delete restrict on update cascade;

alter table PAGO
   add constraint FK_PAG_ORDEN_COBRO foreign key (ORC_CODIGO)
      references ORDEN_COBRO (ORC_CODIGO) on delete restrict on update cascade,
   add constraint FK_PAG_METODO_PAGO foreign key (MET_CODIGO)
      references METODO_PAGO (MET_CODIGO) on delete restrict on update cascade;

-- ---------------------------------------------------------------------
-- 7. ÍNDICES DE LAS CLAVES FORÁNEAS
--    PostgreSQL no indexa las FK solo; sin estos índices cada
--    borrado o cambio en un padre recorre la tabla hija completa.
-- ---------------------------------------------------------------------
create index URO_USR_FK  on USUARIO_ROL (USR_CODIGO);
create index DIR_USR_FK  on DIRECCION (USR_CODIGO);
create index TRJ_USR_FK  on TARJETA_BANCARIA (USR_CODIGO);
create index FAV_PRD_FK  on FAVORITO (PRD_CODIGO);
create index RES_USR_FK  on RESENA (USR_CODIGO);
create index RES_PRD_FK  on RESENA (PRD_CODIGO);
create index PRD_CAT_FK  on PRODUCTO (CAT_CODIGO);
create index PRE_PRD_FK  on PRESENTACION (PRD_CODIGO);
create index PRE_UNM_FK  on PRESENTACION (UNM_CODIGO);
create index CAR_USR_FK  on CARRITO (USR_CODIGO);
create index DCA_CAR_FK  on DETALLE_CARRITO (CAR_CODIGO);
create index PED_USR_FK  on PEDIDO (USR_CODIGO);
create index PED_CAR_FK  on PEDIDO (CAR_CODIGO);
create index PED_DES_FK  on PEDIDO (DES_CODIGO);
create index PED_DIR_FK  on PEDIDO (DIR_CODIGO);
create index DPE_PED_FK  on DETALLE_PEDIDO (PED_CODIGO);
create index DPE_DES_FK  on DETALLE_PEDIDO (DES_CODIGO);
create index ORC_PED_FK  on ORDEN_COBRO (PED_CODIGO);
create index PAG_ORC_FK  on PAGO (ORC_CODIGO);
create index PAG_MET_FK  on PAGO (MET_CODIGO);

-- Una sola dirección y una sola tarjeta predeterminada por usuario.
create unique index DIR_UNA_PREDETERMINADA on DIRECCION (USR_CODIGO) where DIR_PREDETERMINADA;
create unique index TRJ_UNA_PREDETERMINADA on TARJETA_BANCARIA (USR_CODIGO) where TRJ_PREDETERMINADA;

-- ---------------------------------------------------------------------
-- 8. SEGURIDAD DE SUPABASE
--    RLS activo en todas las tablas: la web solo entra por las
--    funciones y políticas de la tienda (no se definen aquí).
-- ---------------------------------------------------------------------
do $$
declare v_tabla text;
begin
   foreach v_tabla in array array[
      'usuario','rol','usuario_rol','direccion','tarjeta_bancaria','favorito','resena',
      'categoria','producto','unidad_medida','presentacion','descuento',
      'carrito','detalle_carrito','pedido','detalle_pedido',
      'metodo_pago','orden_cobro','pago']
   loop
      execute format('alter table public.%I enable row level security', v_tabla);
   end loop;
end $$;

-- ---------------------------------------------------------------------
-- 9. USUARIO DE REPLICACIÓN
--    La Base 2 se conecta con este usuario para leer las 13 tablas
--    que replica. Solo tiene SELECT, y en USUARIO no puede leer
--    USR_PASSWORD_HASH (permiso por columna).
--    Cambia '...' por una contraseña real; nunca la subas al repositorio.
-- ---------------------------------------------------------------------
create role REPLICADOR with login password '...';

grant usage on schema public to REPLICADOR;

grant select on
   CATEGORIA, UNIDAD_MEDIDA, PRODUCTO, PRESENTACION, DESCUENTO, METODO_PAGO,
   DIRECCION, PEDIDO, DETALLE_PEDIDO, ORDEN_COBRO, PAGO, RESENA
to REPLICADOR;

grant select (USR_CODIGO, USR_NOMBRE, USR_APELLIDO, USR_CORREO, USR_TELEFONO,
              USR_FECHA_REGISTRO, USR_ESTADO, USR_AUTH_ID)
   on USUARIO to REPLICADOR;

-- No replicadas (sin permiso para REPLICADOR):
--   ROL, USUARIO_ROL, TARJETA_BANCARIA, CARRITO, DETALLE_CARRITO, FAVORITO

-- Como RLS está activo, REPLICADOR necesita una política de lectura
-- en cada tabla que replica.
do $$
declare v_tabla text;
begin
   foreach v_tabla in array array[
      'categoria','unidad_medida','producto','presentacion','descuento','metodo_pago',
      'usuario','direccion','pedido','detalle_pedido','orden_cobro','pago','resena']
   loop
      execute format('create policy replicador_lee on public.%I for select to replicador using (true)', v_tabla);
   end loop;
end $$;
