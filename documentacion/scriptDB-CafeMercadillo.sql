--##################################################################--
--                         CREACION TABLAS                          --
--##################################################################--
-- Café Mercadillo: modelo físico para Oracle generado a partir del esquema de Supabase (PostgreSQL).
-- Conversión de tipos: varchar->VARCHAR2, numeric->NUMBER, text->VARCHAR2, uuid->VARCHAR2(36),
-- boolean->NUMBER(1) (0/1), timestamptz->TIMESTAMP WITH TIME ZONE, jsonb->CLOB, bytea->RAW(32),
-- text[]->VARCHAR2(4000) con valores separados por comas.

-- Type package declaration
create or replace package PDTypes  
as
    TYPE ref_cursor IS REF CURSOR;
end;
/

-- Integrity package declaration
create or replace package IntegrityPackage AS
 procedure InitNestLevel;
 function GetNestLevel return number;
 procedure NextNestLevel;
 procedure PreviousNestLevel;
 end IntegrityPackage;
/

-- Integrity package definition
create or replace package body IntegrityPackage AS
 NestLevel number;

-- Procedure to initialize the trigger nest level
 procedure InitNestLevel is
 begin
 NestLevel := 0;
 end;


-- Function to return the trigger nest level
 function GetNestLevel return number is
 begin
 if NestLevel is null then
     NestLevel := 0;
 end if;
 return(NestLevel);
 end;

-- Procedure to increase the trigger nest level
 procedure NextNestLevel is
 begin
 if NestLevel is null then
     NestLevel := 0;
 end if;
 NestLevel := NestLevel + 1;
 end;

-- Procedure to decrease the trigger nest level
 procedure PreviousNestLevel is
 begin
 NestLevel := NestLevel - 1;
 end;

 end IntegrityPackage;
/


drop trigger TDB_CARRITO
/

drop trigger TIB_CARRITO
/

drop trigger TUB_CARRITO
/

drop trigger TDB_CATEGORIA
/

drop trigger TUB_CATEGORIA
/

drop trigger TDB_DESCUENTO
/

drop trigger TUB_DESCUENTO
/

drop trigger TIB_DETALLE_CARRITO
/

drop trigger TUB_DETALLE_CARRITO
/

drop trigger TIB_DETALLE_PEDIDO
/

drop trigger TUB_DETALLE_PEDIDO
/

drop trigger TDB_DIRECCION
/

drop trigger TIB_DIRECCION
/

drop trigger TUB_DIRECCION
/

drop trigger TDB_ENTREGA
/

drop trigger TIB_ENTREGA
/

drop trigger TUB_ENTREGA
/

drop trigger TDB_ESTADO_ENTREGA
/

drop trigger TUB_ESTADO_ENTREGA
/

drop trigger TIB_EVIDENCIA_ENTREGA
/

drop trigger TUB_EVIDENCIA_ENTREGA
/

drop trigger TIB_FAVORITO
/

drop trigger TUB_FAVORITO
/

drop trigger TDB_HISTORIAL_ENTREGA
/

drop trigger TIB_HISTORIAL_ENTREGA
/

drop trigger TUB_HISTORIAL_ENTREGA
/

drop trigger TDB_METODO_PAGO
/

drop trigger TUB_METODO_PAGO
/

drop trigger TDB_ORDEN_COBRO
/

drop trigger TIB_ORDEN_COBRO
/

drop trigger TUB_ORDEN_COBRO
/

drop trigger TIB_PAGO
/

drop trigger TUB_PAGO
/

drop trigger TDB_PEDIDO
/

drop trigger TIB_PEDIDO
/

drop trigger TUB_PEDIDO
/

drop trigger TDB_PRESENTACION
/

drop trigger TIB_PRESENTACION
/

drop trigger TUB_PRESENTACION
/

drop trigger TDB_PRODUCTO
/

drop trigger TIB_PRODUCTO
/

drop trigger TUB_PRODUCTO
/

drop trigger TDB_REPARTIDOR
/

drop trigger TIB_REPARTIDOR
/

drop trigger TUB_REPARTIDOR
/

drop trigger TIB_RESENA
/

drop trigger TUB_RESENA
/

drop trigger TDB_ROL
/

drop trigger TUB_ROL
/

drop trigger TIB_SOPORTE_AUDITORIA_ROL
/

drop trigger TUB_SOPORTE_AUDITORIA_ROL
/

drop trigger TDB_SOPORTE_INCIDENCIA
/

drop trigger TIB_SOPORTE_INCIDENCIA
/

drop trigger TUB_SOPORTE_INCIDENCIA
/

drop trigger TIB_SOPORTE_MENSAJE
/

drop trigger TUB_SOPORTE_MENSAJE
/

drop trigger TIB_SOPORTE_NOTIFICACION
/

drop trigger TUB_SOPORTE_NOTIFICACION
/

drop trigger TIB_TARJETA_BANCARIA
/

drop trigger TUB_TARJETA_BANCARIA
/

drop trigger TDB_UNIDAD_MEDIDA
/

drop trigger TUB_UNIDAD_MEDIDA
/

drop trigger TDB_USUARIO
/

drop trigger TUB_USUARIO
/

drop trigger TIB_USUARIO_ROL
/

drop trigger TUB_USUARIO_ROL
/



drop index USR_CAR_FK
/

drop table CARRITO cascade constraints
/

drop table CATEGORIA cascade constraints
/

drop table DESCUENTO cascade constraints
/

drop index CAR_DCA_FK
/

drop index PRE_DCA_FK
/

drop table DETALLE_CARRITO cascade constraints
/

drop index DES_DPE_FK
/

drop index PED_DPE_FK
/

drop index PRE_DPE_FK
/

drop table DETALLE_PEDIDO cascade constraints
/

drop index USR_DIR_FK
/

drop table DIRECCION cascade constraints
/

drop index PED_ENT_FK
/

drop index REP_ENT_FK
/

drop table ENTREGA cascade constraints
/

drop table ESTADO_ENTREGA cascade constraints
/

drop index HIS_EVI_FK
/

drop table EVIDENCIA_ENTREGA cascade constraints
/

drop index PRD_FAV_FK
/

drop index USR_FAV_FK
/

drop table FAVORITO cascade constraints
/

drop index ENT_HIS_FK
/

drop index EST_HIS_FK
/

drop index USR_HIS_FK
/

drop table HISTORIAL_ENTREGA cascade constraints
/

drop table METODO_PAGO cascade constraints
/

drop index PED_ORC_FK
/

drop table ORDEN_COBRO cascade constraints
/

drop index MET_PAG_FK
/

drop index ORC_PAG_FK
/

drop table PAGO cascade constraints
/

drop index CAR_PED_FK
/

drop index DES_PED_FK
/

drop index DIR_PED_FK
/

drop index USR_PED_FK
/

drop table PEDIDO cascade constraints
/

drop index PRD_PRE_FK
/

drop index UNM_PRE_FK
/

drop table PRESENTACION cascade constraints
/

drop index CAT_PRD_FK
/

drop table PRODUCTO cascade constraints
/

drop index USR_REP_FK
/

drop table REPARTIDOR cascade constraints
/

drop index PRD_RES_FK
/

drop index USR_RES_FK
/

drop table RESENA cascade constraints
/

drop table ROL cascade constraints
/

drop index USR_AUD_FK
/

drop table SOPORTE_AUDITORIA_ROL cascade constraints
/

drop index USR_INC_FK
/

drop table SOPORTE_INCIDENCIA cascade constraints
/

drop index INC_MSJ_FK
/

drop index USR_MSJ_FK
/

drop table SOPORTE_MENSAJE cascade constraints
/

drop index INC_NTF_FK
/

drop table SOPORTE_NOTIFICACION cascade constraints
/

drop index USR_TRJ_FK
/

drop table TARJETA_BANCARIA cascade constraints
/

drop table UNIDAD_MEDIDA cascade constraints
/

drop table USUARIO cascade constraints
/

drop index ROL_URL_FK
/

drop index USR_URL_FK
/

drop table USUARIO_ROL cascade constraints
/


/*==============================================================*/
/* Table: CARRITO                                               */
/*==============================================================*/
create table CARRITO (
   CAR_CODIGO                 VARCHAR2(20)                   not null,
   USR_CODIGO                 VARCHAR2(10)                   not null,
   CAR_FECHA_CREACION         DATE                           not null,
   CAR_FECHA_ACTUALIZACION    DATE                           not null,
   CAR_ESTADO                 VARCHAR2(15)                   not null,
   constraint PK_CARRITO primary key (CAR_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: USR_CAR_FK                                            */
/*==============================================================*/
create index USR_CAR_FK on CARRITO (
   USR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: CATEGORIA                                             */
/*==============================================================*/
create table CATEGORIA (
   CAT_CODIGO                 VARCHAR2(3)                    not null,
   CAT_NOMBRE                 VARCHAR2(100)                  not null,
   CAT_DESCRIPCION            VARCHAR2(250)                  not null,
   CAT_ESTADO                 VARCHAR2(1)                    not null,
   constraint PK_CATEGORIA primary key (CAT_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Table: DESCUENTO                                             */
/*==============================================================*/
create table DESCUENTO (
   DES_CODIGO                 NUMBER(10)                     not null,
   DES_NOMBRE                 VARCHAR2(100)                  not null,
   DES_CUPON                  VARCHAR2(30)                   not null,
   DES_TIPO                   VARCHAR2(15)                   not null,
   DES_VALOR                  NUMBER(10,2)                   not null,
   DES_FECHA_INICIO           DATE                           not null,
   DES_FECHA_FIN              DATE                           not null,
   DES_ESTADO                 VARCHAR2(1)                    not null,
   constraint PK_DESCUENTO primary key (DES_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Table: DETALLE_CARRITO                                       */
/*==============================================================*/
create table DETALLE_CARRITO (
   PRE_CODIGO                 VARCHAR2(8)                    not null,
   CAR_CODIGO                 VARCHAR2(20)                   not null,
   DCA_CANTIDAD               NUMBER(6)                      not null,
   DCA_FECHA_AGREGADO         DATE                           not null,
   constraint PK_DETALLE_CARRITO primary key (PRE_CODIGO, CAR_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: CAR_DCA_FK                                            */
/*==============================================================*/
create index CAR_DCA_FK on DETALLE_CARRITO (
   CAR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: PRE_DCA_FK                                            */
/*==============================================================*/
create index PRE_DCA_FK on DETALLE_CARRITO (
   PRE_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: DETALLE_PEDIDO                                        */
/*==============================================================*/
create table DETALLE_PEDIDO (
   PRE_CODIGO                 VARCHAR2(8)                    not null,
   PED_CODIGO                 VARCHAR2(20)                   not null,
   DES_CODIGO                 NUMBER(10),
   DPE_DESCRIPCION            VARCHAR2(160)                  not null,
   DPE_CANTIDAD               NUMBER(5)                      not null,
   DPE_PRECIO_UNITARIO        NUMBER(10,2)                   not null,
   constraint PK_DETALLE_PEDIDO primary key (PRE_CODIGO, PED_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: DES_DPE_FK                                            */
/*==============================================================*/
create index DES_DPE_FK on DETALLE_PEDIDO (
   DES_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: PED_DPE_FK                                            */
/*==============================================================*/
create index PED_DPE_FK on DETALLE_PEDIDO (
   PED_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: PRE_DPE_FK                                            */
/*==============================================================*/
create index PRE_DPE_FK on DETALLE_PEDIDO (
   PRE_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: DIRECCION                                             */
/*==============================================================*/
create table DIRECCION (
   DIR_CODIGO                 VARCHAR2(10)                   not null,
   USR_CODIGO                 VARCHAR2(10)                   not null,
   DIR_PROVINCIA              VARCHAR2(35)                   not null,
   DIR_CIUDAD                 VARCHAR2(35)                   not null,
   DIR_CALLE_PRINCIPAL        VARCHAR2(120)                  not null,
   DIR_CALLE_SECUNDARIA       VARCHAR2(120),
   DIR_NUMERO                 VARCHAR2(20),
   DIR_REFERENCIA             VARCHAR2(60),
   DIR_PREDETERMINADA         NUMBER(1) default 0            not null,
   constraint CKC_DIR_BOOL1 check (DIR_PREDETERMINADA in (0,1)),
   constraint PK_DIRECCION primary key (DIR_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: USR_DIR_FK                                            */
/*==============================================================*/
create index USR_DIR_FK on DIRECCION (
   USR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: ENTREGA                                               */
/*==============================================================*/
create table ENTREGA (
   ENT_CODIGO                 VARCHAR2(20)                   not null,
   PED_CODIGO                 VARCHAR2(20)                   not null,
   REP_CODIGO                 VARCHAR2(10)                   not null,
   ENT_RECEPTOR               VARCHAR2(100)                  not null,
   ENT_TELEFONO               VARCHAR2(10)                   not null,
   ENT_FECHA_ENTREGA          DATE,
   ENT_OBSERVACION            VARCHAR2(500),
   constraint AK_ENTREGA_1 unique (PED_CODIGO),
   constraint PK_ENTREGA primary key (ENT_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: PED_ENT_FK                                            */
/*==============================================================*/
create index PED_ENT_FK on ENTREGA (
   PED_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: REP_ENT_FK                                            */
/*==============================================================*/
create index REP_ENT_FK on ENTREGA (
   REP_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: ESTADO_ENTREGA                                        */
/*==============================================================*/
create table ESTADO_ENTREGA (
   EST_CODIGO                 NUMBER(10)                     not null,
   EST_DESCRIPCION            VARCHAR2(30)                   not null,
   constraint PK_ESTADO_ENTREGA primary key (EST_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Table: EVIDENCIA_ENTREGA                                     */
/*==============================================================*/
create table EVIDENCIA_ENTREGA (
   EVI_CODIGO                 NUMBER(10)                     not null,
   HIS_CODIGO                 NUMBER(10)                     not null,
   EVI_IMAGEN_URL             VARCHAR2(500),
   EVI_FECHA                  DATE,
   EVI_DESCRIPCION            VARCHAR2(500),
   constraint PK_EVIDENCIA_ENTREGA primary key (EVI_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: HIS_EVI_FK                                            */
/*==============================================================*/
create index HIS_EVI_FK on EVIDENCIA_ENTREGA (
   HIS_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: FAVORITO                                              */
/*==============================================================*/
create table FAVORITO (
   USR_CODIGO                 VARCHAR2(10)                   not null,
   PRD_CODIGO                 VARCHAR2(8)                    not null,
   FAV_FECHA                  DATE                           not null,
   constraint PK_FAVORITO primary key (USR_CODIGO, PRD_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: PRD_FAV_FK                                            */
/*==============================================================*/
create index PRD_FAV_FK on FAVORITO (
   PRD_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: USR_FAV_FK                                            */
/*==============================================================*/
create index USR_FAV_FK on FAVORITO (
   USR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: HISTORIAL_ENTREGA                                     */
/*==============================================================*/
create table HISTORIAL_ENTREGA (
   HIS_CODIGO                 NUMBER(10)                     not null,
   USR_CODIGO                 VARCHAR2(10),
   ENT_CODIGO                 VARCHAR2(20)                   not null,
   EST_CODIGO                 NUMBER(10)                     not null,
   HIS_FECHA                  DATE                           not null,
   HIS_OBSERVACION            VARCHAR2(500)                  not null,
   constraint PK_HISTORIAL_ENTREGA primary key (HIS_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: ENT_HIS_FK                                            */
/*==============================================================*/
create index ENT_HIS_FK on HISTORIAL_ENTREGA (
   ENT_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: EST_HIS_FK                                            */
/*==============================================================*/
create index EST_HIS_FK on HISTORIAL_ENTREGA (
   EST_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: USR_HIS_FK                                            */
/*==============================================================*/
create index USR_HIS_FK on HISTORIAL_ENTREGA (
   USR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: METODO_PAGO                                           */
/*==============================================================*/
create table METODO_PAGO (
   MET_CODIGO                 VARCHAR2(10)                   not null,
   MET_NOMBRE                 VARCHAR2(50)                   not null,
   MET_DESCRIPCION            VARCHAR2(250)                  not null,
   MET_ESTADO                 VARCHAR2(1)                    not null,
   constraint PK_METODO_PAGO primary key (MET_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Table: ORDEN_COBRO                                           */
/*==============================================================*/
create table ORDEN_COBRO (
   ORC_CODIGO                 VARCHAR2(20)                   not null,
   PED_CODIGO                 VARCHAR2(20)                   not null,
   ORC_FECHA_EMISION          DATE                           not null,
   ORC_FECHA_VENCIMIENTO      DATE                           not null,
   ORC_MONTO                  NUMBER(10,2)                   not null,
   ORC_ESTADO                 VARCHAR2(15)                   not null,
   constraint PK_ORDEN_COBRO primary key (ORC_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: PED_ORC_FK                                            */
/*==============================================================*/
create index PED_ORC_FK on ORDEN_COBRO (
   PED_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: PAGO                                                  */
/*==============================================================*/
create table PAGO (
   PAG_CODIGO                 VARCHAR2(20)                   not null,
   ORC_CODIGO                 VARCHAR2(20)                   not null,
   MET_CODIGO                 VARCHAR2(10)                   not null,
   PAG_FECHA                  DATE                           not null,
   PAG_MONTO                  NUMBER(10,2)                   not null,
   PAG_REFERENCIA             VARCHAR2(100),
   PAG_ESTADO                 VARCHAR2(15)                   not null,
   PAG_FECHA_CONFIRMACION     DATE,
   PAG_CODIGO_ERROR           VARCHAR2(30),
   constraint PK_PAGO primary key (PAG_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: MET_PAG_FK                                            */
/*==============================================================*/
create index MET_PAG_FK on PAGO (
   MET_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: ORC_PAG_FK                                            */
/*==============================================================*/
create index ORC_PAG_FK on PAGO (
   ORC_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: PEDIDO                                                */
/*==============================================================*/
create table PEDIDO (
   PED_CODIGO                 VARCHAR2(20)                   not null,
   USR_CODIGO                 VARCHAR2(10)                   not null,
   CAR_CODIGO                 VARCHAR2(20),
   DES_CODIGO                 NUMBER(10),
   DIR_CODIGO                 VARCHAR2(10)                   not null,
   PED_FECHA                  DATE                           not null,
   PED_ESTADO                 VARCHAR2(20)                   not null,
   PED_SUBTOTAL               NUMBER(12,2)                   not null,
   PED_COSTO_ENVIO            NUMBER(10,2)                   not null,
   PED_TOTAL                  NUMBER(12,2)                   not null,
   PED_RESUMEN                CLOB,
   PED_SOLICITUD              VARCHAR2(36),
   PED_IVA                    NUMBER(12,2) default 0         not null,
   constraint AK_PEDIDO_1 unique (PED_SOLICITUD),
   constraint PK_PEDIDO primary key (PED_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: CAR_PED_FK                                            */
/*==============================================================*/
create index CAR_PED_FK on PEDIDO (
   CAR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: DES_PED_FK                                            */
/*==============================================================*/
create index DES_PED_FK on PEDIDO (
   DES_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: DIR_PED_FK                                            */
/*==============================================================*/
create index DIR_PED_FK on PEDIDO (
   DIR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: USR_PED_FK                                            */
/*==============================================================*/
create index USR_PED_FK on PEDIDO (
   USR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: PRESENTACION                                          */
/*==============================================================*/
create table PRESENTACION (
   PRD_CODIGO                 VARCHAR2(8)                    not null,
   PRE_CODIGO                 VARCHAR2(8)                    not null,
   UNM_CODIGO                 VARCHAR2(5)                    not null,
   PRE_NOMBRE                 VARCHAR2(60),
   PRE_CANTIDAD               NUMBER(10,3),
   PRE_MOLIENDA               VARCHAR2(20),
   PRE_PRECIO                 NUMBER(10,2),
   PRE_STOCK                  NUMBER(7),
   PRE_ESTADO                 VARCHAR2(1)                    not null,
   PRE_IMAGEN_URL             VARCHAR2(500),
   constraint PK_PRESENTACION primary key (PRE_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: PRD_PRE_FK                                            */
/*==============================================================*/
create index PRD_PRE_FK on PRESENTACION (
   PRD_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: UNM_PRE_FK                                            */
/*==============================================================*/
create index UNM_PRE_FK on PRESENTACION (
   UNM_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: PRODUCTO                                              */
/*==============================================================*/
create table PRODUCTO (
   PRD_CODIGO                 VARCHAR2(8)                    not null,
   CAT_CODIGO                 VARCHAR2(3)                    not null,
   PRD_NOMBRE                 VARCHAR2(100)                  not null,
   PRD_DESCRIPCION            VARCHAR2(1000)                 not null,
   PRD_IMAGEN_URL             VARCHAR2(500)                  not null,
   PRD_IVA_PORCENTAJE         NUMBER(5,2)                    not null,
   PRD_ESTADO                 VARCHAR2(1)                    not null,
   constraint PK_PRODUCTO primary key (PRD_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: CAT_PRD_FK                                            */
/*==============================================================*/
create index CAT_PRD_FK on PRODUCTO (
   CAT_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: REPARTIDOR                                            */
/*==============================================================*/
create table REPARTIDOR (
   REP_CODIGO                 VARCHAR2(10)                   not null,
   USR_CODIGO                 VARCHAR2(10)                   not null,
   REP_TIPO_VEHICULO          VARCHAR2(30)                   not null,
   REP_PLACA                  VARCHAR2(15)                   not null,
   constraint PK_REPARTIDOR primary key (REP_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: USR_REP_FK                                            */
/*==============================================================*/
create index USR_REP_FK on REPARTIDOR (
   USR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: RESENA                                                */
/*==============================================================*/
create table RESENA (
   RES_CODIGO                 NUMBER(10)                     not null,
   USR_CODIGO                 VARCHAR2(10)                   not null,
   PRD_CODIGO                 VARCHAR2(8)                    not null,
   RES_CALIFICACION           NUMBER                         not null,
   RES_COMENTARIO             VARCHAR2(500)                  not null,
   RES_FECHA                  DATE                           not null,
   constraint PK_RESENA primary key (RES_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: PRD_RES_FK                                            */
/*==============================================================*/
create index PRD_RES_FK on RESENA (
   PRD_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: USR_RES_FK                                            */
/*==============================================================*/
create index USR_RES_FK on RESENA (
   USR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: ROL                                                   */
/*==============================================================*/
create table ROL (
   ROL_CODIGO                 NUMBER(3)                      not null,
   ROL_NOMBRE                 VARCHAR2(30)                   not null,
   ROL_DESCRIPCION            VARCHAR2(250)                  not null,
   ROL_ESTADO                 VARCHAR2(1)                    not null,
   constraint PK_ROL primary key (ROL_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Table: SOPORTE_AUDITORIA_ROL                                 */
/*==============================================================*/
create table SOPORTE_AUDITORIA_ROL (
   AUD_CODIGO                 NUMBER(19)                     not null,
   AUD_ADMINISTRADOR_AUTH_ID  VARCHAR2(36)                   not null,
   AUD_USUARIO                VARCHAR2(254)                  not null,
   AUD_ROL                    VARCHAR2(30)                   not null,
   AUD_CONCEDIDO              NUMBER(1)                      not null,
   AUD_CREADA                 TIMESTAMP WITH TIME ZONE default SYSTIMESTAMP not null,
   constraint CKC_AUD_BOOL1 check (AUD_CONCEDIDO in (0,1)),
   constraint PK_SOPORTE_AUDITORIA_ROL primary key (AUD_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: USR_AUD_FK                                            */
/*==============================================================*/
create index USR_AUD_FK on SOPORTE_AUDITORIA_ROL (
   AUD_ADMINISTRADOR_AUTH_ID ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: SOPORTE_INCIDENCIA                                    */
/*==============================================================*/
create table SOPORTE_INCIDENCIA (
   INC_CODIGO                 NUMBER(19)                     not null,
   INC_SOLICITUD              VARCHAR2(36)                   not null,
   USR_AUTH_ID                VARCHAR2(36),
   INC_TOKEN_HASH             RAW(32)                        not null,
   INC_NOMBRE                 VARCHAR2(150)                  not null,
   INC_CORREO                 VARCHAR2(254)                  not null,
   INC_ASUNTO                 VARCHAR2(150)                  not null,
   INC_CATEGORIA              VARCHAR2(20)                   not null,
   INC_ESTADO                 VARCHAR2(30) default 'Abierta' not null,
   INC_CREADA                 TIMESTAMP WITH TIME ZONE default SYSTIMESTAMP not null,
   INC_ACTUALIZADA            TIMESTAMP WITH TIME ZONE default SYSTIMESTAMP not null,
   INC_ULTIMO_CLIENTE         TIMESTAMP WITH TIME ZONE default SYSTIMESTAMP not null,
   INC_ULTIMO_SOPORTE         TIMESTAMP WITH TIME ZONE,
   INC_LEIDO_CLIENTE          TIMESTAMP WITH TIME ZONE,
   INC_LEIDO_SOPORTE          TIMESTAMP WITH TIME ZONE,
   constraint AK_SOPORTE_INCIDENCIA_1 unique (INC_SOLICITUD),
   constraint PK_SOPORTE_INCIDENCIA primary key (INC_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: USR_INC_FK                                            */
/*==============================================================*/
create index USR_INC_FK on SOPORTE_INCIDENCIA (
   USR_AUTH_ID ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: SOPORTE_MENSAJE                                       */
/*==============================================================*/
create table SOPORTE_MENSAJE (
   MSJ_CODIGO                 NUMBER(19)                     not null,
   INC_CODIGO                 NUMBER(19)                     not null,
   MSJ_SOLICITUD              VARCHAR2(36)                   not null,
   MSJ_AUTOR_AUTH_ID          VARCHAR2(36),
   MSJ_AUTOR                  VARCHAR2(10)                   not null,
   MSJ_TEXTO                  VARCHAR2(2000)                 not null,
   MSJ_CREADO                 TIMESTAMP WITH TIME ZONE default SYSTIMESTAMP not null,
   constraint AK_SOPORTE_MENSAJE_1 unique (MSJ_SOLICITUD),
   constraint PK_SOPORTE_MENSAJE primary key (MSJ_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: INC_MSJ_FK                                            */
/*==============================================================*/
create index INC_MSJ_FK on SOPORTE_MENSAJE (
   INC_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: USR_MSJ_FK                                            */
/*==============================================================*/
create index USR_MSJ_FK on SOPORTE_MENSAJE (
   MSJ_AUTOR_AUTH_ID ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: SOPORTE_NOTIFICACION                                  */
/*==============================================================*/
create table SOPORTE_NOTIFICACION (
   NTF_CODIGO                 NUMBER(19)                     not null,
   INC_CODIGO                 NUMBER(19)                     not null,
   NTF_AUDIENCIA              VARCHAR2(10)                   not null,
   NTF_CREADA                 TIMESTAMP WITH TIME ZONE default SYSTIMESTAMP not null,
   NTF_ESTADO                 VARCHAR2(15) default 'pendiente' not null,
   NTF_INTENTOS               NUMBER(10) default 0           not null,
   NTF_PROXIMO_INTENTO        TIMESTAMP WITH TIME ZONE default SYSTIMESTAMP not null,
   NTF_BLOQUEO                VARCHAR2(36),
   NTF_ENVIADOS               VARCHAR2(4000)                 not null,
   NTF_ERROR                  VARCHAR2(500),
   constraint PK_SOPORTE_NOTIFICACION primary key (NTF_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: INC_NTF_FK                                            */
/*==============================================================*/
create index INC_NTF_FK on SOPORTE_NOTIFICACION (
   INC_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: TARJETA_BANCARIA                                      */
/*==============================================================*/
create table TARJETA_BANCARIA (
   TRJ_CODIGO                 VARCHAR2(36)                   not null,
   USR_CODIGO                 VARCHAR2(10)                   not null,
   TRJ_MARCA                  VARCHAR2(20)                   not null,
   TRJ_ULTIMOS                VARCHAR2(4)                    not null,
   TRJ_MES                    NUMBER(10)                     not null,
   TRJ_ANIO                   NUMBER(10)                     not null,
   TRJ_TIPO                   VARCHAR2(10)                   not null,
   TRJ_PREDETERMINADA         NUMBER(1) default 0            not null,
   TRJ_CREADA                 TIMESTAMP WITH TIME ZONE default SYSTIMESTAMP not null,
   constraint CKC_TRJ_BOOL1 check (TRJ_PREDETERMINADA in (0,1)),
   constraint PK_TARJETA_BANCARIA primary key (TRJ_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: USR_TRJ_FK                                            */
/*==============================================================*/
create index USR_TRJ_FK on TARJETA_BANCARIA (
   USR_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Table: UNIDAD_MEDIDA                                         */
/*==============================================================*/
create table UNIDAD_MEDIDA (
   UNM_CODIGO                 VARCHAR2(5)                    not null,
   UNM_NOMBRE                 VARCHAR2(40)                   not null,
   UNM_ABREVIATURA            VARCHAR2(10)                   not null,
   UNM_TIPO                   VARCHAR2(15)                   not null,
   constraint PK_UNIDAD_MEDIDA primary key (UNM_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Table: USUARIO                                               */
/*==============================================================*/
create table USUARIO (
   USR_CODIGO                 VARCHAR2(10)                   not null,
   USR_NOMBRE                 VARCHAR2(100),
   USR_CORREO                 VARCHAR2(254)                  not null,
   USR_TELEFONO               VARCHAR2(10),
   USR_PASSWORD_HASH          VARCHAR2(255),
   USR_FECHA_REGISTRO         DATE                           not null,
   USR_ESTADO                 VARCHAR2(1)                    not null,
   USR_AUTH_ID                VARCHAR2(36),
   USR_APELLIDO               VARCHAR2(100),
   constraint AK_USUARIO_1 unique (USR_AUTH_ID),
   constraint PK_USUARIO primary key (USR_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Table: USUARIO_ROL                                           */
/*==============================================================*/
create table USUARIO_ROL (
   ROL_CODIGO                 NUMBER(3)                      not null,
   USR_CODIGO                 VARCHAR2(10)                   not null,
   URO_FECHA_ASIGNACION      DATE                           not null,
   constraint PK_USUARIO_ROL primary key (ROL_CODIGO, USR_CODIGO)
)
   tablespace DATOS
/

/*==============================================================*/
/* Index: ROL_URL_FK                                            */
/*==============================================================*/
create index ROL_URL_FK on USUARIO_ROL (
   ROL_CODIGO ASC
)
tablespace INDICES
/

/*==============================================================*/
/* Index: USR_URL_FK                                            */
/*==============================================================*/
create index USR_URL_FK on USUARIO_ROL (
   USR_CODIGO ASC
)
tablespace INDICES
/


create trigger TDB_CARRITO before delete
on CARRITO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "DETALLE_CARRITO"
    cursor cfk1_detalle_carrito(var_car_codigo varchar) is
       select 1
       from   DETALLE_CARRITO
       where  CAR_CODIGO = var_car_codigo
        and   var_car_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "PEDIDO"
    cursor cfk2_pedido(var_car_codigo varchar) is
       select 1
       from   PEDIDO
       where  CAR_CODIGO = var_car_codigo
        and   var_car_codigo is not null;

begin
    --  Cannot delete parent "CARRITO" if children still exist in "DETALLE_CARRITO"
    open  cfk1_detalle_carrito(:old.CAR_CODIGO);
    fetch cfk1_detalle_carrito into dummy;
    found := cfk1_detalle_carrito%FOUND;
    close cfk1_detalle_carrito;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "DETALLE_CARRITO". Cannot delete parent "CARRITO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "CARRITO" if children still exist in "PEDIDO"
    open  cfk2_pedido(:old.CAR_CODIGO);
    fetch cfk2_pedido into dummy;
    found := cfk2_pedido%FOUND;
    close cfk2_pedido;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "PEDIDO". Cannot delete parent "CARRITO".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_CARRITO before insert
on CARRITO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_carrito(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Parent "USUARIO" must exist when inserting a child in "CARRITO"
    if :new.USR_CODIGO is not null then
       open  cpk1_carrito(:new.USR_CODIGO);
       fetch cpk1_carrito into dummy;
       found := cpk1_carrito%FOUND;
       close cpk1_carrito;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "CARRITO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_CARRITO before update
of CAR_CODIGO,
   USR_CODIGO
on CARRITO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_carrito(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "DETALLE_CARRITO"
    cursor cfk1_detalle_carrito(var_car_codigo varchar) is
       select 1
       from   DETALLE_CARRITO
       where  CAR_CODIGO = var_car_codigo
        and   var_car_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "PEDIDO"
    cursor cfk2_pedido(var_car_codigo varchar) is
       select 1
       from   PEDIDO
       where  CAR_CODIGO = var_car_codigo
        and   var_car_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "USUARIO" must exist when updating a child in "CARRITO"
    if (:new.USR_CODIGO is not null) and (seq = 0) then
       open  cpk1_carrito(:new.USR_CODIGO);
       fetch cpk1_carrito into dummy;
       found := cpk1_carrito%FOUND;
       close cpk1_carrito;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "CARRITO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "CARRITO" if children still exist in "DETALLE_CARRITO"
    if (updating('CAR_CODIGO') and :old.CAR_CODIGO != :new.CAR_CODIGO) then
       open  cfk1_detalle_carrito(:old.CAR_CODIGO);
       fetch cfk1_detalle_carrito into dummy;
       found := cfk1_detalle_carrito%FOUND;
       close cfk1_detalle_carrito;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "DETALLE_CARRITO". Cannot modify parent code in "CARRITO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "CARRITO" if children still exist in "PEDIDO"
    if (updating('CAR_CODIGO') and :old.CAR_CODIGO != :new.CAR_CODIGO) then
       open  cfk2_pedido(:old.CAR_CODIGO);
       fetch cfk2_pedido into dummy;
       found := cfk2_pedido%FOUND;
       close cfk2_pedido;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "PEDIDO". Cannot modify parent code in "CARRITO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_CATEGORIA before delete
on CATEGORIA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "PRODUCTO"
    cursor cfk1_producto(var_cat_codigo varchar) is
       select 1
       from   PRODUCTO
       where  CAT_CODIGO = var_cat_codigo
        and   var_cat_codigo is not null;

begin
    --  Cannot delete parent "CATEGORIA" if children still exist in "PRODUCTO"
    open  cfk1_producto(:old.CAT_CODIGO);
    fetch cfk1_producto into dummy;
    found := cfk1_producto%FOUND;
    close cfk1_producto;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "PRODUCTO". Cannot delete parent "CATEGORIA".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_CATEGORIA before update
of CAT_CODIGO
on CATEGORIA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of UpdateParentRestrict constraint for "PRODUCTO"
    cursor cfk1_producto(var_cat_codigo varchar) is
       select 1
       from   PRODUCTO
       where  CAT_CODIGO = var_cat_codigo
        and   var_cat_codigo is not null;

begin
    --  Cannot modify parent code in "CATEGORIA" if children still exist in "PRODUCTO"
    if (updating('CAT_CODIGO') and :old.CAT_CODIGO != :new.CAT_CODIGO) then
       open  cfk1_producto(:old.CAT_CODIGO);
       fetch cfk1_producto into dummy;
       found := cfk1_producto%FOUND;
       close cfk1_producto;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "PRODUCTO". Cannot modify parent code in "CATEGORIA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_DESCUENTO before delete
on DESCUENTO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "DETALLE_PEDIDO"
    cursor cfk1_detalle_pedido(var_des_codigo number) is
       select 1
       from   DETALLE_PEDIDO
       where  DES_CODIGO = var_des_codigo
        and   var_des_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "PEDIDO"
    cursor cfk2_pedido(var_des_codigo number) is
       select 1
       from   PEDIDO
       where  DES_CODIGO = var_des_codigo
        and   var_des_codigo is not null;

begin
    --  Cannot delete parent "DESCUENTO" if children still exist in "DETALLE_PEDIDO"
    open  cfk1_detalle_pedido(:old.DES_CODIGO);
    fetch cfk1_detalle_pedido into dummy;
    found := cfk1_detalle_pedido%FOUND;
    close cfk1_detalle_pedido;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "DETALLE_PEDIDO". Cannot delete parent "DESCUENTO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "DESCUENTO" if children still exist in "PEDIDO"
    open  cfk2_pedido(:old.DES_CODIGO);
    fetch cfk2_pedido into dummy;
    found := cfk2_pedido%FOUND;
    close cfk2_pedido;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "PEDIDO". Cannot delete parent "DESCUENTO".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_DESCUENTO before update
of DES_CODIGO
on DESCUENTO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of UpdateParentRestrict constraint for "DETALLE_PEDIDO"
    cursor cfk1_detalle_pedido(var_des_codigo number) is
       select 1
       from   DETALLE_PEDIDO
       where  DES_CODIGO = var_des_codigo
        and   var_des_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "PEDIDO"
    cursor cfk2_pedido(var_des_codigo number) is
       select 1
       from   PEDIDO
       where  DES_CODIGO = var_des_codigo
        and   var_des_codigo is not null;

begin
    --  Cannot modify parent code in "DESCUENTO" if children still exist in "DETALLE_PEDIDO"
    if (updating('DES_CODIGO') and :old.DES_CODIGO != :new.DES_CODIGO) then
       open  cfk1_detalle_pedido(:old.DES_CODIGO);
       fetch cfk1_detalle_pedido into dummy;
       found := cfk1_detalle_pedido%FOUND;
       close cfk1_detalle_pedido;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "DETALLE_PEDIDO". Cannot modify parent code in "DESCUENTO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "DESCUENTO" if children still exist in "PEDIDO"
    if (updating('DES_CODIGO') and :old.DES_CODIGO != :new.DES_CODIGO) then
       open  cfk2_pedido(:old.DES_CODIGO);
       fetch cfk2_pedido into dummy;
       found := cfk2_pedido%FOUND;
       close cfk2_pedido;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "PEDIDO". Cannot modify parent code in "DESCUENTO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_DETALLE_CARRITO before insert
on DETALLE_CARRITO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "CARRITO"
    cursor cpk1_detalle_carrito(var_car_codigo varchar) is
       select 1
       from   CARRITO
       where  CAR_CODIGO = var_car_codigo
        and   var_car_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "PRESENTACION"
    cursor cpk2_detalle_carrito(var_pre_codigo varchar) is
       select 1
       from   PRESENTACION
       where  PRE_CODIGO = var_pre_codigo
        and   var_pre_codigo is not null;

begin
    --  Parent "CARRITO" must exist when inserting a child in "DETALLE_CARRITO"
    if :new.CAR_CODIGO is not null then
       open  cpk1_detalle_carrito(:new.CAR_CODIGO);
       fetch cpk1_detalle_carrito into dummy;
       found := cpk1_detalle_carrito%FOUND;
       close cpk1_detalle_carrito;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "CARRITO". Cannot create child in "DETALLE_CARRITO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "PRESENTACION" must exist when inserting a child in "DETALLE_CARRITO"
    if :new.PRE_CODIGO is not null then
       open  cpk2_detalle_carrito(:new.PRE_CODIGO);
       fetch cpk2_detalle_carrito into dummy;
       found := cpk2_detalle_carrito%FOUND;
       close cpk2_detalle_carrito;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "PRESENTACION". Cannot create child in "DETALLE_CARRITO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_DETALLE_CARRITO before update
of PRE_CODIGO,
   CAR_CODIGO
on DETALLE_CARRITO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "CARRITO"
    cursor cpk1_detalle_carrito(var_car_codigo varchar) is
       select 1
       from   CARRITO
       where  CAR_CODIGO = var_car_codigo
        and   var_car_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "PRESENTACION"
    cursor cpk2_detalle_carrito(var_pre_codigo varchar) is
       select 1
       from   PRESENTACION
       where  PRE_CODIGO = var_pre_codigo
        and   var_pre_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "CARRITO" must exist when updating a child in "DETALLE_CARRITO"
    if (:new.CAR_CODIGO is not null) and (seq = 0) then
       open  cpk1_detalle_carrito(:new.CAR_CODIGO);
       fetch cpk1_detalle_carrito into dummy;
       found := cpk1_detalle_carrito%FOUND;
       close cpk1_detalle_carrito;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "CARRITO". Cannot update child in "DETALLE_CARRITO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "PRESENTACION" must exist when updating a child in "DETALLE_CARRITO"
    if (:new.PRE_CODIGO is not null) and (seq = 0) then
       open  cpk2_detalle_carrito(:new.PRE_CODIGO);
       fetch cpk2_detalle_carrito into dummy;
       found := cpk2_detalle_carrito%FOUND;
       close cpk2_detalle_carrito;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "PRESENTACION". Cannot update child in "DETALLE_CARRITO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_DETALLE_PEDIDO before insert
on DETALLE_PEDIDO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "DESCUENTO"
    cursor cpk1_detalle_pedido(var_des_codigo number) is
       select 1
       from   DESCUENTO
       where  DES_CODIGO = var_des_codigo
        and   var_des_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "PEDIDO"
    cursor cpk2_detalle_pedido(var_ped_codigo varchar) is
       select 1
       from   PEDIDO
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "PRESENTACION"
    cursor cpk3_detalle_pedido(var_pre_codigo varchar) is
       select 1
       from   PRESENTACION
       where  PRE_CODIGO = var_pre_codigo
        and   var_pre_codigo is not null;

begin
    --  Parent "DESCUENTO" must exist when inserting a child in "DETALLE_PEDIDO"
    if :new.DES_CODIGO is not null then
       open  cpk1_detalle_pedido(:new.DES_CODIGO);
       fetch cpk1_detalle_pedido into dummy;
       found := cpk1_detalle_pedido%FOUND;
       close cpk1_detalle_pedido;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "DESCUENTO". Cannot create child in "DETALLE_PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "PEDIDO" must exist when inserting a child in "DETALLE_PEDIDO"
    if :new.PED_CODIGO is not null then
       open  cpk2_detalle_pedido(:new.PED_CODIGO);
       fetch cpk2_detalle_pedido into dummy;
       found := cpk2_detalle_pedido%FOUND;
       close cpk2_detalle_pedido;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "PEDIDO". Cannot create child in "DETALLE_PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "PRESENTACION" must exist when inserting a child in "DETALLE_PEDIDO"
    if :new.PRE_CODIGO is not null then
       open  cpk3_detalle_pedido(:new.PRE_CODIGO);
       fetch cpk3_detalle_pedido into dummy;
       found := cpk3_detalle_pedido%FOUND;
       close cpk3_detalle_pedido;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "PRESENTACION". Cannot create child in "DETALLE_PEDIDO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_DETALLE_PEDIDO before update
of PRE_CODIGO,
   PED_CODIGO,
   DES_CODIGO
on DETALLE_PEDIDO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "DESCUENTO"
    cursor cpk1_detalle_pedido(var_des_codigo number) is
       select 1
       from   DESCUENTO
       where  DES_CODIGO = var_des_codigo
        and   var_des_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "PEDIDO"
    cursor cpk2_detalle_pedido(var_ped_codigo varchar) is
       select 1
       from   PEDIDO
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "PRESENTACION"
    cursor cpk3_detalle_pedido(var_pre_codigo varchar) is
       select 1
       from   PRESENTACION
       where  PRE_CODIGO = var_pre_codigo
        and   var_pre_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "DESCUENTO" must exist when updating a child in "DETALLE_PEDIDO"
    if (:new.DES_CODIGO is not null) and (seq = 0) then
       open  cpk1_detalle_pedido(:new.DES_CODIGO);
       fetch cpk1_detalle_pedido into dummy;
       found := cpk1_detalle_pedido%FOUND;
       close cpk1_detalle_pedido;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "DESCUENTO". Cannot update child in "DETALLE_PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "PEDIDO" must exist when updating a child in "DETALLE_PEDIDO"
    if (:new.PED_CODIGO is not null) and (seq = 0) then
       open  cpk2_detalle_pedido(:new.PED_CODIGO);
       fetch cpk2_detalle_pedido into dummy;
       found := cpk2_detalle_pedido%FOUND;
       close cpk2_detalle_pedido;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "PEDIDO". Cannot update child in "DETALLE_PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "PRESENTACION" must exist when updating a child in "DETALLE_PEDIDO"
    if (:new.PRE_CODIGO is not null) and (seq = 0) then
       open  cpk3_detalle_pedido(:new.PRE_CODIGO);
       fetch cpk3_detalle_pedido into dummy;
       found := cpk3_detalle_pedido%FOUND;
       close cpk3_detalle_pedido;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "PRESENTACION". Cannot update child in "DETALLE_PEDIDO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_DIRECCION before delete
on DIRECCION for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "PEDIDO"
    cursor cfk1_pedido(var_dir_codigo varchar) is
       select 1
       from   PEDIDO
       where  DIR_CODIGO = var_dir_codigo
        and   var_dir_codigo is not null;

begin
    --  Cannot delete parent "DIRECCION" if children still exist in "PEDIDO"
    open  cfk1_pedido(:old.DIR_CODIGO);
    fetch cfk1_pedido into dummy;
    found := cfk1_pedido%FOUND;
    close cfk1_pedido;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "PEDIDO". Cannot delete parent "DIRECCION".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_DIRECCION before insert
on DIRECCION for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_direccion(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Parent "USUARIO" must exist when inserting a child in "DIRECCION"
    if :new.USR_CODIGO is not null then
       open  cpk1_direccion(:new.USR_CODIGO);
       fetch cpk1_direccion into dummy;
       found := cpk1_direccion%FOUND;
       close cpk1_direccion;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "DIRECCION".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_DIRECCION before update
of DIR_CODIGO,
   USR_CODIGO
on DIRECCION for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_direccion(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "PEDIDO"
    cursor cfk1_pedido(var_dir_codigo varchar) is
       select 1
       from   PEDIDO
       where  DIR_CODIGO = var_dir_codigo
        and   var_dir_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "USUARIO" must exist when updating a child in "DIRECCION"
    if (:new.USR_CODIGO is not null) and (seq = 0) then
       open  cpk1_direccion(:new.USR_CODIGO);
       fetch cpk1_direccion into dummy;
       found := cpk1_direccion%FOUND;
       close cpk1_direccion;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "DIRECCION".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "DIRECCION" if children still exist in "PEDIDO"
    if (updating('DIR_CODIGO') and :old.DIR_CODIGO != :new.DIR_CODIGO) then
       open  cfk1_pedido(:old.DIR_CODIGO);
       fetch cfk1_pedido into dummy;
       found := cfk1_pedido%FOUND;
       close cfk1_pedido;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "PEDIDO". Cannot modify parent code in "DIRECCION".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_ENTREGA before delete
on ENTREGA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "HISTORIAL_ENTREGA"
    cursor cfk1_historial_entrega(var_ent_codigo varchar) is
       select 1
       from   HISTORIAL_ENTREGA
       where  ENT_CODIGO = var_ent_codigo
        and   var_ent_codigo is not null;

begin
    --  Cannot delete parent "ENTREGA" if children still exist in "HISTORIAL_ENTREGA"
    open  cfk1_historial_entrega(:old.ENT_CODIGO);
    fetch cfk1_historial_entrega into dummy;
    found := cfk1_historial_entrega%FOUND;
    close cfk1_historial_entrega;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "HISTORIAL_ENTREGA". Cannot delete parent "ENTREGA".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_ENTREGA before insert
on ENTREGA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "PEDIDO"
    cursor cpk1_entrega(var_ped_codigo varchar) is
       select 1
       from   PEDIDO
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "REPARTIDOR"
    cursor cpk2_entrega(var_rep_codigo varchar) is
       select 1
       from   REPARTIDOR
       where  REP_CODIGO = var_rep_codigo
        and   var_rep_codigo is not null;

begin
    --  Parent "PEDIDO" must exist when inserting a child in "ENTREGA"
    if :new.PED_CODIGO is not null then
       open  cpk1_entrega(:new.PED_CODIGO);
       fetch cpk1_entrega into dummy;
       found := cpk1_entrega%FOUND;
       close cpk1_entrega;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "PEDIDO". Cannot create child in "ENTREGA".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "REPARTIDOR" must exist when inserting a child in "ENTREGA"
    if :new.REP_CODIGO is not null then
       open  cpk2_entrega(:new.REP_CODIGO);
       fetch cpk2_entrega into dummy;
       found := cpk2_entrega%FOUND;
       close cpk2_entrega;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "REPARTIDOR". Cannot create child in "ENTREGA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_ENTREGA before update
of ENT_CODIGO,
   PED_CODIGO,
   REP_CODIGO
on ENTREGA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "PEDIDO"
    cursor cpk1_entrega(var_ped_codigo varchar) is
       select 1
       from   PEDIDO
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "REPARTIDOR"
    cursor cpk2_entrega(var_rep_codigo varchar) is
       select 1
       from   REPARTIDOR
       where  REP_CODIGO = var_rep_codigo
        and   var_rep_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "HISTORIAL_ENTREGA"
    cursor cfk1_historial_entrega(var_ent_codigo varchar) is
       select 1
       from   HISTORIAL_ENTREGA
       where  ENT_CODIGO = var_ent_codigo
        and   var_ent_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "PEDIDO" must exist when updating a child in "ENTREGA"
    if (:new.PED_CODIGO is not null) and (seq = 0) then
       open  cpk1_entrega(:new.PED_CODIGO);
       fetch cpk1_entrega into dummy;
       found := cpk1_entrega%FOUND;
       close cpk1_entrega;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "PEDIDO". Cannot update child in "ENTREGA".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "REPARTIDOR" must exist when updating a child in "ENTREGA"
    if (:new.REP_CODIGO is not null) and (seq = 0) then
       open  cpk2_entrega(:new.REP_CODIGO);
       fetch cpk2_entrega into dummy;
       found := cpk2_entrega%FOUND;
       close cpk2_entrega;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "REPARTIDOR". Cannot update child in "ENTREGA".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "ENTREGA" if children still exist in "HISTORIAL_ENTREGA"
    if (updating('ENT_CODIGO') and :old.ENT_CODIGO != :new.ENT_CODIGO) then
       open  cfk1_historial_entrega(:old.ENT_CODIGO);
       fetch cfk1_historial_entrega into dummy;
       found := cfk1_historial_entrega%FOUND;
       close cfk1_historial_entrega;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "HISTORIAL_ENTREGA". Cannot modify parent code in "ENTREGA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_ESTADO_ENTREGA before delete
on ESTADO_ENTREGA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "HISTORIAL_ENTREGA"
    cursor cfk1_historial_entrega(var_est_codigo number) is
       select 1
       from   HISTORIAL_ENTREGA
       where  EST_CODIGO = var_est_codigo
        and   var_est_codigo is not null;

begin
    --  Cannot delete parent "ESTADO_ENTREGA" if children still exist in "HISTORIAL_ENTREGA"
    open  cfk1_historial_entrega(:old.EST_CODIGO);
    fetch cfk1_historial_entrega into dummy;
    found := cfk1_historial_entrega%FOUND;
    close cfk1_historial_entrega;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "HISTORIAL_ENTREGA". Cannot delete parent "ESTADO_ENTREGA".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_ESTADO_ENTREGA before update
of EST_CODIGO
on ESTADO_ENTREGA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of UpdateParentRestrict constraint for "HISTORIAL_ENTREGA"
    cursor cfk1_historial_entrega(var_est_codigo number) is
       select 1
       from   HISTORIAL_ENTREGA
       where  EST_CODIGO = var_est_codigo
        and   var_est_codigo is not null;

begin
    --  Cannot modify parent code in "ESTADO_ENTREGA" if children still exist in "HISTORIAL_ENTREGA"
    if (updating('EST_CODIGO') and :old.EST_CODIGO != :new.EST_CODIGO) then
       open  cfk1_historial_entrega(:old.EST_CODIGO);
       fetch cfk1_historial_entrega into dummy;
       found := cfk1_historial_entrega%FOUND;
       close cfk1_historial_entrega;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "HISTORIAL_ENTREGA". Cannot modify parent code in "ESTADO_ENTREGA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_EVIDENCIA_ENTREGA before insert
on EVIDENCIA_ENTREGA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "HISTORIAL_ENTREGA"
    cursor cpk1_evidencia_entrega(var_his_codigo number) is
       select 1
       from   HISTORIAL_ENTREGA
       where  HIS_CODIGO = var_his_codigo
        and   var_his_codigo is not null;

begin
    --  Parent "HISTORIAL_ENTREGA" must exist when inserting a child in "EVIDENCIA_ENTREGA"
    if :new.HIS_CODIGO is not null then
       open  cpk1_evidencia_entrega(:new.HIS_CODIGO);
       fetch cpk1_evidencia_entrega into dummy;
       found := cpk1_evidencia_entrega%FOUND;
       close cpk1_evidencia_entrega;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "HISTORIAL_ENTREGA". Cannot create child in "EVIDENCIA_ENTREGA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_EVIDENCIA_ENTREGA before update
of EVI_CODIGO,
   HIS_CODIGO
on EVIDENCIA_ENTREGA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "HISTORIAL_ENTREGA"
    cursor cpk1_evidencia_entrega(var_his_codigo number) is
       select 1
       from   HISTORIAL_ENTREGA
       where  HIS_CODIGO = var_his_codigo
        and   var_his_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "HISTORIAL_ENTREGA" must exist when updating a child in "EVIDENCIA_ENTREGA"
    if (:new.HIS_CODIGO is not null) and (seq = 0) then
       open  cpk1_evidencia_entrega(:new.HIS_CODIGO);
       fetch cpk1_evidencia_entrega into dummy;
       found := cpk1_evidencia_entrega%FOUND;
       close cpk1_evidencia_entrega;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "HISTORIAL_ENTREGA". Cannot update child in "EVIDENCIA_ENTREGA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_FAVORITO before insert
on FAVORITO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "PRODUCTO"
    cursor cpk1_favorito(var_prd_codigo varchar) is
       select 1
       from   PRODUCTO
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk2_favorito(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Parent "PRODUCTO" must exist when inserting a child in "FAVORITO"
    if :new.PRD_CODIGO is not null then
       open  cpk1_favorito(:new.PRD_CODIGO);
       fetch cpk1_favorito into dummy;
       found := cpk1_favorito%FOUND;
       close cpk1_favorito;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "PRODUCTO". Cannot create child in "FAVORITO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when inserting a child in "FAVORITO"
    if :new.USR_CODIGO is not null then
       open  cpk2_favorito(:new.USR_CODIGO);
       fetch cpk2_favorito into dummy;
       found := cpk2_favorito%FOUND;
       close cpk2_favorito;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "FAVORITO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_FAVORITO before update
of USR_CODIGO,
   PRD_CODIGO
on FAVORITO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "PRODUCTO"
    cursor cpk1_favorito(var_prd_codigo varchar) is
       select 1
       from   PRODUCTO
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk2_favorito(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "PRODUCTO" must exist when updating a child in "FAVORITO"
    if (:new.PRD_CODIGO is not null) and (seq = 0) then
       open  cpk1_favorito(:new.PRD_CODIGO);
       fetch cpk1_favorito into dummy;
       found := cpk1_favorito%FOUND;
       close cpk1_favorito;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "PRODUCTO". Cannot update child in "FAVORITO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when updating a child in "FAVORITO"
    if (:new.USR_CODIGO is not null) and (seq = 0) then
       open  cpk2_favorito(:new.USR_CODIGO);
       fetch cpk2_favorito into dummy;
       found := cpk2_favorito%FOUND;
       close cpk2_favorito;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "FAVORITO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_HISTORIAL_ENTREGA before delete
on HISTORIAL_ENTREGA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "EVIDENCIA_ENTREGA"
    cursor cfk1_evidencia_entrega(var_his_codigo number) is
       select 1
       from   EVIDENCIA_ENTREGA
       where  HIS_CODIGO = var_his_codigo
        and   var_his_codigo is not null;

begin
    --  Cannot delete parent "HISTORIAL_ENTREGA" if children still exist in "EVIDENCIA_ENTREGA"
    open  cfk1_evidencia_entrega(:old.HIS_CODIGO);
    fetch cfk1_evidencia_entrega into dummy;
    found := cfk1_evidencia_entrega%FOUND;
    close cfk1_evidencia_entrega;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "EVIDENCIA_ENTREGA". Cannot delete parent "HISTORIAL_ENTREGA".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_HISTORIAL_ENTREGA before insert
on HISTORIAL_ENTREGA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "ENTREGA"
    cursor cpk1_historial_entrega(var_ent_codigo varchar) is
       select 1
       from   ENTREGA
       where  ENT_CODIGO = var_ent_codigo
        and   var_ent_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "ESTADO_ENTREGA"
    cursor cpk2_historial_entrega(var_est_codigo number) is
       select 1
       from   ESTADO_ENTREGA
       where  EST_CODIGO = var_est_codigo
        and   var_est_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk3_historial_entrega(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Parent "ENTREGA" must exist when inserting a child in "HISTORIAL_ENTREGA"
    if :new.ENT_CODIGO is not null then
       open  cpk1_historial_entrega(:new.ENT_CODIGO);
       fetch cpk1_historial_entrega into dummy;
       found := cpk1_historial_entrega%FOUND;
       close cpk1_historial_entrega;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "ENTREGA". Cannot create child in "HISTORIAL_ENTREGA".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "ESTADO_ENTREGA" must exist when inserting a child in "HISTORIAL_ENTREGA"
    if :new.EST_CODIGO is not null then
       open  cpk2_historial_entrega(:new.EST_CODIGO);
       fetch cpk2_historial_entrega into dummy;
       found := cpk2_historial_entrega%FOUND;
       close cpk2_historial_entrega;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "ESTADO_ENTREGA". Cannot create child in "HISTORIAL_ENTREGA".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when inserting a child in "HISTORIAL_ENTREGA"
    if :new.USR_CODIGO is not null then
       open  cpk3_historial_entrega(:new.USR_CODIGO);
       fetch cpk3_historial_entrega into dummy;
       found := cpk3_historial_entrega%FOUND;
       close cpk3_historial_entrega;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "HISTORIAL_ENTREGA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_HISTORIAL_ENTREGA before update
of HIS_CODIGO,
   ENT_CODIGO,
   EST_CODIGO,
   USR_CODIGO
on HISTORIAL_ENTREGA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "ENTREGA"
    cursor cpk1_historial_entrega(var_ent_codigo varchar) is
       select 1
       from   ENTREGA
       where  ENT_CODIGO = var_ent_codigo
        and   var_ent_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "ESTADO_ENTREGA"
    cursor cpk2_historial_entrega(var_est_codigo number) is
       select 1
       from   ESTADO_ENTREGA
       where  EST_CODIGO = var_est_codigo
        and   var_est_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk3_historial_entrega(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "EVIDENCIA_ENTREGA"
    cursor cfk1_evidencia_entrega(var_his_codigo number) is
       select 1
       from   EVIDENCIA_ENTREGA
       where  HIS_CODIGO = var_his_codigo
        and   var_his_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "ENTREGA" must exist when updating a child in "HISTORIAL_ENTREGA"
    if (:new.ENT_CODIGO is not null) and (seq = 0) then
       open  cpk1_historial_entrega(:new.ENT_CODIGO);
       fetch cpk1_historial_entrega into dummy;
       found := cpk1_historial_entrega%FOUND;
       close cpk1_historial_entrega;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "ENTREGA". Cannot update child in "HISTORIAL_ENTREGA".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "ESTADO_ENTREGA" must exist when updating a child in "HISTORIAL_ENTREGA"
    if (:new.EST_CODIGO is not null) and (seq = 0) then
       open  cpk2_historial_entrega(:new.EST_CODIGO);
       fetch cpk2_historial_entrega into dummy;
       found := cpk2_historial_entrega%FOUND;
       close cpk2_historial_entrega;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "ESTADO_ENTREGA". Cannot update child in "HISTORIAL_ENTREGA".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when updating a child in "HISTORIAL_ENTREGA"
    if (:new.USR_CODIGO is not null) and (seq = 0) then
       open  cpk3_historial_entrega(:new.USR_CODIGO);
       fetch cpk3_historial_entrega into dummy;
       found := cpk3_historial_entrega%FOUND;
       close cpk3_historial_entrega;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "HISTORIAL_ENTREGA".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "HISTORIAL_ENTREGA" if children still exist in "EVIDENCIA_ENTREGA"
    if (updating('HIS_CODIGO') and :old.HIS_CODIGO != :new.HIS_CODIGO) then
       open  cfk1_evidencia_entrega(:old.HIS_CODIGO);
       fetch cfk1_evidencia_entrega into dummy;
       found := cfk1_evidencia_entrega%FOUND;
       close cfk1_evidencia_entrega;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "EVIDENCIA_ENTREGA". Cannot modify parent code in "HISTORIAL_ENTREGA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_METODO_PAGO before delete
on METODO_PAGO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "PAGO"
    cursor cfk1_pago(var_met_codigo varchar) is
       select 1
       from   PAGO
       where  MET_CODIGO = var_met_codigo
        and   var_met_codigo is not null;

begin
    --  Cannot delete parent "METODO_PAGO" if children still exist in "PAGO"
    open  cfk1_pago(:old.MET_CODIGO);
    fetch cfk1_pago into dummy;
    found := cfk1_pago%FOUND;
    close cfk1_pago;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "PAGO". Cannot delete parent "METODO_PAGO".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_METODO_PAGO before update
of MET_CODIGO
on METODO_PAGO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of UpdateParentRestrict constraint for "PAGO"
    cursor cfk1_pago(var_met_codigo varchar) is
       select 1
       from   PAGO
       where  MET_CODIGO = var_met_codigo
        and   var_met_codigo is not null;

begin
    --  Cannot modify parent code in "METODO_PAGO" if children still exist in "PAGO"
    if (updating('MET_CODIGO') and :old.MET_CODIGO != :new.MET_CODIGO) then
       open  cfk1_pago(:old.MET_CODIGO);
       fetch cfk1_pago into dummy;
       found := cfk1_pago%FOUND;
       close cfk1_pago;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "PAGO". Cannot modify parent code in "METODO_PAGO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_ORDEN_COBRO before delete
on ORDEN_COBRO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "PAGO"
    cursor cfk1_pago(var_orc_codigo varchar) is
       select 1
       from   PAGO
       where  ORC_CODIGO = var_orc_codigo
        and   var_orc_codigo is not null;

begin
    --  Cannot delete parent "ORDEN_COBRO" if children still exist in "PAGO"
    open  cfk1_pago(:old.ORC_CODIGO);
    fetch cfk1_pago into dummy;
    found := cfk1_pago%FOUND;
    close cfk1_pago;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "PAGO". Cannot delete parent "ORDEN_COBRO".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_ORDEN_COBRO before insert
on ORDEN_COBRO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "PEDIDO"
    cursor cpk1_orden_cobro(var_ped_codigo varchar) is
       select 1
       from   PEDIDO
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;

begin
    --  Parent "PEDIDO" must exist when inserting a child in "ORDEN_COBRO"
    if :new.PED_CODIGO is not null then
       open  cpk1_orden_cobro(:new.PED_CODIGO);
       fetch cpk1_orden_cobro into dummy;
       found := cpk1_orden_cobro%FOUND;
       close cpk1_orden_cobro;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "PEDIDO". Cannot create child in "ORDEN_COBRO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_ORDEN_COBRO before update
of ORC_CODIGO,
   PED_CODIGO
on ORDEN_COBRO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "PEDIDO"
    cursor cpk1_orden_cobro(var_ped_codigo varchar) is
       select 1
       from   PEDIDO
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "PAGO"
    cursor cfk1_pago(var_orc_codigo varchar) is
       select 1
       from   PAGO
       where  ORC_CODIGO = var_orc_codigo
        and   var_orc_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "PEDIDO" must exist when updating a child in "ORDEN_COBRO"
    if (:new.PED_CODIGO is not null) and (seq = 0) then
       open  cpk1_orden_cobro(:new.PED_CODIGO);
       fetch cpk1_orden_cobro into dummy;
       found := cpk1_orden_cobro%FOUND;
       close cpk1_orden_cobro;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "PEDIDO". Cannot update child in "ORDEN_COBRO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "ORDEN_COBRO" if children still exist in "PAGO"
    if (updating('ORC_CODIGO') and :old.ORC_CODIGO != :new.ORC_CODIGO) then
       open  cfk1_pago(:old.ORC_CODIGO);
       fetch cfk1_pago into dummy;
       found := cfk1_pago%FOUND;
       close cfk1_pago;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "PAGO". Cannot modify parent code in "ORDEN_COBRO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_PAGO before insert
on PAGO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "METODO_PAGO"
    cursor cpk1_pago(var_met_codigo varchar) is
       select 1
       from   METODO_PAGO
       where  MET_CODIGO = var_met_codigo
        and   var_met_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "ORDEN_COBRO"
    cursor cpk2_pago(var_orc_codigo varchar) is
       select 1
       from   ORDEN_COBRO
       where  ORC_CODIGO = var_orc_codigo
        and   var_orc_codigo is not null;

begin
    --  Parent "METODO_PAGO" must exist when inserting a child in "PAGO"
    if :new.MET_CODIGO is not null then
       open  cpk1_pago(:new.MET_CODIGO);
       fetch cpk1_pago into dummy;
       found := cpk1_pago%FOUND;
       close cpk1_pago;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "METODO_PAGO". Cannot create child in "PAGO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "ORDEN_COBRO" must exist when inserting a child in "PAGO"
    if :new.ORC_CODIGO is not null then
       open  cpk2_pago(:new.ORC_CODIGO);
       fetch cpk2_pago into dummy;
       found := cpk2_pago%FOUND;
       close cpk2_pago;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "ORDEN_COBRO". Cannot create child in "PAGO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_PAGO before update
of PAG_CODIGO,
   MET_CODIGO,
   ORC_CODIGO
on PAGO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "METODO_PAGO"
    cursor cpk1_pago(var_met_codigo varchar) is
       select 1
       from   METODO_PAGO
       where  MET_CODIGO = var_met_codigo
        and   var_met_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "ORDEN_COBRO"
    cursor cpk2_pago(var_orc_codigo varchar) is
       select 1
       from   ORDEN_COBRO
       where  ORC_CODIGO = var_orc_codigo
        and   var_orc_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "METODO_PAGO" must exist when updating a child in "PAGO"
    if (:new.MET_CODIGO is not null) and (seq = 0) then
       open  cpk1_pago(:new.MET_CODIGO);
       fetch cpk1_pago into dummy;
       found := cpk1_pago%FOUND;
       close cpk1_pago;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "METODO_PAGO". Cannot update child in "PAGO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "ORDEN_COBRO" must exist when updating a child in "PAGO"
    if (:new.ORC_CODIGO is not null) and (seq = 0) then
       open  cpk2_pago(:new.ORC_CODIGO);
       fetch cpk2_pago into dummy;
       found := cpk2_pago%FOUND;
       close cpk2_pago;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "ORDEN_COBRO". Cannot update child in "PAGO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_PEDIDO before delete
on PEDIDO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "DETALLE_PEDIDO"
    cursor cfk1_detalle_pedido(var_ped_codigo varchar) is
       select 1
       from   DETALLE_PEDIDO
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "ENTREGA"
    cursor cfk2_entrega(var_ped_codigo varchar) is
       select 1
       from   ENTREGA
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "ORDEN_COBRO"
    cursor cfk3_orden_cobro(var_ped_codigo varchar) is
       select 1
       from   ORDEN_COBRO
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;

begin
    --  Cannot delete parent "PEDIDO" if children still exist in "DETALLE_PEDIDO"
    open  cfk1_detalle_pedido(:old.PED_CODIGO);
    fetch cfk1_detalle_pedido into dummy;
    found := cfk1_detalle_pedido%FOUND;
    close cfk1_detalle_pedido;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "DETALLE_PEDIDO". Cannot delete parent "PEDIDO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "PEDIDO" if children still exist in "ENTREGA"
    open  cfk2_entrega(:old.PED_CODIGO);
    fetch cfk2_entrega into dummy;
    found := cfk2_entrega%FOUND;
    close cfk2_entrega;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "ENTREGA". Cannot delete parent "PEDIDO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "PEDIDO" if children still exist in "ORDEN_COBRO"
    open  cfk3_orden_cobro(:old.PED_CODIGO);
    fetch cfk3_orden_cobro into dummy;
    found := cfk3_orden_cobro%FOUND;
    close cfk3_orden_cobro;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "ORDEN_COBRO". Cannot delete parent "PEDIDO".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_PEDIDO before insert
on PEDIDO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "CARRITO"
    cursor cpk1_pedido(var_car_codigo varchar) is
       select 1
       from   CARRITO
       where  CAR_CODIGO = var_car_codigo
        and   var_car_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "DESCUENTO"
    cursor cpk2_pedido(var_des_codigo number) is
       select 1
       from   DESCUENTO
       where  DES_CODIGO = var_des_codigo
        and   var_des_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "DIRECCION"
    cursor cpk3_pedido(var_dir_codigo varchar) is
       select 1
       from   DIRECCION
       where  DIR_CODIGO = var_dir_codigo
        and   var_dir_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk4_pedido(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Parent "CARRITO" must exist when inserting a child in "PEDIDO"
    if :new.CAR_CODIGO is not null then
       open  cpk1_pedido(:new.CAR_CODIGO);
       fetch cpk1_pedido into dummy;
       found := cpk1_pedido%FOUND;
       close cpk1_pedido;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "CARRITO". Cannot create child in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "DESCUENTO" must exist when inserting a child in "PEDIDO"
    if :new.DES_CODIGO is not null then
       open  cpk2_pedido(:new.DES_CODIGO);
       fetch cpk2_pedido into dummy;
       found := cpk2_pedido%FOUND;
       close cpk2_pedido;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "DESCUENTO". Cannot create child in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "DIRECCION" must exist when inserting a child in "PEDIDO"
    if :new.DIR_CODIGO is not null then
       open  cpk3_pedido(:new.DIR_CODIGO);
       fetch cpk3_pedido into dummy;
       found := cpk3_pedido%FOUND;
       close cpk3_pedido;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "DIRECCION". Cannot create child in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when inserting a child in "PEDIDO"
    if :new.USR_CODIGO is not null then
       open  cpk4_pedido(:new.USR_CODIGO);
       fetch cpk4_pedido into dummy;
       found := cpk4_pedido%FOUND;
       close cpk4_pedido;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_PEDIDO before update
of PED_CODIGO,
   CAR_CODIGO,
   DES_CODIGO,
   DIR_CODIGO,
   USR_CODIGO
on PEDIDO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "CARRITO"
    cursor cpk1_pedido(var_car_codigo varchar) is
       select 1
       from   CARRITO
       where  CAR_CODIGO = var_car_codigo
        and   var_car_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "DESCUENTO"
    cursor cpk2_pedido(var_des_codigo number) is
       select 1
       from   DESCUENTO
       where  DES_CODIGO = var_des_codigo
        and   var_des_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "DIRECCION"
    cursor cpk3_pedido(var_dir_codigo varchar) is
       select 1
       from   DIRECCION
       where  DIR_CODIGO = var_dir_codigo
        and   var_dir_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk4_pedido(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "DETALLE_PEDIDO"
    cursor cfk1_detalle_pedido(var_ped_codigo varchar) is
       select 1
       from   DETALLE_PEDIDO
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "ENTREGA"
    cursor cfk2_entrega(var_ped_codigo varchar) is
       select 1
       from   ENTREGA
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "ORDEN_COBRO"
    cursor cfk3_orden_cobro(var_ped_codigo varchar) is
       select 1
       from   ORDEN_COBRO
       where  PED_CODIGO = var_ped_codigo
        and   var_ped_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "CARRITO" must exist when updating a child in "PEDIDO"
    if (:new.CAR_CODIGO is not null) and (seq = 0) then
       open  cpk1_pedido(:new.CAR_CODIGO);
       fetch cpk1_pedido into dummy;
       found := cpk1_pedido%FOUND;
       close cpk1_pedido;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "CARRITO". Cannot update child in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "DESCUENTO" must exist when updating a child in "PEDIDO"
    if (:new.DES_CODIGO is not null) and (seq = 0) then
       open  cpk2_pedido(:new.DES_CODIGO);
       fetch cpk2_pedido into dummy;
       found := cpk2_pedido%FOUND;
       close cpk2_pedido;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "DESCUENTO". Cannot update child in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "DIRECCION" must exist when updating a child in "PEDIDO"
    if (:new.DIR_CODIGO is not null) and (seq = 0) then
       open  cpk3_pedido(:new.DIR_CODIGO);
       fetch cpk3_pedido into dummy;
       found := cpk3_pedido%FOUND;
       close cpk3_pedido;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "DIRECCION". Cannot update child in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when updating a child in "PEDIDO"
    if (:new.USR_CODIGO is not null) and (seq = 0) then
       open  cpk4_pedido(:new.USR_CODIGO);
       fetch cpk4_pedido into dummy;
       found := cpk4_pedido%FOUND;
       close cpk4_pedido;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "PEDIDO" if children still exist in "DETALLE_PEDIDO"
    if (updating('PED_CODIGO') and :old.PED_CODIGO != :new.PED_CODIGO) then
       open  cfk1_detalle_pedido(:old.PED_CODIGO);
       fetch cfk1_detalle_pedido into dummy;
       found := cfk1_detalle_pedido%FOUND;
       close cfk1_detalle_pedido;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "DETALLE_PEDIDO". Cannot modify parent code in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "PEDIDO" if children still exist in "ENTREGA"
    if (updating('PED_CODIGO') and :old.PED_CODIGO != :new.PED_CODIGO) then
       open  cfk2_entrega(:old.PED_CODIGO);
       fetch cfk2_entrega into dummy;
       found := cfk2_entrega%FOUND;
       close cfk2_entrega;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "ENTREGA". Cannot modify parent code in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "PEDIDO" if children still exist in "ORDEN_COBRO"
    if (updating('PED_CODIGO') and :old.PED_CODIGO != :new.PED_CODIGO) then
       open  cfk3_orden_cobro(:old.PED_CODIGO);
       fetch cfk3_orden_cobro into dummy;
       found := cfk3_orden_cobro%FOUND;
       close cfk3_orden_cobro;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "ORDEN_COBRO". Cannot modify parent code in "PEDIDO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_PRESENTACION before delete
on PRESENTACION for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "DETALLE_CARRITO"
    cursor cfk1_detalle_carrito(var_pre_codigo varchar) is
       select 1
       from   DETALLE_CARRITO
       where  PRE_CODIGO = var_pre_codigo
        and   var_pre_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "DETALLE_PEDIDO"
    cursor cfk2_detalle_pedido(var_pre_codigo varchar) is
       select 1
       from   DETALLE_PEDIDO
       where  PRE_CODIGO = var_pre_codigo
        and   var_pre_codigo is not null;

begin
    --  Cannot delete parent "PRESENTACION" if children still exist in "DETALLE_CARRITO"
    open  cfk1_detalle_carrito(:old.PRE_CODIGO);
    fetch cfk1_detalle_carrito into dummy;
    found := cfk1_detalle_carrito%FOUND;
    close cfk1_detalle_carrito;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "DETALLE_CARRITO". Cannot delete parent "PRESENTACION".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "PRESENTACION" if children still exist in "DETALLE_PEDIDO"
    open  cfk2_detalle_pedido(:old.PRE_CODIGO);
    fetch cfk2_detalle_pedido into dummy;
    found := cfk2_detalle_pedido%FOUND;
    close cfk2_detalle_pedido;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "DETALLE_PEDIDO". Cannot delete parent "PRESENTACION".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_PRESENTACION before insert
on PRESENTACION for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "PRODUCTO"
    cursor cpk1_presentacion(var_prd_codigo varchar) is
       select 1
       from   PRODUCTO
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "UNIDAD_MEDIDA"
    cursor cpk2_presentacion(var_unm_codigo varchar) is
       select 1
       from   UNIDAD_MEDIDA
       where  UNM_CODIGO = var_unm_codigo
        and   var_unm_codigo is not null;

begin
    --  Parent "PRODUCTO" must exist when inserting a child in "PRESENTACION"
    if :new.PRD_CODIGO is not null then
       open  cpk1_presentacion(:new.PRD_CODIGO);
       fetch cpk1_presentacion into dummy;
       found := cpk1_presentacion%FOUND;
       close cpk1_presentacion;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "PRODUCTO". Cannot create child in "PRESENTACION".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "UNIDAD_MEDIDA" must exist when inserting a child in "PRESENTACION"
    if :new.UNM_CODIGO is not null then
       open  cpk2_presentacion(:new.UNM_CODIGO);
       fetch cpk2_presentacion into dummy;
       found := cpk2_presentacion%FOUND;
       close cpk2_presentacion;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "UNIDAD_MEDIDA". Cannot create child in "PRESENTACION".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_PRESENTACION before update
of PRE_CODIGO,
   PRD_CODIGO,
   UNM_CODIGO
on PRESENTACION for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "PRODUCTO"
    cursor cpk1_presentacion(var_prd_codigo varchar) is
       select 1
       from   PRODUCTO
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "UNIDAD_MEDIDA"
    cursor cpk2_presentacion(var_unm_codigo varchar) is
       select 1
       from   UNIDAD_MEDIDA
       where  UNM_CODIGO = var_unm_codigo
        and   var_unm_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "DETALLE_CARRITO"
    cursor cfk1_detalle_carrito(var_pre_codigo varchar) is
       select 1
       from   DETALLE_CARRITO
       where  PRE_CODIGO = var_pre_codigo
        and   var_pre_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "DETALLE_PEDIDO"
    cursor cfk2_detalle_pedido(var_pre_codigo varchar) is
       select 1
       from   DETALLE_PEDIDO
       where  PRE_CODIGO = var_pre_codigo
        and   var_pre_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "PRODUCTO" must exist when updating a child in "PRESENTACION"
    if (:new.PRD_CODIGO is not null) and (seq = 0) then
       open  cpk1_presentacion(:new.PRD_CODIGO);
       fetch cpk1_presentacion into dummy;
       found := cpk1_presentacion%FOUND;
       close cpk1_presentacion;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "PRODUCTO". Cannot update child in "PRESENTACION".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "UNIDAD_MEDIDA" must exist when updating a child in "PRESENTACION"
    if (:new.UNM_CODIGO is not null) and (seq = 0) then
       open  cpk2_presentacion(:new.UNM_CODIGO);
       fetch cpk2_presentacion into dummy;
       found := cpk2_presentacion%FOUND;
       close cpk2_presentacion;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "UNIDAD_MEDIDA". Cannot update child in "PRESENTACION".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "PRESENTACION" if children still exist in "DETALLE_CARRITO"
    if (updating('PRE_CODIGO') and :old.PRE_CODIGO != :new.PRE_CODIGO) then
       open  cfk1_detalle_carrito(:old.PRE_CODIGO);
       fetch cfk1_detalle_carrito into dummy;
       found := cfk1_detalle_carrito%FOUND;
       close cfk1_detalle_carrito;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "DETALLE_CARRITO". Cannot modify parent code in "PRESENTACION".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "PRESENTACION" if children still exist in "DETALLE_PEDIDO"
    if (updating('PRE_CODIGO') and :old.PRE_CODIGO != :new.PRE_CODIGO) then
       open  cfk2_detalle_pedido(:old.PRE_CODIGO);
       fetch cfk2_detalle_pedido into dummy;
       found := cfk2_detalle_pedido%FOUND;
       close cfk2_detalle_pedido;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "DETALLE_PEDIDO". Cannot modify parent code in "PRESENTACION".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_PRODUCTO before delete
on PRODUCTO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "FAVORITO"
    cursor cfk1_favorito(var_prd_codigo varchar) is
       select 1
       from   FAVORITO
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "PRESENTACION"
    cursor cfk2_presentacion(var_prd_codigo varchar) is
       select 1
       from   PRESENTACION
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "RESENA"
    cursor cfk3_resena(var_prd_codigo varchar) is
       select 1
       from   RESENA
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;

begin
    --  Cannot delete parent "PRODUCTO" if children still exist in "FAVORITO"
    open  cfk1_favorito(:old.PRD_CODIGO);
    fetch cfk1_favorito into dummy;
    found := cfk1_favorito%FOUND;
    close cfk1_favorito;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "FAVORITO". Cannot delete parent "PRODUCTO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "PRODUCTO" if children still exist in "PRESENTACION"
    open  cfk2_presentacion(:old.PRD_CODIGO);
    fetch cfk2_presentacion into dummy;
    found := cfk2_presentacion%FOUND;
    close cfk2_presentacion;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "PRESENTACION". Cannot delete parent "PRODUCTO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "PRODUCTO" if children still exist in "RESENA"
    open  cfk3_resena(:old.PRD_CODIGO);
    fetch cfk3_resena into dummy;
    found := cfk3_resena%FOUND;
    close cfk3_resena;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "RESENA". Cannot delete parent "PRODUCTO".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_PRODUCTO before insert
on PRODUCTO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "CATEGORIA"
    cursor cpk1_producto(var_cat_codigo varchar) is
       select 1
       from   CATEGORIA
       where  CAT_CODIGO = var_cat_codigo
        and   var_cat_codigo is not null;

begin
    --  Parent "CATEGORIA" must exist when inserting a child in "PRODUCTO"
    if :new.CAT_CODIGO is not null then
       open  cpk1_producto(:new.CAT_CODIGO);
       fetch cpk1_producto into dummy;
       found := cpk1_producto%FOUND;
       close cpk1_producto;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "CATEGORIA". Cannot create child in "PRODUCTO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_PRODUCTO before update
of PRD_CODIGO,
   CAT_CODIGO
on PRODUCTO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "CATEGORIA"
    cursor cpk1_producto(var_cat_codigo varchar) is
       select 1
       from   CATEGORIA
       where  CAT_CODIGO = var_cat_codigo
        and   var_cat_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "FAVORITO"
    cursor cfk1_favorito(var_prd_codigo varchar) is
       select 1
       from   FAVORITO
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "PRESENTACION"
    cursor cfk2_presentacion(var_prd_codigo varchar) is
       select 1
       from   PRESENTACION
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "RESENA"
    cursor cfk3_resena(var_prd_codigo varchar) is
       select 1
       from   RESENA
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "CATEGORIA" must exist when updating a child in "PRODUCTO"
    if (:new.CAT_CODIGO is not null) and (seq = 0) then
       open  cpk1_producto(:new.CAT_CODIGO);
       fetch cpk1_producto into dummy;
       found := cpk1_producto%FOUND;
       close cpk1_producto;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "CATEGORIA". Cannot update child in "PRODUCTO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "PRODUCTO" if children still exist in "FAVORITO"
    if (updating('PRD_CODIGO') and :old.PRD_CODIGO != :new.PRD_CODIGO) then
       open  cfk1_favorito(:old.PRD_CODIGO);
       fetch cfk1_favorito into dummy;
       found := cfk1_favorito%FOUND;
       close cfk1_favorito;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "FAVORITO". Cannot modify parent code in "PRODUCTO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "PRODUCTO" if children still exist in "PRESENTACION"
    if (updating('PRD_CODIGO') and :old.PRD_CODIGO != :new.PRD_CODIGO) then
       open  cfk2_presentacion(:old.PRD_CODIGO);
       fetch cfk2_presentacion into dummy;
       found := cfk2_presentacion%FOUND;
       close cfk2_presentacion;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "PRESENTACION". Cannot modify parent code in "PRODUCTO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "PRODUCTO" if children still exist in "RESENA"
    if (updating('PRD_CODIGO') and :old.PRD_CODIGO != :new.PRD_CODIGO) then
       open  cfk3_resena(:old.PRD_CODIGO);
       fetch cfk3_resena into dummy;
       found := cfk3_resena%FOUND;
       close cfk3_resena;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "RESENA". Cannot modify parent code in "PRODUCTO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_REPARTIDOR before delete
on REPARTIDOR for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "ENTREGA"
    cursor cfk1_entrega(var_rep_codigo varchar) is
       select 1
       from   ENTREGA
       where  REP_CODIGO = var_rep_codigo
        and   var_rep_codigo is not null;

begin
    --  Cannot delete parent "REPARTIDOR" if children still exist in "ENTREGA"
    open  cfk1_entrega(:old.REP_CODIGO);
    fetch cfk1_entrega into dummy;
    found := cfk1_entrega%FOUND;
    close cfk1_entrega;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "ENTREGA". Cannot delete parent "REPARTIDOR".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_REPARTIDOR before insert
on REPARTIDOR for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_repartidor(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Parent "USUARIO" must exist when inserting a child in "REPARTIDOR"
    if :new.USR_CODIGO is not null then
       open  cpk1_repartidor(:new.USR_CODIGO);
       fetch cpk1_repartidor into dummy;
       found := cpk1_repartidor%FOUND;
       close cpk1_repartidor;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "REPARTIDOR".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_REPARTIDOR before update
of REP_CODIGO,
   USR_CODIGO
on REPARTIDOR for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_repartidor(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "ENTREGA"
    cursor cfk1_entrega(var_rep_codigo varchar) is
       select 1
       from   ENTREGA
       where  REP_CODIGO = var_rep_codigo
        and   var_rep_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "USUARIO" must exist when updating a child in "REPARTIDOR"
    if (:new.USR_CODIGO is not null) and (seq = 0) then
       open  cpk1_repartidor(:new.USR_CODIGO);
       fetch cpk1_repartidor into dummy;
       found := cpk1_repartidor%FOUND;
       close cpk1_repartidor;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "REPARTIDOR".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "REPARTIDOR" if children still exist in "ENTREGA"
    if (updating('REP_CODIGO') and :old.REP_CODIGO != :new.REP_CODIGO) then
       open  cfk1_entrega(:old.REP_CODIGO);
       fetch cfk1_entrega into dummy;
       found := cfk1_entrega%FOUND;
       close cfk1_entrega;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "ENTREGA". Cannot modify parent code in "REPARTIDOR".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_RESENA before insert
on RESENA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "PRODUCTO"
    cursor cpk1_resena(var_prd_codigo varchar) is
       select 1
       from   PRODUCTO
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk2_resena(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Parent "PRODUCTO" must exist when inserting a child in "RESENA"
    if :new.PRD_CODIGO is not null then
       open  cpk1_resena(:new.PRD_CODIGO);
       fetch cpk1_resena into dummy;
       found := cpk1_resena%FOUND;
       close cpk1_resena;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "PRODUCTO". Cannot create child in "RESENA".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when inserting a child in "RESENA"
    if :new.USR_CODIGO is not null then
       open  cpk2_resena(:new.USR_CODIGO);
       fetch cpk2_resena into dummy;
       found := cpk2_resena%FOUND;
       close cpk2_resena;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "RESENA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_RESENA before update
of RES_CODIGO,
   PRD_CODIGO,
   USR_CODIGO
on RESENA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "PRODUCTO"
    cursor cpk1_resena(var_prd_codigo varchar) is
       select 1
       from   PRODUCTO
       where  PRD_CODIGO = var_prd_codigo
        and   var_prd_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk2_resena(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "PRODUCTO" must exist when updating a child in "RESENA"
    if (:new.PRD_CODIGO is not null) and (seq = 0) then
       open  cpk1_resena(:new.PRD_CODIGO);
       fetch cpk1_resena into dummy;
       found := cpk1_resena%FOUND;
       close cpk1_resena;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "PRODUCTO". Cannot update child in "RESENA".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when updating a child in "RESENA"
    if (:new.USR_CODIGO is not null) and (seq = 0) then
       open  cpk2_resena(:new.USR_CODIGO);
       fetch cpk2_resena into dummy;
       found := cpk2_resena%FOUND;
       close cpk2_resena;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "RESENA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_ROL before delete
on ROL for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "USUARIO_ROL"
    cursor cfk1_usuario_rol(var_rol_codigo number) is
       select 1
       from   USUARIO_ROL
       where  ROL_CODIGO = var_rol_codigo
        and   var_rol_codigo is not null;

begin
    --  Cannot delete parent "ROL" if children still exist in "USUARIO_ROL"
    open  cfk1_usuario_rol(:old.ROL_CODIGO);
    fetch cfk1_usuario_rol into dummy;
    found := cfk1_usuario_rol%FOUND;
    close cfk1_usuario_rol;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "USUARIO_ROL". Cannot delete parent "ROL".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_ROL before update
of ROL_CODIGO
on ROL for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of UpdateParentRestrict constraint for "USUARIO_ROL"
    cursor cfk1_usuario_rol(var_rol_codigo number) is
       select 1
       from   USUARIO_ROL
       where  ROL_CODIGO = var_rol_codigo
        and   var_rol_codigo is not null;

begin
    --  Cannot modify parent code in "ROL" if children still exist in "USUARIO_ROL"
    if (updating('ROL_CODIGO') and :old.ROL_CODIGO != :new.ROL_CODIGO) then
       open  cfk1_usuario_rol(:old.ROL_CODIGO);
       fetch cfk1_usuario_rol into dummy;
       found := cfk1_usuario_rol%FOUND;
       close cfk1_usuario_rol;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "USUARIO_ROL". Cannot modify parent code in "ROL".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_SOPORTE_AUDITORIA_ROL before insert
on SOPORTE_AUDITORIA_ROL for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_soporte_auditoria_rol(var_aud_administrador_auth_id varchar) is
       select 1
       from   USUARIO
       where  USR_AUTH_ID = var_aud_administrador_auth_id
        and   var_aud_administrador_auth_id is not null;

begin
    --  Parent "USUARIO" must exist when inserting a child in "SOPORTE_AUDITORIA_ROL"
    if :new.AUD_ADMINISTRADOR_AUTH_ID is not null then
       open  cpk1_soporte_auditoria_rol(:new.AUD_ADMINISTRADOR_AUTH_ID);
       fetch cpk1_soporte_auditoria_rol into dummy;
       found := cpk1_soporte_auditoria_rol%FOUND;
       close cpk1_soporte_auditoria_rol;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "SOPORTE_AUDITORIA_ROL".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_SOPORTE_AUDITORIA_ROL before update
of AUD_CODIGO,
   AUD_ADMINISTRADOR_AUTH_ID
on SOPORTE_AUDITORIA_ROL for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_soporte_auditoria_rol(var_aud_administrador_auth_id varchar) is
       select 1
       from   USUARIO
       where  USR_AUTH_ID = var_aud_administrador_auth_id
        and   var_aud_administrador_auth_id is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "USUARIO" must exist when updating a child in "SOPORTE_AUDITORIA_ROL"
    if (:new.AUD_ADMINISTRADOR_AUTH_ID is not null) and (seq = 0) then
       open  cpk1_soporte_auditoria_rol(:new.AUD_ADMINISTRADOR_AUTH_ID);
       fetch cpk1_soporte_auditoria_rol into dummy;
       found := cpk1_soporte_auditoria_rol%FOUND;
       close cpk1_soporte_auditoria_rol;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "SOPORTE_AUDITORIA_ROL".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_SOPORTE_INCIDENCIA before delete
on SOPORTE_INCIDENCIA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "SOPORTE_MENSAJE"
    cursor cfk1_soporte_mensaje(var_inc_codigo number) is
       select 1
       from   SOPORTE_MENSAJE
       where  INC_CODIGO = var_inc_codigo
        and   var_inc_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "SOPORTE_NOTIFICACION"
    cursor cfk2_soporte_notificacion(var_inc_codigo number) is
       select 1
       from   SOPORTE_NOTIFICACION
       where  INC_CODIGO = var_inc_codigo
        and   var_inc_codigo is not null;

begin
    --  Cannot delete parent "SOPORTE_INCIDENCIA" if children still exist in "SOPORTE_MENSAJE"
    open  cfk1_soporte_mensaje(:old.INC_CODIGO);
    fetch cfk1_soporte_mensaje into dummy;
    found := cfk1_soporte_mensaje%FOUND;
    close cfk1_soporte_mensaje;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "SOPORTE_MENSAJE". Cannot delete parent "SOPORTE_INCIDENCIA".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "SOPORTE_INCIDENCIA" if children still exist in "SOPORTE_NOTIFICACION"
    open  cfk2_soporte_notificacion(:old.INC_CODIGO);
    fetch cfk2_soporte_notificacion into dummy;
    found := cfk2_soporte_notificacion%FOUND;
    close cfk2_soporte_notificacion;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "SOPORTE_NOTIFICACION". Cannot delete parent "SOPORTE_INCIDENCIA".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_SOPORTE_INCIDENCIA before insert
on SOPORTE_INCIDENCIA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_soporte_incidencia(var_usr_auth_id varchar) is
       select 1
       from   USUARIO
       where  USR_AUTH_ID = var_usr_auth_id
        and   var_usr_auth_id is not null;

begin
    --  Parent "USUARIO" must exist when inserting a child in "SOPORTE_INCIDENCIA"
    if :new.USR_AUTH_ID is not null then
       open  cpk1_soporte_incidencia(:new.USR_AUTH_ID);
       fetch cpk1_soporte_incidencia into dummy;
       found := cpk1_soporte_incidencia%FOUND;
       close cpk1_soporte_incidencia;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "SOPORTE_INCIDENCIA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_SOPORTE_INCIDENCIA before update
of INC_CODIGO,
   USR_AUTH_ID
on SOPORTE_INCIDENCIA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_soporte_incidencia(var_usr_auth_id varchar) is
       select 1
       from   USUARIO
       where  USR_AUTH_ID = var_usr_auth_id
        and   var_usr_auth_id is not null;
    --  Declaration of UpdateParentRestrict constraint for "SOPORTE_MENSAJE"
    cursor cfk1_soporte_mensaje(var_inc_codigo number) is
       select 1
       from   SOPORTE_MENSAJE
       where  INC_CODIGO = var_inc_codigo
        and   var_inc_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "SOPORTE_NOTIFICACION"
    cursor cfk2_soporte_notificacion(var_inc_codigo number) is
       select 1
       from   SOPORTE_NOTIFICACION
       where  INC_CODIGO = var_inc_codigo
        and   var_inc_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "USUARIO" must exist when updating a child in "SOPORTE_INCIDENCIA"
    if (:new.USR_AUTH_ID is not null) and (seq = 0) then
       open  cpk1_soporte_incidencia(:new.USR_AUTH_ID);
       fetch cpk1_soporte_incidencia into dummy;
       found := cpk1_soporte_incidencia%FOUND;
       close cpk1_soporte_incidencia;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "SOPORTE_INCIDENCIA".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "SOPORTE_INCIDENCIA" if children still exist in "SOPORTE_MENSAJE"
    if (updating('INC_CODIGO') and :old.INC_CODIGO != :new.INC_CODIGO) then
       open  cfk1_soporte_mensaje(:old.INC_CODIGO);
       fetch cfk1_soporte_mensaje into dummy;
       found := cfk1_soporte_mensaje%FOUND;
       close cfk1_soporte_mensaje;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "SOPORTE_MENSAJE". Cannot modify parent code in "SOPORTE_INCIDENCIA".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "SOPORTE_INCIDENCIA" if children still exist in "SOPORTE_NOTIFICACION"
    if (updating('INC_CODIGO') and :old.INC_CODIGO != :new.INC_CODIGO) then
       open  cfk2_soporte_notificacion(:old.INC_CODIGO);
       fetch cfk2_soporte_notificacion into dummy;
       found := cfk2_soporte_notificacion%FOUND;
       close cfk2_soporte_notificacion;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "SOPORTE_NOTIFICACION". Cannot modify parent code in "SOPORTE_INCIDENCIA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_SOPORTE_MENSAJE before insert
on SOPORTE_MENSAJE for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "SOPORTE_INCIDENCIA"
    cursor cpk1_soporte_mensaje(var_inc_codigo number) is
       select 1
       from   SOPORTE_INCIDENCIA
       where  INC_CODIGO = var_inc_codigo
        and   var_inc_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk2_soporte_mensaje(var_msj_autor_auth_id varchar) is
       select 1
       from   USUARIO
       where  USR_AUTH_ID = var_msj_autor_auth_id
        and   var_msj_autor_auth_id is not null;

begin
    --  Parent "SOPORTE_INCIDENCIA" must exist when inserting a child in "SOPORTE_MENSAJE"
    if :new.INC_CODIGO is not null then
       open  cpk1_soporte_mensaje(:new.INC_CODIGO);
       fetch cpk1_soporte_mensaje into dummy;
       found := cpk1_soporte_mensaje%FOUND;
       close cpk1_soporte_mensaje;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "SOPORTE_INCIDENCIA". Cannot create child in "SOPORTE_MENSAJE".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when inserting a child in "SOPORTE_MENSAJE"
    if :new.MSJ_AUTOR_AUTH_ID is not null then
       open  cpk2_soporte_mensaje(:new.MSJ_AUTOR_AUTH_ID);
       fetch cpk2_soporte_mensaje into dummy;
       found := cpk2_soporte_mensaje%FOUND;
       close cpk2_soporte_mensaje;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "SOPORTE_MENSAJE".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_SOPORTE_MENSAJE before update
of MSJ_CODIGO,
   INC_CODIGO,
   MSJ_AUTOR_AUTH_ID
on SOPORTE_MENSAJE for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "SOPORTE_INCIDENCIA"
    cursor cpk1_soporte_mensaje(var_inc_codigo number) is
       select 1
       from   SOPORTE_INCIDENCIA
       where  INC_CODIGO = var_inc_codigo
        and   var_inc_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk2_soporte_mensaje(var_msj_autor_auth_id varchar) is
       select 1
       from   USUARIO
       where  USR_AUTH_ID = var_msj_autor_auth_id
        and   var_msj_autor_auth_id is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "SOPORTE_INCIDENCIA" must exist when updating a child in "SOPORTE_MENSAJE"
    if (:new.INC_CODIGO is not null) and (seq = 0) then
       open  cpk1_soporte_mensaje(:new.INC_CODIGO);
       fetch cpk1_soporte_mensaje into dummy;
       found := cpk1_soporte_mensaje%FOUND;
       close cpk1_soporte_mensaje;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "SOPORTE_INCIDENCIA". Cannot update child in "SOPORTE_MENSAJE".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when updating a child in "SOPORTE_MENSAJE"
    if (:new.MSJ_AUTOR_AUTH_ID is not null) and (seq = 0) then
       open  cpk2_soporte_mensaje(:new.MSJ_AUTOR_AUTH_ID);
       fetch cpk2_soporte_mensaje into dummy;
       found := cpk2_soporte_mensaje%FOUND;
       close cpk2_soporte_mensaje;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "SOPORTE_MENSAJE".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_SOPORTE_NOTIFICACION before insert
on SOPORTE_NOTIFICACION for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "SOPORTE_INCIDENCIA"
    cursor cpk1_soporte_notificacion(var_inc_codigo number) is
       select 1
       from   SOPORTE_INCIDENCIA
       where  INC_CODIGO = var_inc_codigo
        and   var_inc_codigo is not null;

begin
    --  Parent "SOPORTE_INCIDENCIA" must exist when inserting a child in "SOPORTE_NOTIFICACION"
    if :new.INC_CODIGO is not null then
       open  cpk1_soporte_notificacion(:new.INC_CODIGO);
       fetch cpk1_soporte_notificacion into dummy;
       found := cpk1_soporte_notificacion%FOUND;
       close cpk1_soporte_notificacion;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "SOPORTE_INCIDENCIA". Cannot create child in "SOPORTE_NOTIFICACION".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_SOPORTE_NOTIFICACION before update
of NTF_CODIGO,
   INC_CODIGO
on SOPORTE_NOTIFICACION for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "SOPORTE_INCIDENCIA"
    cursor cpk1_soporte_notificacion(var_inc_codigo number) is
       select 1
       from   SOPORTE_INCIDENCIA
       where  INC_CODIGO = var_inc_codigo
        and   var_inc_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "SOPORTE_INCIDENCIA" must exist when updating a child in "SOPORTE_NOTIFICACION"
    if (:new.INC_CODIGO is not null) and (seq = 0) then
       open  cpk1_soporte_notificacion(:new.INC_CODIGO);
       fetch cpk1_soporte_notificacion into dummy;
       found := cpk1_soporte_notificacion%FOUND;
       close cpk1_soporte_notificacion;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "SOPORTE_INCIDENCIA". Cannot update child in "SOPORTE_NOTIFICACION".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_TARJETA_BANCARIA before insert
on TARJETA_BANCARIA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_tarjeta_bancaria(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Parent "USUARIO" must exist when inserting a child in "TARJETA_BANCARIA"
    if :new.USR_CODIGO is not null then
       open  cpk1_tarjeta_bancaria(:new.USR_CODIGO);
       fetch cpk1_tarjeta_bancaria into dummy;
       found := cpk1_tarjeta_bancaria%FOUND;
       close cpk1_tarjeta_bancaria;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "TARJETA_BANCARIA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_TARJETA_BANCARIA before update
of TRJ_CODIGO,
   USR_CODIGO
on TARJETA_BANCARIA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk1_tarjeta_bancaria(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "USUARIO" must exist when updating a child in "TARJETA_BANCARIA"
    if (:new.USR_CODIGO is not null) and (seq = 0) then
       open  cpk1_tarjeta_bancaria(:new.USR_CODIGO);
       fetch cpk1_tarjeta_bancaria into dummy;
       found := cpk1_tarjeta_bancaria%FOUND;
       close cpk1_tarjeta_bancaria;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "TARJETA_BANCARIA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_UNIDAD_MEDIDA before delete
on UNIDAD_MEDIDA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "PRESENTACION"
    cursor cfk1_presentacion(var_unm_codigo varchar) is
       select 1
       from   PRESENTACION
       where  UNM_CODIGO = var_unm_codigo
        and   var_unm_codigo is not null;

begin
    --  Cannot delete parent "UNIDAD_MEDIDA" if children still exist in "PRESENTACION"
    open  cfk1_presentacion(:old.UNM_CODIGO);
    fetch cfk1_presentacion into dummy;
    found := cfk1_presentacion%FOUND;
    close cfk1_presentacion;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "PRESENTACION". Cannot delete parent "UNIDAD_MEDIDA".';
       raise integrity_error;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_UNIDAD_MEDIDA before update
of UNM_CODIGO
on UNIDAD_MEDIDA for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of UpdateParentRestrict constraint for "PRESENTACION"
    cursor cfk1_presentacion(var_unm_codigo varchar) is
       select 1
       from   PRESENTACION
       where  UNM_CODIGO = var_unm_codigo
        and   var_unm_codigo is not null;

begin
    --  Cannot modify parent code in "UNIDAD_MEDIDA" if children still exist in "PRESENTACION"
    if (updating('UNM_CODIGO') and :old.UNM_CODIGO != :new.UNM_CODIGO) then
       open  cfk1_presentacion(:old.UNM_CODIGO);
       fetch cfk1_presentacion into dummy;
       found := cfk1_presentacion%FOUND;
       close cfk1_presentacion;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "PRESENTACION". Cannot modify parent code in "UNIDAD_MEDIDA".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TDB_USUARIO before delete
on USUARIO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of DeleteParentRestrict constraint for "CARRITO"
    cursor cfk1_carrito(var_usr_codigo varchar) is
       select 1
       from   CARRITO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "DIRECCION"
    cursor cfk2_direccion(var_usr_codigo varchar) is
       select 1
       from   DIRECCION
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "FAVORITO"
    cursor cfk3_favorito(var_usr_codigo varchar) is
       select 1
       from   FAVORITO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "HISTORIAL_ENTREGA"
    cursor cfk4_historial_entrega(var_usr_codigo varchar) is
       select 1
       from   HISTORIAL_ENTREGA
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "PEDIDO"
    cursor cfk5_pedido(var_usr_codigo varchar) is
       select 1
       from   PEDIDO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "REPARTIDOR"
    cursor cfk6_repartidor(var_usr_codigo varchar) is
       select 1
       from   REPARTIDOR
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "RESENA"
    cursor cfk7_resena(var_usr_codigo varchar) is
       select 1
       from   RESENA
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of DeleteParentRestrict constraint for "SOPORTE_AUDITORIA_ROL"
    cursor cfk8_soporte_auditoria_rol(var_usr_auth_id varchar) is
       select 1
       from   SOPORTE_AUDITORIA_ROL
       where  AUD_ADMINISTRADOR_AUTH_ID = var_usr_auth_id
        and   var_usr_auth_id is not null;
    --  Declaration of DeleteParentRestrict constraint for "USUARIO_ROL"
    cursor cfk9_usuario_rol(var_usr_codigo varchar) is
       select 1
       from   USUARIO_ROL
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Cannot delete parent "USUARIO" if children still exist in "CARRITO"
    open  cfk1_carrito(:old.USR_CODIGO);
    fetch cfk1_carrito into dummy;
    found := cfk1_carrito%FOUND;
    close cfk1_carrito;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "CARRITO". Cannot delete parent "USUARIO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "USUARIO" if children still exist in "DIRECCION"
    open  cfk2_direccion(:old.USR_CODIGO);
    fetch cfk2_direccion into dummy;
    found := cfk2_direccion%FOUND;
    close cfk2_direccion;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "DIRECCION". Cannot delete parent "USUARIO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "USUARIO" if children still exist in "FAVORITO"
    open  cfk3_favorito(:old.USR_CODIGO);
    fetch cfk3_favorito into dummy;
    found := cfk3_favorito%FOUND;
    close cfk3_favorito;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "FAVORITO". Cannot delete parent "USUARIO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "USUARIO" if children still exist in "HISTORIAL_ENTREGA"
    open  cfk4_historial_entrega(:old.USR_CODIGO);
    fetch cfk4_historial_entrega into dummy;
    found := cfk4_historial_entrega%FOUND;
    close cfk4_historial_entrega;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "HISTORIAL_ENTREGA". Cannot delete parent "USUARIO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "USUARIO" if children still exist in "PEDIDO"
    open  cfk5_pedido(:old.USR_CODIGO);
    fetch cfk5_pedido into dummy;
    found := cfk5_pedido%FOUND;
    close cfk5_pedido;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "PEDIDO". Cannot delete parent "USUARIO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "USUARIO" if children still exist in "REPARTIDOR"
    open  cfk6_repartidor(:old.USR_CODIGO);
    fetch cfk6_repartidor into dummy;
    found := cfk6_repartidor%FOUND;
    close cfk6_repartidor;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "REPARTIDOR". Cannot delete parent "USUARIO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "USUARIO" if children still exist in "RESENA"
    open  cfk7_resena(:old.USR_CODIGO);
    fetch cfk7_resena into dummy;
    found := cfk7_resena%FOUND;
    close cfk7_resena;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "RESENA". Cannot delete parent "USUARIO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "USUARIO" if children still exist in "SOPORTE_AUDITORIA_ROL"
    open  cfk8_soporte_auditoria_rol(:old.USR_AUTH_ID);
    fetch cfk8_soporte_auditoria_rol into dummy;
    found := cfk8_soporte_auditoria_rol%FOUND;
    close cfk8_soporte_auditoria_rol;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "SOPORTE_AUDITORIA_ROL". Cannot delete parent "USUARIO".';
       raise integrity_error;
    end if;

    --  Cannot delete parent "USUARIO" if children still exist in "USUARIO_ROL"
    open  cfk9_usuario_rol(:old.USR_CODIGO);
    fetch cfk9_usuario_rol into dummy;
    found := cfk9_usuario_rol%FOUND;
    close cfk9_usuario_rol;
    if found then
       errno  := -20006;
       errmsg := 'Children still exist in "USUARIO_ROL". Cannot delete parent "USUARIO".';
       raise integrity_error;
    end if;

    IntegrityPackage.NextNestLevel;
    --  Set parent code of "USUARIO" to NULL in child "SOPORTE_INCIDENCIA"
    update SOPORTE_INCIDENCIA
     set   USR_AUTH_ID = NULL
    where  USR_AUTH_ID = :old.USR_AUTH_ID;

    --  Set parent code of "USUARIO" to NULL in child "SOPORTE_MENSAJE"
    update SOPORTE_MENSAJE
     set   MSJ_AUTOR_AUTH_ID = NULL
    where  MSJ_AUTOR_AUTH_ID = :old.USR_AUTH_ID;

    --  Delete all children in "TARJETA_BANCARIA"
    delete TARJETA_BANCARIA
    where  USR_CODIGO = :old.USR_CODIGO;

    IntegrityPackage.PreviousNestLevel;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_USUARIO before update
of USR_CODIGO,
   USR_AUTH_ID
on USUARIO for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of UpdateParentRestrict constraint for "CARRITO"
    cursor cfk1_carrito(var_usr_codigo varchar) is
       select 1
       from   CARRITO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "DIRECCION"
    cursor cfk2_direccion(var_usr_codigo varchar) is
       select 1
       from   DIRECCION
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "FAVORITO"
    cursor cfk3_favorito(var_usr_codigo varchar) is
       select 1
       from   FAVORITO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "HISTORIAL_ENTREGA"
    cursor cfk4_historial_entrega(var_usr_codigo varchar) is
       select 1
       from   HISTORIAL_ENTREGA
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "PEDIDO"
    cursor cfk5_pedido(var_usr_codigo varchar) is
       select 1
       from   PEDIDO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "REPARTIDOR"
    cursor cfk6_repartidor(var_usr_codigo varchar) is
       select 1
       from   REPARTIDOR
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "RESENA"
    cursor cfk7_resena(var_usr_codigo varchar) is
       select 1
       from   RESENA
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "SOPORTE_AUDITORIA_ROL"
    cursor cfk8_soporte_auditoria_rol(var_usr_auth_id varchar) is
       select 1
       from   SOPORTE_AUDITORIA_ROL
       where  AUD_ADMINISTRADOR_AUTH_ID = var_usr_auth_id
        and   var_usr_auth_id is not null;
    --  Declaration of UpdateParentRestrict constraint for "SOPORTE_INCIDENCIA"
    cursor cfk9_soporte_incidencia(var_usr_auth_id varchar) is
       select 1
       from   SOPORTE_INCIDENCIA
       where  USR_AUTH_ID = var_usr_auth_id
        and   var_usr_auth_id is not null;
    --  Declaration of UpdateParentRestrict constraint for "SOPORTE_MENSAJE"
    cursor cfk10_soporte_mensaje(var_usr_auth_id varchar) is
       select 1
       from   SOPORTE_MENSAJE
       where  MSJ_AUTOR_AUTH_ID = var_usr_auth_id
        and   var_usr_auth_id is not null;
    --  Declaration of UpdateParentRestrict constraint for "TARJETA_BANCARIA"
    cursor cfk11_tarjeta_bancaria(var_usr_codigo varchar) is
       select 1
       from   TARJETA_BANCARIA
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;
    --  Declaration of UpdateParentRestrict constraint for "USUARIO_ROL"
    cursor cfk12_usuario_rol(var_usr_codigo varchar) is
       select 1
       from   USUARIO_ROL
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Cannot modify parent code in "USUARIO" if children still exist in "CARRITO"
    if (updating('USR_CODIGO') and :old.USR_CODIGO != :new.USR_CODIGO) then
       open  cfk1_carrito(:old.USR_CODIGO);
       fetch cfk1_carrito into dummy;
       found := cfk1_carrito%FOUND;
       close cfk1_carrito;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "CARRITO". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "DIRECCION"
    if (updating('USR_CODIGO') and :old.USR_CODIGO != :new.USR_CODIGO) then
       open  cfk2_direccion(:old.USR_CODIGO);
       fetch cfk2_direccion into dummy;
       found := cfk2_direccion%FOUND;
       close cfk2_direccion;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "DIRECCION". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "FAVORITO"
    if (updating('USR_CODIGO') and :old.USR_CODIGO != :new.USR_CODIGO) then
       open  cfk3_favorito(:old.USR_CODIGO);
       fetch cfk3_favorito into dummy;
       found := cfk3_favorito%FOUND;
       close cfk3_favorito;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "FAVORITO". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "HISTORIAL_ENTREGA"
    if (updating('USR_CODIGO') and :old.USR_CODIGO != :new.USR_CODIGO) then
       open  cfk4_historial_entrega(:old.USR_CODIGO);
       fetch cfk4_historial_entrega into dummy;
       found := cfk4_historial_entrega%FOUND;
       close cfk4_historial_entrega;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "HISTORIAL_ENTREGA". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "PEDIDO"
    if (updating('USR_CODIGO') and :old.USR_CODIGO != :new.USR_CODIGO) then
       open  cfk5_pedido(:old.USR_CODIGO);
       fetch cfk5_pedido into dummy;
       found := cfk5_pedido%FOUND;
       close cfk5_pedido;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "PEDIDO". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "REPARTIDOR"
    if (updating('USR_CODIGO') and :old.USR_CODIGO != :new.USR_CODIGO) then
       open  cfk6_repartidor(:old.USR_CODIGO);
       fetch cfk6_repartidor into dummy;
       found := cfk6_repartidor%FOUND;
       close cfk6_repartidor;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "REPARTIDOR". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "RESENA"
    if (updating('USR_CODIGO') and :old.USR_CODIGO != :new.USR_CODIGO) then
       open  cfk7_resena(:old.USR_CODIGO);
       fetch cfk7_resena into dummy;
       found := cfk7_resena%FOUND;
       close cfk7_resena;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "RESENA". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "SOPORTE_AUDITORIA_ROL"
    if (updating('USR_AUTH_ID') and :old.USR_AUTH_ID != :new.USR_AUTH_ID) then
       open  cfk8_soporte_auditoria_rol(:old.USR_AUTH_ID);
       fetch cfk8_soporte_auditoria_rol into dummy;
       found := cfk8_soporte_auditoria_rol%FOUND;
       close cfk8_soporte_auditoria_rol;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "SOPORTE_AUDITORIA_ROL". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "SOPORTE_INCIDENCIA"
    if (updating('USR_AUTH_ID') and :old.USR_AUTH_ID != :new.USR_AUTH_ID) then
       open  cfk9_soporte_incidencia(:old.USR_AUTH_ID);
       fetch cfk9_soporte_incidencia into dummy;
       found := cfk9_soporte_incidencia%FOUND;
       close cfk9_soporte_incidencia;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "SOPORTE_INCIDENCIA". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "SOPORTE_MENSAJE"
    if (updating('USR_AUTH_ID') and :old.USR_AUTH_ID != :new.USR_AUTH_ID) then
       open  cfk10_soporte_mensaje(:old.USR_AUTH_ID);
       fetch cfk10_soporte_mensaje into dummy;
       found := cfk10_soporte_mensaje%FOUND;
       close cfk10_soporte_mensaje;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "SOPORTE_MENSAJE". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "TARJETA_BANCARIA"
    if (updating('USR_CODIGO') and :old.USR_CODIGO != :new.USR_CODIGO) then
       open  cfk11_tarjeta_bancaria(:old.USR_CODIGO);
       fetch cfk11_tarjeta_bancaria into dummy;
       found := cfk11_tarjeta_bancaria%FOUND;
       close cfk11_tarjeta_bancaria;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "TARJETA_BANCARIA". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;

    --  Cannot modify parent code in "USUARIO" if children still exist in "USUARIO_ROL"
    if (updating('USR_CODIGO') and :old.USR_CODIGO != :new.USR_CODIGO) then
       open  cfk12_usuario_rol(:old.USR_CODIGO);
       fetch cfk12_usuario_rol into dummy;
       found := cfk12_usuario_rol%FOUND;
       close cfk12_usuario_rol;
       if found then
          errno  := -20005;
          errmsg := 'Children still exist in "USUARIO_ROL". Cannot modify parent code in "USUARIO".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TIB_USUARIO_ROL before insert
on USUARIO_ROL for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    --  Declaration of InsertChildParentExist constraint for the parent "ROL"
    cursor cpk1_usuario_rol(var_rol_codigo number) is
       select 1
       from   ROL
       where  ROL_CODIGO = var_rol_codigo
        and   var_rol_codigo is not null;
    --  Declaration of InsertChildParentExist constraint for the parent "USUARIO"
    cursor cpk2_usuario_rol(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    --  Parent "ROL" must exist when inserting a child in "USUARIO_ROL"
    if :new.ROL_CODIGO is not null then
       open  cpk1_usuario_rol(:new.ROL_CODIGO);
       fetch cpk1_usuario_rol into dummy;
       found := cpk1_usuario_rol%FOUND;
       close cpk1_usuario_rol;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "ROL". Cannot create child in "USUARIO_ROL".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when inserting a child in "USUARIO_ROL"
    if :new.USR_CODIGO is not null then
       open  cpk2_usuario_rol(:new.USR_CODIGO);
       fetch cpk2_usuario_rol into dummy;
       found := cpk2_usuario_rol%FOUND;
       close cpk2_usuario_rol;
       if not found then
          errno  := -20002;
          errmsg := 'Parent does not exist in "USUARIO". Cannot create child in "USUARIO_ROL".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/


create trigger TUB_USUARIO_ROL before update
of ROL_CODIGO,
   USR_CODIGO
on USUARIO_ROL for each row
declare
    integrity_error  exception;
    errno            integer;
    errmsg           char(200);
    dummy            integer;
    found            boolean;
    seq NUMBER;
    --  Declaration of UpdateChildParentExist constraint for the parent "ROL"
    cursor cpk1_usuario_rol(var_rol_codigo number) is
       select 1
       from   ROL
       where  ROL_CODIGO = var_rol_codigo
        and   var_rol_codigo is not null;
    --  Declaration of UpdateChildParentExist constraint for the parent "USUARIO"
    cursor cpk2_usuario_rol(var_usr_codigo varchar) is
       select 1
       from   USUARIO
       where  USR_CODIGO = var_usr_codigo
        and   var_usr_codigo is not null;

begin
    seq := IntegrityPackage.GetNestLevel;
    --  Parent "ROL" must exist when updating a child in "USUARIO_ROL"
    if (:new.ROL_CODIGO is not null) and (seq = 0) then
       open  cpk1_usuario_rol(:new.ROL_CODIGO);
       fetch cpk1_usuario_rol into dummy;
       found := cpk1_usuario_rol%FOUND;
       close cpk1_usuario_rol;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "ROL". Cannot update child in "USUARIO_ROL".';
          raise integrity_error;
       end if;
    end if;

    --  Parent "USUARIO" must exist when updating a child in "USUARIO_ROL"
    if (:new.USR_CODIGO is not null) and (seq = 0) then
       open  cpk2_usuario_rol(:new.USR_CODIGO);
       fetch cpk2_usuario_rol into dummy;
       found := cpk2_usuario_rol%FOUND;
       close cpk2_usuario_rol;
       if not found then
          errno  := -20003;
          errmsg := 'Parent does not exist in "USUARIO". Cannot update child in "USUARIO_ROL".';
          raise integrity_error;
       end if;
    end if;


--  Errors handling
exception
    when integrity_error then
       raise_application_error(errno, errmsg);
end;
/



--##################################################################--
--                        INGRESO DE DATOS                          --
--##################################################################--
-- Evita que SQL*Plus interprete '&' (URLs de imágenes) como variable de sustitución.
SET DEFINE OFF

--==================================================================--
-- SECCIÓN 1: ROLES
--==================================================================--
-- Roles reales del sistema.
INSERT INTO ROL (ROL_CODIGO, ROL_NOMBRE, ROL_DESCRIPCION, ROL_ESTADO) VALUES (1, 'CLIENTE', 'Comprador de Café Mercadillo', 'A');
INSERT INTO ROL (ROL_CODIGO, ROL_NOMBRE, ROL_DESCRIPCION, ROL_ESTADO) VALUES (2, 'ADMIN', 'Administración de usuarios y soporte', 'A');
INSERT INTO ROL (ROL_CODIGO, ROL_NOMBRE, ROL_DESCRIPCION, ROL_ESTADO) VALUES (3, 'SOPORTE', 'Atención de incidencias', 'A');

--==================================================================--
-- SECCIÓN 2: CATEGORÍAS
--==================================================================--
-- Datos reales del catálogo publicado.
INSERT INTO CATEGORIA (CAT_CODIGO, CAT_NOMBRE, CAT_DESCRIPCION, CAT_ESTADO) VALUES ('CAF', 'Café', 'Café de Mercadillo y Alamor.', 'A');
INSERT INTO CATEGORIA (CAT_CODIGO, CAT_NOMBRE, CAT_DESCRIPCION, CAT_ESTADO) VALUES ('DUL', 'Dulces', 'Dulces del catálogo de Café Mercadillo.', 'A');
INSERT INTO CATEGORIA (CAT_CODIGO, CAT_NOMBRE, CAT_DESCRIPCION, CAT_ESTADO) VALUES ('TRA', 'Tradicionales', 'Productos tradicionales del catálogo de Café Mercadillo.', 'A');
INSERT INTO CATEGORIA (CAT_CODIGO, CAT_NOMBRE, CAT_DESCRIPCION, CAT_ESTADO) VALUES ('REG', 'Regalos', 'Cajas, packs y kits para regalar.', 'A');

--==================================================================--
-- SECCIÓN 3: UNIDADES DE MEDIDA
--==================================================================--
-- Datos reales del catálogo publicado.
INSERT INTO UNIDAD_MEDIDA (UNM_CODIGO, UNM_NOMBRE, UNM_ABREVIATURA, UNM_TIPO) VALUES ('G', 'Gramo', 'g', 'PESO');
INSERT INTO UNIDAD_MEDIDA (UNM_CODIGO, UNM_NOMBRE, UNM_ABREVIATURA, UNM_TIPO) VALUES ('UND', 'Unidad', 'ud', 'UNIDAD');

--==================================================================--
-- SECCIÓN 4: MÉTODOS DE PAGO
--==================================================================--
-- Métodos registrados por las migraciones (solo la tarjeta de prueba está activa).
INSERT INTO METODO_PAGO (MET_CODIGO, MET_NOMBRE, MET_DESCRIPCION, MET_ESTADO) VALUES ('TARJDEMO', 'Tarjeta de prueba', 'Simulación académica de aprobación o rechazo. Sin cargos reales.', 'A');
INSERT INTO METODO_PAGO (MET_CODIGO, MET_NOMBRE, MET_DESCRIPCION, MET_ESTADO) VALUES ('PAYPAL', 'PayPal', 'Método deshabilitado en la demostración.', 'I');
INSERT INTO METODO_PAGO (MET_CODIGO, MET_NOMBRE, MET_DESCRIPCION, MET_ESTADO) VALUES ('TRANSF', 'Transferencia bancaria', 'Pago pendiente de verificación manual.', 'I');
INSERT INTO METODO_PAGO (MET_CODIGO, MET_NOMBRE, MET_DESCRIPCION, MET_ESTADO) VALUES ('CONTRA', 'Pago contra entrega', 'Pago pendiente de cobro al entregar.', 'I');

--==================================================================--
-- SECCIÓN 5: ESTADOS DE ENTREGA
--==================================================================--
-- Estados de demostración.
INSERT INTO ESTADO_ENTREGA (EST_CODIGO, EST_DESCRIPCION) VALUES (1, 'Recibido');
INSERT INTO ESTADO_ENTREGA (EST_CODIGO, EST_DESCRIPCION) VALUES (2, 'Preparando');
INSERT INTO ESTADO_ENTREGA (EST_CODIGO, EST_DESCRIPCION) VALUES (3, 'Enviado');
INSERT INTO ESTADO_ENTREGA (EST_CODIGO, EST_DESCRIPCION) VALUES (4, 'Entregado');

--==================================================================--
-- SECCIÓN 6: DESCUENTOS
--==================================================================--
-- Descuento de demostración (los cupones no están habilitados en la tienda).
INSERT INTO DESCUENTO (DES_CODIGO, DES_NOMBRE, DES_CUPON, DES_TIPO, DES_VALOR, DES_FECHA_INICIO, DES_FECHA_FIN, DES_ESTADO) VALUES (1, 'Bienvenida', 'BIENVENIDA10', 'PORCENTAJE', 10, DATE '2026-12-01', DATE '2026-12-31', 'I');

--==================================================================--
-- SECCIÓN 7: PRODUCTOS
--==================================================================--
-- Datos reales del catálogo publicado.
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000001', 'CAF', 'Café Premium Loja', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado oscuro, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000002', 'CAF', 'Café de altura Alamor', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado medio, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000003', 'CAF', 'Café de origen Mercadillo', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado medio, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000005', 'CAF', 'Café especial Mercadillo', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado medio, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000006', 'CAF', 'Café intenso Alamor', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado medio, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000007', 'CAF', 'Café suave Mercadillo', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado oscuro, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000008', 'CAF', 'Café orgánico Loja', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado medio, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000009', 'CAF', 'Café reserva de altura', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado medio, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000010', 'CAF', 'Pack café de origen', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado oscuro, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000011', 'CAF', 'Café descafeinado', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado medio, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000012', 'CAF', 'Café tostado artesanal', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Tostado medio, perfil equilibrado y notas aromáticas. Pesos disponibles: 250 g, 450 g y 900 g.' || CHR(10) || 'Preparación recomendada: Para café filtrado, utiliza aproximadamente 15 g de café por cada 250 ml de agua. Ajusta la proporción a tu gusto.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000013', 'DUL', 'Bocadillos lojanos', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000014', 'DUL', 'Dulce de guayaba', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000015', 'DUL', 'Roscones tradicionales', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000016', 'DUL', 'Dulce de leche artesanal', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000017', 'TRA', 'Horchata lojana', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000018', 'TRA', 'Miel de abeja', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000019', 'TRA', 'Panela artesanal', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000020', 'TRA', 'Infusión de hierbas', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000021', 'REG', 'Caja sabores de Loja', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000022', 'REG', 'Regalo para amantes del café', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000023', 'REG', 'Pack tradición lojana', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Mercadillo, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000024', 'REG', 'Kit de café y taza', 'Descripción: Una selección artesanal para disfrutar el sabor y la tradición lojana.' || CHR(10) || 'Origen: Origen de referencia: Alamor, provincia de Loja, Ecuador.' || CHR(10) || 'Características: Producto tradicional seleccionado. Presentación: Unidad.' || CHR(10) || 'Preparación recomendada: Disfruta el producto según su presentación y consulta las indicaciones de su envase.' || CHR(10) || 'Conservación: Conserva en un lugar fresco y seco, protegido del sol y en un envase bien cerrado.', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000025', 'DUL', 'Bizcochuelos', 'Descripción: Bocados de masa esponjosa para acompañar el café. Ejemplo inspirado en la repostería tradicional de Loja.' || CHR(10) || 'Características: Caja de 6 unidades. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000026', 'DUL', 'Quesadillas dulces', 'Descripción: Pastelitos dulces con relleno de queso, inspirados en la repostería ecuatoriana.' || CHR(10) || 'Características: Caja de 6 unidades. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000027', 'DUL', 'Faldiqueras de maní', 'Descripción: Propuesta de dulce de maní inspirada en las faldiqueras comercializadas en la provincia de Loja.' || CHR(10) || 'Características: Funda de 200 g. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000028', 'DUL', 'Suspiros', 'Descripción: Pequeños merengues de textura ligera para compartir en la sobremesa.' || CHR(10) || 'Características: Caja de 12 unidades. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000029', 'DUL', 'Cocadas', 'Descripción: Dulces de coco en porciones individuales para acompañar una bebida caliente.' || CHR(10) || 'Características: Caja de 6 unidades. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000030', 'DUL', 'Galletas de panela', 'Descripción: Propuesta de galletas endulzadas con panela para una merienda con café.' || CHR(10) || 'Características: Funda de 200 g. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000031', 'TRA', 'Maní tostado', 'Descripción: Maní tostado para servir como aperitivo o incorporar a preparaciones caseras.' || CHR(10) || 'Características: Funda de 250 g. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000032', 'TRA', 'Maíz tostado', 'Descripción: Maíz crujiente para acompañar comidas o compartir como aperitivo.' || CHR(10) || 'Características: Funda de 250 g. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000033', 'TRA', 'Harina de maíz', 'Descripción: Harina de maíz para preparar tortillas, masas y recetas de cocina casera.' || CHR(10) || 'Características: Funda de 450 g. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000034', 'TRA', 'Pasta de maní', 'Descripción: Maní molido en pasta para salsas y preparaciones tradicionales. Propuesta de catálogo sin marca ni proveedor confirmado.' || CHR(10) || 'Características: Frasco de 250 g. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000035', 'TRA', 'Fréjol seco', 'Descripción: Grano seco para preparar menestras y sopas. Requiere remojo y cocción antes de consumir.' || CHR(10) || 'Características: Funda de 450 g. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000036', 'TRA', 'Chocolate de mesa', 'Descripción: Chocolate para preparar una bebida caliente y acompañar panes o bizcochuelos.' || CHR(10) || 'Características: Tableta de 200 g. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000037', 'REG', 'Caja café y bocadillos', 'Descripción: Combinación propuesta: un café molido de 250 g y una funda de bocadillos de 200 g.' || CHR(10) || 'Características: 1 caja de regalo. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000038', 'REG', 'Caja de dulces para compartir', 'Descripción: Combinación propuesta: seis cocadas, doce suspiros y seis roscones.' || CHR(10) || 'Características: 1 caja de regalo. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000039', 'REG', 'Kit horchata y miel', 'Descripción: Combinación propuesta: un paquete de horchata, un frasco de miel de 250 g y una taza.' || CHR(10) || 'Características: 1 kit de regalo. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000040', 'REG', 'Dúo de cafés Mercadillo y Alamor', 'Descripción: Combinación propuesta: un café de Mercadillo y uno de Alamor, ambos molidos de 250 g.' || CHR(10) || 'Características: 1 estuche de regalo. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000041', 'REG', 'Caja de merienda', 'Descripción: Combinación propuesta: un café molido de 250 g, seis bizcochuelos y una funda de galletas de panela de 200 g.' || CHR(10) || 'Características: 1 caja de regalo. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85', 15, 'A');
INSERT INTO PRODUCTO (PRD_CODIGO, CAT_CODIGO, PRD_NOMBRE, PRD_DESCRIPCION, PRD_IMAGEN_URL, PRD_IVA_PORCENTAJE, PRD_ESTADO) VALUES ('P0000042', 'REG', 'Canasta de cocina tradicional', 'Descripción: Combinación propuesta: harina de maíz de 450 g, fréjol de 450 g, pasta de maní de 250 g y panela de 250 g.' || CHR(10) || 'Características: 1 canasta de regalo. Producto de demostración; precio y existencias ficticios. Proveedor y procedencia pendientes de confirmar. Imagen referencial de categoría, no fotografía del producto.' || CHR(10) || 'Conservación: Las condiciones de almacenamiento, caducidad e ingredientes deben confirmarse con el proveedor antes de una venta real.', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=85', 15, 'A');

--==================================================================--
-- SECCIÓN 8: PRESENTACIONES
--==================================================================--
-- Datos reales del catálogo publicado (precio y stock actuales).
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000101', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 7.39, 300, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojano250.png');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000102', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 7.39, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojano250.png');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000103', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 7.39, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojano250.png');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000104', 'G', 'Bolsa', 250, 'EN_GRANO', 7.77, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojanoEnGrano250.jpg');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000105', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 13.3, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojano450.jpg');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000106', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 13.3, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojano450.jpg');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000107', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 13.3, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojano450.jpg');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000108', 'G', 'Bolsa', 450, 'EN_GRANO', 13.97, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojanoEnGrano450.jpg');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000109', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 26.61, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojano900.jpg');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000110', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 26.61, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojano900.jpg');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000111', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 26.61, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojano900.jpg');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000001', 'V0000112', 'G', 'Bolsa', 900, 'EN_GRANO', 27.94, 27, 'A', 'imagenes/cafe-premium-loja/CafeMercadilloLojanoEnGrano900.jpg');
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000201', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 9.13, 26, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000202', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 9.13, 26, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000203', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 9.13, 26, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000204', 'G', 'Bolsa', 250, 'EN_GRANO', 9.59, 26, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000205', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 16.43, 26, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000206', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 16.43, 25, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000207', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 16.43, 25, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000208', 'G', 'Bolsa', 450, 'EN_GRANO', 17.26, 25, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000209', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 32.87, 25, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000210', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 32.87, 25, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000211', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 32.87, 25, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000002', 'V0000212', 'G', 'Bolsa', 900, 'EN_GRANO', 34.51, 25, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000301', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 7.83, 24, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000302', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 7.83, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000303', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 7.83, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000304', 'G', 'Bolsa', 250, 'EN_GRANO', 8.22, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000305', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 14.09, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000306', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 14.09, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000307', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 14.09, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000308', 'G', 'Bolsa', 450, 'EN_GRANO', 14.79, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000309', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 28.17, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000310', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 28.17, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000311', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 28.17, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000003', 'V0000312', 'G', 'Bolsa', 900, 'EN_GRANO', 29.58, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000501', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 9.57, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000502', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 9.57, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000503', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 9.57, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000504', 'G', 'Bolsa', 250, 'EN_GRANO', 10.04, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000505', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 17.22, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000506', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 17.22, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000507', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 17.22, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000508', 'G', 'Bolsa', 450, 'EN_GRANO', 18.08, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000509', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 34.43, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000510', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 34.43, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000511', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 34.43, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000005', 'V0000512', 'G', 'Bolsa', 900, 'EN_GRANO', 36.16, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000601', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 6.52, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000602', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 6.52, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000603', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 6.52, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000604', 'G', 'Bolsa', 250, 'EN_GRANO', 6.85, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000605', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 11.74, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000606', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 11.74, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000607', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 11.74, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000608', 'G', 'Bolsa', 450, 'EN_GRANO', 12.33, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000609', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 23.48, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000610', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 23.48, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000611', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 23.48, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000006', 'V0000612', 'G', 'Bolsa', 900, 'EN_GRANO', 24.65, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000701', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 6.96, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000702', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 6.96, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000703', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 6.96, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000704', 'G', 'Bolsa', 250, 'EN_GRANO', 7.3, 30, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000705', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 12.52, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000706', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 12.52, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000707', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 12.52, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000708', 'G', 'Bolsa', 450, 'EN_GRANO', 13.15, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000709', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 25.04, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000710', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 25.04, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000711', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 25.04, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000007', 'V0000712', 'G', 'Bolsa', 900, 'EN_GRANO', 26.3, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000801', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 11.3, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000802', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 11.3, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000803', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 11.3, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000804', 'G', 'Bolsa', 250, 'EN_GRANO', 11.87, 29, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000805', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 20.35, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000806', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 20.35, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000807', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 20.35, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000808', 'G', 'Bolsa', 450, 'EN_GRANO', 21.37, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000809', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 40.7, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000810', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 40.7, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000811', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 40.7, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000008', 'V0000812', 'G', 'Bolsa', 900, 'EN_GRANO', 42.73, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000901', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 12.17, 28, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000902', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 12.17, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000903', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 12.17, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000904', 'G', 'Bolsa', 250, 'EN_GRANO', 12.78, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000905', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 21.91, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000906', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 21.91, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000907', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 21.91, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000908', 'G', 'Bolsa', 450, 'EN_GRANO', 23.01, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000909', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 43.83, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000910', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 43.83, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000911', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 43.83, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000009', 'V0000912', 'G', 'Bolsa', 900, 'EN_GRANO', 46.02, 27, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001001', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 19.13, 32, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001002', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 19.13, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001003', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 19.13, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001004', 'G', 'Bolsa', 250, 'EN_GRANO', 20.09, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001005', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 34.43, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001006', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 34.43, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001007', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 34.43, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001008', 'G', 'Bolsa', 450, 'EN_GRANO', 36.16, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001009', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 68.87, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001010', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 68.87, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001011', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 68.87, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000010', 'V0001012', 'G', 'Bolsa', 900, 'EN_GRANO', 72.31, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001101', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 8.7, 32, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001102', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 8.7, 32, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001103', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 8.7, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001104', 'G', 'Bolsa', 250, 'EN_GRANO', 9.13, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001105', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 15.65, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001106', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 15.65, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001107', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 15.65, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001108', 'G', 'Bolsa', 450, 'EN_GRANO', 16.43, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001109', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 31.3, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001110', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 31.3, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001111', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 31.3, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000011', 'V0001112', 'G', 'Bolsa', 900, 'EN_GRANO', 32.87, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001201', 'G', 'Bolsa', 250, 'MOLIDO_MEDIA', 8.26, 32, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001202', 'G', 'Bolsa', 250, 'MOLIDO_FINA', 8.26, 32, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001203', 'G', 'Bolsa', 250, 'MOLIDO_GRUESA', 8.26, 32, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001204', 'G', 'Bolsa', 250, 'EN_GRANO', 8.68, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001205', 'G', 'Bolsa', 450, 'MOLIDO_MEDIA', 14.87, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001206', 'G', 'Bolsa', 450, 'MOLIDO_FINA', 14.87, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001207', 'G', 'Bolsa', 450, 'MOLIDO_GRUESA', 14.87, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001208', 'G', 'Bolsa', 450, 'EN_GRANO', 15.62, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001209', 'G', 'Bolsa', 900, 'MOLIDO_MEDIA', 29.74, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001210', 'G', 'Bolsa', 900, 'MOLIDO_FINA', 29.74, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001211', 'G', 'Bolsa', 900, 'MOLIDO_GRUESA', 29.74, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000012', 'V0001212', 'G', 'Bolsa', 900, 'EN_GRANO', 31.23, 31, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000013', 'V0001301', 'UND', 'Unidad', 1, 'NO_APLICA', 3.91, 337, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000014', 'V0001401', 'UND', 'Unidad', 1, 'NO_APLICA', 4.35, 373, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000015', 'V0001501', 'UND', 'Unidad', 1, 'NO_APLICA', 3.04, 377, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000016', 'V0001601', 'UND', 'Unidad', 1, 'NO_APLICA', 5.22, 396, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000017', 'V0001701', 'UND', 'Unidad', 1, 'NO_APLICA', 3.48, 360, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000018', 'V0001801', 'UND', 'Unidad', 1, 'NO_APLICA', 6.09, 322, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000019', 'V0001901', 'UND', 'Unidad', 1, 'NO_APLICA', 2.61, 335, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000020', 'V0002001', 'UND', 'Unidad', 1, 'NO_APLICA', 3.91, 319, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000021', 'V0002101', 'UND', 'Unidad', 1, 'NO_APLICA', 21.74, 400, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000022', 'V0002201', 'UND', 'Unidad', 1, 'NO_APLICA', 25.22, 384, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000023', 'V0002301', 'UND', 'Unidad', 1, 'NO_APLICA', 20.87, 370, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000024', 'V0002401', 'UND', 'Unidad', 1, 'NO_APLICA', 15.65, 388, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000025', 'V0002501', 'UND', 'Caja de 6 unidades', 1, 'NO_APLICA', 3.91, 398, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000026', 'V0002601', 'UND', 'Caja de 6 unidades', 1, 'NO_APLICA', 4.78, 366, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000027', 'V0002701', 'UND', 'Funda de 200 g', 1, 'NO_APLICA', 3.04, 369, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000028', 'V0002801', 'UND', 'Caja de 12 unidades', 1, 'NO_APLICA', 2.61, 318, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000029', 'V0002901', 'UND', 'Caja de 6 unidades', 1, 'NO_APLICA', 3.48, 372, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000030', 'V0003001', 'UND', 'Funda de 200 g', 1, 'NO_APLICA', 3.04, 395, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000031', 'V0003101', 'UND', 'Funda de 250 g', 1, 'NO_APLICA', 3.04, 315, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000032', 'V0003201', 'UND', 'Funda de 250 g', 1, 'NO_APLICA', 2.17, 400, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000033', 'V0003301', 'UND', 'Funda de 450 g', 1, 'NO_APLICA', 2.17, 389, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000034', 'V0003401', 'UND', 'Frasco de 250 g', 1, 'NO_APLICA', 3.91, 381, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000035', 'V0003501', 'UND', 'Funda de 450 g', 1, 'NO_APLICA', 2.61, 388, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000036', 'V0003601', 'UND', 'Tableta de 200 g', 1, 'NO_APLICA', 4.35, 387, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000037', 'V0003701', 'UND', '1 caja de regalo', 1, 'NO_APLICA', 13.04, 307, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000038', 'V0003801', 'UND', '1 caja de regalo', 1, 'NO_APLICA', 12.17, 391, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000039', 'V0003901', 'UND', '1 kit de regalo', 1, 'NO_APLICA', 10.43, 370, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000040', 'V0004001', 'UND', '1 estuche de regalo', 1, 'NO_APLICA', 19.13, 312, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000041', 'V0004101', 'UND', '1 caja de regalo', 1, 'NO_APLICA', 14.78, 305, 'A', NULL);
INSERT INTO PRESENTACION (PRD_CODIGO, PRE_CODIGO, UNM_CODIGO, PRE_NOMBRE, PRE_CANTIDAD, PRE_MOLIENDA, PRE_PRECIO, PRE_STOCK, PRE_ESTADO, PRE_IMAGEN_URL) VALUES ('P0000042', 'V0004201', 'UND', '1 canasta de regalo', 1, 'NO_APLICA', 17.39, 352, 'A', NULL);

--==================================================================--
-- SECCIÓN 9: USUARIOS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO USUARIO (USR_CODIGO, USR_NOMBRE, USR_CORREO, USR_TELEFONO, USR_PASSWORD_HASH, USR_FECHA_REGISTRO, USR_ESTADO, USR_AUTH_ID, USR_APELLIDO) VALUES ('U000000001', 'Administrador', 'admin@example.com', '0990000001', NULL, DATE '2026-11-01', 'A', '00000000-0000-4000-8000-000000000001', 'Demo');
INSERT INTO USUARIO (USR_CODIGO, USR_NOMBRE, USR_CORREO, USR_TELEFONO, USR_PASSWORD_HASH, USR_FECHA_REGISTRO, USR_ESTADO, USR_AUTH_ID, USR_APELLIDO) VALUES ('U000000002', 'Soporte', 'soporte@example.com', '0990000002', NULL, DATE '2026-11-02', 'A', '00000000-0000-4000-8000-000000000002', 'Demo');
INSERT INTO USUARIO (USR_CODIGO, USR_NOMBRE, USR_CORREO, USR_TELEFONO, USR_PASSWORD_HASH, USR_FECHA_REGISTRO, USR_ESTADO, USR_AUTH_ID, USR_APELLIDO) VALUES ('U000000003', 'Ana', 'ana.prueba@example.com', '0990000003', NULL, DATE '2026-11-10', 'A', '00000000-0000-4000-8000-000000000003', 'Prueba');
INSERT INTO USUARIO (USR_CODIGO, USR_NOMBRE, USR_CORREO, USR_TELEFONO, USR_PASSWORD_HASH, USR_FECHA_REGISTRO, USR_ESTADO, USR_AUTH_ID, USR_APELLIDO) VALUES ('U000000004', 'Luis', 'luis.mora@example.com', '0990000004', NULL, DATE '2026-11-12', 'A', '00000000-0000-4000-8000-000000000004', 'Mora');
INSERT INTO USUARIO (USR_CODIGO, USR_NOMBRE, USR_CORREO, USR_TELEFONO, USR_PASSWORD_HASH, USR_FECHA_REGISTRO, USR_ESTADO, USR_AUTH_ID, USR_APELLIDO) VALUES ('U000000005', 'Carlos', 'carlos.reparto@example.com', '0990000005', NULL, DATE '2026-11-15', 'A', '00000000-0000-4000-8000-000000000005', 'Reparto');

--==================================================================--
-- SECCIÓN 10: ROLES POR USUARIO
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO USUARIO_ROL (ROL_CODIGO, USR_CODIGO, URO_FECHA_ASIGNACION) VALUES (1, 'U000000001', DATE '2026-11-20');
INSERT INTO USUARIO_ROL (ROL_CODIGO, USR_CODIGO, URO_FECHA_ASIGNACION) VALUES (2, 'U000000001', DATE '2026-11-20');
INSERT INTO USUARIO_ROL (ROL_CODIGO, USR_CODIGO, URO_FECHA_ASIGNACION) VALUES (1, 'U000000002', DATE '2026-11-20');
INSERT INTO USUARIO_ROL (ROL_CODIGO, USR_CODIGO, URO_FECHA_ASIGNACION) VALUES (3, 'U000000002', DATE '2026-11-20');
INSERT INTO USUARIO_ROL (ROL_CODIGO, USR_CODIGO, URO_FECHA_ASIGNACION) VALUES (1, 'U000000003', DATE '2026-11-20');
INSERT INTO USUARIO_ROL (ROL_CODIGO, USR_CODIGO, URO_FECHA_ASIGNACION) VALUES (1, 'U000000004', DATE '2026-11-20');
INSERT INTO USUARIO_ROL (ROL_CODIGO, USR_CODIGO, URO_FECHA_ASIGNACION) VALUES (1, 'U000000005', DATE '2026-11-20');

--==================================================================--
-- SECCIÓN 11: DIRECCIONES
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO DIRECCION (DIR_CODIGO, USR_CODIGO, DIR_PROVINCIA, DIR_CIUDAD, DIR_CALLE_PRINCIPAL, DIR_CALLE_SECUNDARIA, DIR_NUMERO, DIR_REFERENCIA, DIR_PREDETERMINADA) VALUES ('D000000001', 'U000000003', 'Loja', 'Loja', 'Av. Universitaria', 'Mercadillo', '12-34', 'Casa azul junto a la panadería', 1);
INSERT INTO DIRECCION (DIR_CODIGO, USR_CODIGO, DIR_PROVINCIA, DIR_CIUDAD, DIR_CALLE_PRINCIPAL, DIR_CALLE_SECUNDARIA, DIR_NUMERO, DIR_REFERENCIA, DIR_PREDETERMINADA) VALUES ('D000000002', 'U000000004', 'Loja', 'Catamayo', 'Av. Isidro Ayora', NULL, '45', 'Frente al parque central', 1);

--==================================================================--
-- SECCIÓN 12: TARJETAS BANCARIAS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO TARJETA_BANCARIA (TRJ_CODIGO, USR_CODIGO, TRJ_MARCA, TRJ_ULTIMOS, TRJ_MES, TRJ_ANIO, TRJ_TIPO, TRJ_PREDETERMINADA, TRJ_CREADA) VALUES ('20000000-0000-4000-8000-000000000001', 'U000000003', 'Visa', '4242', 8, 2029, 'Crédito', 1, TIMESTAMP '2026-12-01 09:55:00 -05:00');

--==================================================================--
-- SECCIÓN 13: FAVORITOS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO FAVORITO (USR_CODIGO, PRD_CODIGO, FAV_FECHA) VALUES ('U000000003', 'P0000001', DATE '2026-11-28');
INSERT INTO FAVORITO (USR_CODIGO, PRD_CODIGO, FAV_FECHA) VALUES ('U000000004', 'P0000013', DATE '2026-12-02');

--==================================================================--
-- SECCIÓN 14: RESEÑAS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO RESENA (RES_CODIGO, USR_CODIGO, PRD_CODIGO, RES_CALIFICACION, RES_COMENTARIO, RES_FECHA) VALUES (1, 'U000000003', 'P0000001', 5, 'Excelente aroma, me recuerda al café de casa.', DATE '2026-12-05');

--==================================================================--
-- SECCIÓN 15: CARRITOS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO CARRITO (CAR_CODIGO, USR_CODIGO, CAR_FECHA_CREACION, CAR_FECHA_ACTUALIZACION, CAR_ESTADO) VALUES ('C000000001', 'U000000003', DATE '2026-11-30', DATE '2026-12-01', 'CONVERTIDO');
INSERT INTO CARRITO (CAR_CODIGO, USR_CODIGO, CAR_FECHA_CREACION, CAR_FECHA_ACTUALIZACION, CAR_ESTADO) VALUES ('C000000002', 'U000000004', DATE '2026-12-03', DATE '2026-12-03', 'CONVERTIDO');
INSERT INTO CARRITO (CAR_CODIGO, USR_CODIGO, CAR_FECHA_CREACION, CAR_FECHA_ACTUALIZACION, CAR_ESTADO) VALUES ('C000000003', 'U000000003', DATE '2026-12-06', DATE '2026-12-06', 'ACTIVO');

--==================================================================--
-- SECCIÓN 16: DETALLE DE CARRITOS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO DETALLE_CARRITO (PRE_CODIGO, CAR_CODIGO, DCA_CANTIDAD, DCA_FECHA_AGREGADO) VALUES ('V0000101', 'C000000003', 1, DATE '2026-12-06');

--==================================================================--
-- SECCIÓN 17: PEDIDOS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO PEDIDO (PED_CODIGO, USR_CODIGO, CAR_CODIGO, DES_CODIGO, DIR_CODIGO, PED_FECHA, PED_ESTADO, PED_SUBTOTAL, PED_COSTO_ENVIO, PED_TOTAL, PED_RESUMEN, PED_SOLICITUD, PED_IVA) VALUES ('PED000000001', 'U000000003', 'C000000001', NULL, 'D000000001', DATE '2026-12-01', 'Entregado', 18.69, 3.5, 24.99, '{"metodo": "TARJDEMO", "subtotal": 18.69, "iva": 2.8, "envio": 3.5, "items": [{"presentacion": "V0000101", "cantidad": 2, "precio": 7.39}, {"presentacion": "V0001301", "cantidad": 1, "precio": 3.91}]}', '10000000-0000-4000-8000-000000000001', 2.8);
INSERT INTO PEDIDO (PED_CODIGO, USR_CODIGO, CAR_CODIGO, DES_CODIGO, DIR_CODIGO, PED_FECHA, PED_ESTADO, PED_SUBTOTAL, PED_COSTO_ENVIO, PED_TOTAL, PED_RESUMEN, PED_SOLICITUD, PED_IVA) VALUES ('PED000000002', 'U000000004', 'C000000002', NULL, 'D000000002', DATE '2026-12-03', 'Recibido', 11.73, 3.5, 16.99, '{"metodo": "TARJDEMO", "subtotal": 11.73, "iva": 1.76, "envio": 3.5, "items": [{"presentacion": "V0001301", "cantidad": 3, "precio": 3.91}]}', '10000000-0000-4000-8000-000000000002', 1.76);

--==================================================================--
-- SECCIÓN 18: DETALLE DE PEDIDOS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO DETALLE_PEDIDO (PRE_CODIGO, PED_CODIGO, DES_CODIGO, DPE_DESCRIPCION, DPE_CANTIDAD, DPE_PRECIO_UNITARIO) VALUES ('V0000101', 'PED000000001', NULL, 'Café Premium Loja · Bolsa 250 g', 2, 7.39);
INSERT INTO DETALLE_PEDIDO (PRE_CODIGO, PED_CODIGO, DES_CODIGO, DPE_DESCRIPCION, DPE_CANTIDAD, DPE_PRECIO_UNITARIO) VALUES ('V0001301', 'PED000000001', NULL, 'Bocadillos lojanos · Unidad 1 ud.', 1, 3.91);
INSERT INTO DETALLE_PEDIDO (PRE_CODIGO, PED_CODIGO, DES_CODIGO, DPE_DESCRIPCION, DPE_CANTIDAD, DPE_PRECIO_UNITARIO) VALUES ('V0001301', 'PED000000002', NULL, 'Bocadillos lojanos · Unidad 1 ud.', 3, 3.91);

--==================================================================--
-- SECCIÓN 19: ÓRDENES DE COBRO
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO ORDEN_COBRO (ORC_CODIGO, PED_CODIGO, ORC_FECHA_EMISION, ORC_FECHA_VENCIMIENTO, ORC_MONTO, ORC_ESTADO) VALUES ('ORC000000001', 'PED000000001', DATE '2026-12-01', DATE '2026-12-08', 24.99, 'SIMULADO');
INSERT INTO ORDEN_COBRO (ORC_CODIGO, PED_CODIGO, ORC_FECHA_EMISION, ORC_FECHA_VENCIMIENTO, ORC_MONTO, ORC_ESTADO) VALUES ('ORC000000002', 'PED000000002', DATE '2026-12-03', DATE '2026-12-10', 16.99, 'SIMULADO');

--==================================================================--
-- SECCIÓN 20: PAGOS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO PAGO (PAG_CODIGO, ORC_CODIGO, MET_CODIGO, PAG_FECHA, PAG_MONTO, PAG_REFERENCIA, PAG_ESTADO, PAG_FECHA_CONFIRMACION, PAG_CODIGO_ERROR) VALUES ('G000000001', 'ORC000000001', 'TARJDEMO', DATE '2026-12-01', 24.99, 'SIMULACION SIN CARGO REAL PED000000001', 'SIMULADO', DATE '2026-12-01', NULL);
INSERT INTO PAGO (PAG_CODIGO, ORC_CODIGO, MET_CODIGO, PAG_FECHA, PAG_MONTO, PAG_REFERENCIA, PAG_ESTADO, PAG_FECHA_CONFIRMACION, PAG_CODIGO_ERROR) VALUES ('G000000002', 'ORC000000002', 'TARJDEMO', DATE '2026-12-03', 16.99, 'SIMULACION SIN CARGO REAL PED000000002', 'SIMULADO', DATE '2026-12-03', NULL);

--==================================================================--
-- SECCIÓN 21: REPARTIDORES
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO REPARTIDOR (REP_CODIGO, USR_CODIGO, REP_TIPO_VEHICULO, REP_PLACA) VALUES ('R000000001', 'U000000005', 'Motocicleta', 'LBA-1234');

--==================================================================--
-- SECCIÓN 22: ENTREGAS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO ENTREGA (ENT_CODIGO, PED_CODIGO, REP_CODIGO, ENT_RECEPTOR, ENT_TELEFONO, ENT_FECHA_ENTREGA, ENT_OBSERVACION) VALUES ('E000000001', 'PED000000001', 'R000000001', 'Ana Prueba', '0990000003', DATE '2026-12-04', 'Entregado en mano a la clienta.');

--==================================================================--
-- SECCIÓN 23: HISTORIAL DE ENTREGAS
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO HISTORIAL_ENTREGA (HIS_CODIGO, USR_CODIGO, ENT_CODIGO, EST_CODIGO, HIS_FECHA, HIS_OBSERVACION) VALUES (1, 'U000000005', 'E000000001', 3, DATE '2026-12-03', 'Pedido en camino.');
INSERT INTO HISTORIAL_ENTREGA (HIS_CODIGO, USR_CODIGO, ENT_CODIGO, EST_CODIGO, HIS_FECHA, HIS_OBSERVACION) VALUES (2, 'U000000005', 'E000000001', 4, DATE '2026-12-04', 'Pedido entregado.');

--==================================================================--
-- SECCIÓN 24: EVIDENCIAS DE ENTREGA
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO EVIDENCIA_ENTREGA (EVI_CODIGO, HIS_CODIGO, EVI_IMAGEN_URL, EVI_FECHA, EVI_DESCRIPCION) VALUES (1, 2, 'https://example.com/evidencias/E000000001.jpg', DATE '2026-12-04', 'Fotografía del paquete entregado.');

--==================================================================--
-- SECCIÓN 25: INCIDENCIAS DE SOPORTE
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO SOPORTE_INCIDENCIA (INC_CODIGO, INC_SOLICITUD, USR_AUTH_ID, INC_TOKEN_HASH, INC_NOMBRE, INC_CORREO, INC_ASUNTO, INC_CATEGORIA, INC_ESTADO, INC_CREADA, INC_ACTUALIZADA, INC_ULTIMO_CLIENTE, INC_ULTIMO_SOPORTE, INC_LEIDO_CLIENTE, INC_LEIDO_SOPORTE) VALUES (1, '30000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000004', HEXTORAW('AB0EF21F18F4870F8CBAE428EDACB86175913DB8F60E8BF5BA88098B8AE92EBF'), 'Luis Mora', 'luis.mora@example.com', 'Consulta sobre mi pedido PED000000002', 'Envíos', 'Esperando al usuario', TIMESTAMP '2026-12-03 10:00:00 -05:00', TIMESTAMP '2026-12-03 11:00:01 -05:00', TIMESTAMP '2026-12-03 10:00:00 -05:00', TIMESTAMP '2026-12-03 11:00:00 -05:00', NULL, TIMESTAMP '2026-12-03 11:00:01 -05:00');

--==================================================================--
-- SECCIÓN 26: MENSAJES DE SOPORTE
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO SOPORTE_MENSAJE (MSJ_CODIGO, INC_CODIGO, MSJ_SOLICITUD, MSJ_AUTOR_AUTH_ID, MSJ_AUTOR, MSJ_TEXTO, MSJ_CREADO) VALUES (1, 1, '30000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000004', 'Cliente', '¿Cuándo llega mi pedido PED000000002?', TIMESTAMP '2026-12-03 10:00:00 -05:00');
INSERT INTO SOPORTE_MENSAJE (MSJ_CODIGO, INC_CODIGO, MSJ_SOLICITUD, MSJ_AUTOR_AUTH_ID, MSJ_AUTOR, MSJ_TEXTO, MSJ_CREADO) VALUES (2, 1, '30000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', 'Soporte', 'Hola Luis, tu pedido sale mañana y llega en 3 a 5 días hábiles.', TIMESTAMP '2026-12-03 11:00:00 -05:00');
INSERT INTO SOPORTE_MENSAJE (MSJ_CODIGO, INC_CODIGO, MSJ_SOLICITUD, MSJ_AUTOR_AUTH_ID, MSJ_AUTOR, MSJ_TEXTO, MSJ_CREADO) VALUES (3, 1, '30000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000002', 'Sistema', 'Estado cambiado de «Abierta» a «Esperando al usuario».', TIMESTAMP '2026-12-03 11:00:01 -05:00');

--==================================================================--
-- SECCIÓN 27: NOTIFICACIONES DE SOPORTE
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO SOPORTE_NOTIFICACION (NTF_CODIGO, INC_CODIGO, NTF_AUDIENCIA, NTF_CREADA, NTF_ESTADO, NTF_INTENTOS, NTF_PROXIMO_INTENTO, NTF_BLOQUEO, NTF_ENVIADOS, NTF_ERROR) VALUES (1, 1, 'soporte', TIMESTAMP '2026-12-03 10:00:00 -05:00', 'enviada', 1, TIMESTAMP '2026-12-03 10:10:00 -05:00', NULL, 'soporte@example.com', NULL);
INSERT INTO SOPORTE_NOTIFICACION (NTF_CODIGO, INC_CODIGO, NTF_AUDIENCIA, NTF_CREADA, NTF_ESTADO, NTF_INTENTOS, NTF_PROXIMO_INTENTO, NTF_BLOQUEO, NTF_ENVIADOS, NTF_ERROR) VALUES (2, 1, 'cliente', TIMESTAMP '2026-12-03 11:00:00 -05:00', 'enviada', 1, TIMESTAMP '2026-12-03 11:10:00 -05:00', NULL, 'luis.mora@example.com', NULL);

--==================================================================--
-- SECCIÓN 28: AUDITORÍA DE ROLES
--==================================================================--
-- Datos ficticios de demostración.
INSERT INTO SOPORTE_AUDITORIA_ROL (AUD_CODIGO, AUD_ADMINISTRADOR_AUTH_ID, AUD_USUARIO, AUD_ROL, AUD_CONCEDIDO, AUD_CREADA) VALUES (1, '00000000-0000-4000-8000-000000000001', 'soporte@example.com', 'SOPORTE', 1, TIMESTAMP '2026-12-01 08:30:00 -05:00');

commit;
