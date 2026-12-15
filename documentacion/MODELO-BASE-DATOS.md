# Modelo de la base de datos — Café Mercadillo

Extraído de `documentacion/scriptDB-CafeMercadillo.sql` (modelo físico Oracle generado desde el esquema de Supabase) y de las descripciones de `documentacion/Modelo-Cafe-Mercadillo.xlsx`.

**28 tablas · 185 atributos**

Leyenda: **PK** clave primaria · **FK** clave foránea (→ tabla referenciada) · **UQ** único · **NN** obligatorio (not null).

## Índice

1. [USUARIO](#usuario)
2. [ROL](#rol)
3. [USUARIO_ROL](#usuario_rol)
4. [DIRECCION](#direccion)
5. [TARJETA_GUARDADA](#tarjeta_guardada)
6. [CATEGORIA](#categoria)
7. [PRODUCTO](#producto)
8. [UNIDAD_MEDIDA](#unidad_medida)
9. [PRESENTACION](#presentacion)
10. [FAVORITO](#favorito)
11. [RESENA](#resena)
12. [CARRITO](#carrito)
13. [DETALLE_CARRITO](#detalle_carrito)
14. [DESCUENTO](#descuento)
15. [PEDIDO](#pedido)
16. [DETALLE_PEDIDO](#detalle_pedido)
17. [METODO_PAGO](#metodo_pago)
18. [ORDEN_COBRO](#orden_cobro)
19. [PAGO](#pago)
20. [REPARTIDOR](#repartidor)
21. [ENTREGA](#entrega)
22. [ESTADO_ENTREGA](#estado_entrega)
23. [HISTORIAL_ENTREGA](#historial_entrega)
24. [EVIDENCIA_ENTREGA](#evidencia_entrega)
25. [SOPORTE_INCIDENCIA](#soporte_incidencia)
26. [SOPORTE_MENSAJE](#soporte_mensaje)
27. [SOPORTE_NOTIFICACION](#soporte_notificacion)
28. [SOPORTE_AUDITORIA_ROL](#soporte_auditoria_rol)

## Relaciones (claves foráneas)

| Tabla hija | Atributo | Tabla padre |
|---|---|---|
| USUARIO_ROL | `ROL_CODIGO__` | ROL |
| USUARIO_ROL | `USR_CODIGO__` | USUARIO |
| DIRECCION | `USR_CODIGO__` | USUARIO |
| TARJETA_GUARDADA | `USR_CODIGO__` | USUARIO |
| PRODUCTO | `CAT_CODIGO__` | CATEGORIA |
| PRESENTACION | `PRD_CODIGO__` | PRODUCTO |
| PRESENTACION | `UNM_CODIGO__` | UNIDAD_MEDIDA |
| FAVORITO | `PRD_CODIGO__` | PRODUCTO |
| FAVORITO | `USR_CODIGO__` | USUARIO |
| RESENA | `PRD_CODIGO__` | PRODUCTO |
| RESENA | `USR_CODIGO__` | USUARIO |
| CARRITO | `USR_CODIGO__` | USUARIO |
| DETALLE_CARRITO | `CAR_CODIGO__` | CARRITO |
| DETALLE_CARRITO | `PRE_CODIGO__` | PRESENTACION |
| PEDIDO | `CAR_CODIGO__` | CARRITO |
| PEDIDO | `DES_CODIGO__` | DESCUENTO |
| PEDIDO | `DIR_CODIGO__` | DIRECCION |
| PEDIDO | `USR_CODIGO__` | USUARIO |
| DETALLE_PEDIDO | `DES_CODIGO__` | DESCUENTO |
| DETALLE_PEDIDO | `PED_CODIGO__` | PEDIDO |
| DETALLE_PEDIDO | `PRE_CODIGO__` | PRESENTACION |
| ORDEN_COBRO | `PED_CODIGO__` | PEDIDO |
| PAGO | `MET_CODIGO__` | METODO_PAGO |
| PAGO | `ORC_CODIGO__` | ORDEN_COBRO |
| REPARTIDOR | `USR_CODIGO__` | USUARIO |
| ENTREGA | `PED_CODIGO__` | PEDIDO |
| ENTREGA | `REP_CODIGO__` | REPARTIDOR |
| HISTORIAL_ENTREGA | `ENT_CODIGO__` | ENTREGA |
| HISTORIAL_ENTREGA | `EST_CODIGO__` | ESTADO_ENTREGA |
| HISTORIAL_ENTREGA | `USR_CODIGO__` | USUARIO |
| EVIDENCIA_ENTREGA | `HIS_CODIGO__` | HISTORIAL_ENTREGA |
| SOPORTE_INCIDENCIA | `USUARIO_ID` | USUARIO (USR_AUTH_ID) |
| SOPORTE_MENSAJE | `INCIDENCIA_ID` | SOPORTE_INCIDENCIA |
| SOPORTE_MENSAJE | `AUTOR_ID` | USUARIO (USR_AUTH_ID) |
| SOPORTE_NOTIFICACION | `INCIDENCIA_ID` | SOPORTE_INCIDENCIA |
| SOPORTE_AUDITORIA_ROL | `ADMINISTRADOR` | USUARIO (USR_AUTH_ID) |

## USUARIO

_Contiene la información general de los usuarios registrados en la tienda (clientes, administradores, soporte y repartidores)_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `USR_CODIGO__` | VARCHAR2(10) | PK | NN |  | Código del usuario, sirve como clave que garantiza su registro único |
| 2 | `USR_NOMBRE__` | VARCHAR2(100) |  | Sí |  | Nombre del usuario |
| 3 | `USR_CORREO__` | VARCHAR2(254) |  | NN |  | Correo electrónico del usuario |
| 4 | `USR_TELEFONO__` | VARCHAR2(10) |  | Sí |  | Teléfono del usuario (10 dígitos) |
| 5 | `USR_PASSWORD_HASH__` | VARCHAR2(255) |  | Sí |  | Contraseña cifrada del modelo anterior (el acceso actual lo gestiona Supabase Auth) |
| 6 | `USR_FECHA_REGISTRO__` | DATE |  | NN |  | Fecha de registro del usuario |
| 7 | `USR_ESTADO__` | VARCHAR2(1) |  | NN |  | Estado del usuario (A=activo, I=inactivo) |
| 8 | `USR_AUTH_ID` | VARCHAR2(36) | UQ | Sí |  | Identificador de la cuenta en Supabase Auth vinculada al usuario |
| 9 | `USR_APELLIDO` | VARCHAR2(100) |  | Sí |  | Apellido del usuario |

## ROL

_Contiene la información general de los roles que puede tener un usuario (cliente, administrador, soporte)_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `ROL_CODIGO__` | NUMBER(3) | PK | NN |  | Código del rol, sirve como clave que garantiza su registro único |
| 2 | `ROL_NOMBRE__` | VARCHAR2(30) |  | NN |  | Nombre del rol (CLIENTE, ADMIN, SOPORTE) |
| 3 | `ROL_DESCRIPCION__` | VARCHAR2(250) |  | NN |  | Descripción del rol |
| 4 | `ROL_ESTADO__` | VARCHAR2(1) |  | NN |  | Estado del rol (A=activo, I=inactivo) |

## USUARIO_ROL

_Contiene la información general de la asignación de roles a cada usuario_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `ROL_CODIGO__` | NUMBER(3) | PK, FK → ROL | NN |  | Código del rol asignado; junto con el usuario forma la clave única de la asignación |
| 2 | `USR_CODIGO__` | VARCHAR2(10) | PK, FK → USUARIO | NN |  | Código del usuario al que se asigna el rol |
| 3 | `USRL_FECHA_ASIGNACION__` | DATE |  | NN |  | Fecha en la que se asignó el rol |

## DIRECCION

_Contiene la información general de las direcciones de entrega de un usuario_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `DIR_CODIGO__` | VARCHAR2(10) | PK | NN |  | Código de la dirección, sirve como clave que garantiza su registro único |
| 2 | `USR_CODIGO__` | VARCHAR2(10) | FK → USUARIO | NN |  | Código del usuario dueño de la dirección |
| 3 | `DIR_PROVINCIA__` | VARCHAR2(35) |  | NN |  | Provincia de la dirección |
| 4 | `DIR_CIUDAD__` | VARCHAR2(35) |  | NN |  | Ciudad de la dirección |
| 5 | `DIR_CALLE_PRINCIPAL__` | VARCHAR2(120) |  | NN |  | Calle principal de la dirección |
| 6 | `DIR_CALLE_SECUNDARIA__` | VARCHAR2(120) |  | Sí |  | Calle secundaria de la dirección |
| 7 | `DIR_NUMERO__` | VARCHAR2(20) |  | Sí |  | Número de casa o edificio |
| 8 | `DIR_REFERENCIA__` | VARCHAR2(60) |  | Sí |  | Referencia para ubicar la dirección |
| 9 | `DIR_PREDETERMINADA` | NUMBER(1) |  | NN | 0 | Indica si es la dirección predeterminada del usuario |

Restricciones: `check (DIR_PREDETERMINADA in (0,1))`

## TARJETA_GUARDADA

_Contiene la información general de las referencias de tarjetas guardadas por un usuario para el pago simulado (sin números completos ni CVV)_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `CODIGO` | VARCHAR2(36) | PK | NN |  | Código de la tarjeta guardada, sirve como clave que garantiza su registro único |
| 2 | `USR_CODIGO__` | VARCHAR2(10) | FK → USUARIO | NN |  | Código del usuario dueño de la tarjeta |
| 3 | `MARCA` | VARCHAR2(20) |  | NN |  | Marca de la tarjeta (Visa, Mastercard, American Express, Diners Club, Discover) |
| 4 | `ULTIMOS` | VARCHAR2(4) |  | NN |  | Últimos cuatro dígitos de la tarjeta |
| 5 | `MES` | NUMBER(10) |  | NN |  | Mes de vencimiento de la tarjeta |
| 6 | `ANIO` | NUMBER(10) |  | NN |  | Año de vencimiento de la tarjeta |
| 7 | `TIPO` | VARCHAR2(10) |  | NN |  | Tipo de tarjeta (Crédito, Débito) |
| 8 | `PREDETERMINADA` | NUMBER(1) |  | NN | 0 | Indica si es la tarjeta predeterminada del usuario |
| 9 | `CREADA` | TIMESTAMP WITH TIME ZONE |  | NN | SYSTIMESTAMP | Fecha y hora en que se guardó la tarjeta |

Restricciones: `check (PREDETERMINADA in (0,1))`

## CATEGORIA

_Contiene la información general de las categorías del catálogo (café, dulces, tradicionales, regalos)_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `CAT_CODIGO__` | VARCHAR2(3) | PK | NN |  | Código de la categoría, sirve como clave que garantiza su registro único |
| 2 | `CAT_NOMBRE__` | VARCHAR2(100) |  | NN |  | Nombre de la categoría |
| 3 | `CAT_DESCRIPCION__` | VARCHAR2(250) |  | NN |  | Descripción de la categoría |
| 4 | `CAT_ESTADO__` | VARCHAR2(1) |  | NN |  | Estado de la categoría (A=activa, I=inactiva) |

## PRODUCTO

_Contiene la información general de los productos que se venden en la tienda_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `PRD_CODIGO__` | VARCHAR2(8) | PK | NN |  | Código del producto, sirve como clave que garantiza su registro único |
| 2 | `CAT_CODIGO__` | VARCHAR2(3) | FK → CATEGORIA | NN |  | Código de la categoría a la que pertenece el producto |
| 3 | `PRD_NOMBRE__` | VARCHAR2(100) |  | NN |  | Nombre del producto |
| 4 | `PRD_DESCRIPCION__` | VARCHAR2(1000) |  | NN |  | Descripción del producto (origen, características, preparación y conservación) |
| 5 | `PRD_IMAGEN_URL__` | VARCHAR2(500) |  | NN |  | Dirección de la imagen del producto |
| 6 | `PRD_IVA_PORCENTAJE__` | NUMBER(5,2) |  | NN |  | Porcentaje de IVA del producto que se suma al pagar (15 %) |
| 7 | `PRD_ESTADO__` | VARCHAR2(1) |  | NN |  | Estado del producto (A=a la venta, I=desactivado) |

## UNIDAD_MEDIDA

_Contiene la información general de las unidades de medida de las presentaciones (gramo, unidad)_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `UNM_CODIGO__` | VARCHAR2(5) | PK | NN |  | Código de la unidad de medida, sirve como clave que garantiza su registro único |
| 2 | `UNM_NOMBRE__` | VARCHAR2(40) |  | NN |  | Nombre de la unidad de medida |
| 3 | `UNM_ABREVIATURA__` | VARCHAR2(10) |  | NN |  | Abreviatura de la unidad de medida |
| 4 | `UNM_TIPO` | VARCHAR2(15) |  | NN |  | Tipo de unidad de medida (PESO, UNIDAD) |

## PRESENTACION

_Contiene la información general de las presentaciones de un producto con su peso, molienda, precio y stock_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `PRD_CODIGO__` | VARCHAR2(8) | FK → PRODUCTO | NN |  | Código del producto al que pertenece la presentación |
| 2 | `PRE_CODIGO__` | VARCHAR2(8) | PK | NN |  | Código de la presentación, sirve como clave que garantiza su registro único |
| 3 | `UNM_CODIGO__` | VARCHAR2(5) | FK → UNIDAD_MEDIDA | NN |  | Código de la unidad de medida de la presentación |
| 4 | `PRE_NOMBRE__` | VARCHAR2(60) |  | Sí |  | Nombre de la presentación (por ejemplo, Bolsa) |
| 5 | `PRE_CANTIDAD__` | NUMBER(10,3) |  | Sí |  | Cantidad de la presentación en la unidad de medida (por ejemplo, 250 gramos) |
| 6 | `PRE_MOLIENDA__` | VARCHAR2(20) |  | Sí |  | Tipo de molienda (MOLIDO_MEDIA, MOLIDO_FINA, MOLIDO_GRUESA, EN_GRANO, NO_APLICA) |
| 7 | `PRE_PRECIO__` | NUMBER(10,2) |  | Sí |  | Precio de la presentación sin IVA |
| 8 | `PRE_STOCK__` | NUMBER(7) |  | Sí |  | Unidades disponibles de la presentación |
| 9 | `PRE_ESTADO__` | VARCHAR2(1) |  | NN |  | Estado de la presentación (A=a la venta, I=desactivada) |
| 10 | `PRE_IMAGEN_URL__` | VARCHAR2(500) |  | Sí |  | Dirección de la fotografía propia de la presentación (opcional) |

## FAVORITO

_Contiene la información general de los productos que un usuario guardó como favoritos_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `USR_CODIGO__` | VARCHAR2(10) | PK, FK → USUARIO | NN |  | Código del usuario; junto con el producto forma la clave única del favorito |
| 2 | `PRD_CODIGO__` | VARCHAR2(8) | PK, FK → PRODUCTO | NN |  | Código del producto guardado como favorito |
| 3 | `FAV_FECHA__` | DATE |  | NN |  | Fecha en la que se guardó el favorito |

## RESENA

_Contiene la información general de las opiniones y calificaciones que los usuarios dan a un producto_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `RES_CODIGO__` | NUMBER(10) | PK | NN |  | Código de la reseña, sirve como clave que garantiza su registro único |
| 2 | `USR_CODIGO__` | VARCHAR2(10) | FK → USUARIO | NN |  | Código del usuario que escribe la reseña |
| 3 | `PRD_CODIGO__` | VARCHAR2(8) | FK → PRODUCTO | NN |  | Código del producto reseñado |
| 4 | `RES_CALIFICACION__` | NUMBER |  | NN |  | Calificación del producto (1 a 5) |
| 5 | `RES_COMENTARIO__` | VARCHAR2(500) |  | NN |  | Comentario de la reseña |
| 6 | `RES_FECHA__` | DATE |  | NN |  | Fecha de la reseña |

## CARRITO

_Contiene la información general del carrito de compras de un usuario_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `CAR_CODIGO__` | VARCHAR2(20) | PK | NN |  | Código del carrito, sirve como clave que garantiza su registro único |
| 2 | `USR_CODIGO__` | VARCHAR2(10) | FK → USUARIO | NN |  | Código del usuario dueño del carrito |
| 3 | `CAR_FECHA_CREACION__` | DATE |  | NN |  | Fecha de creación del carrito |
| 4 | `CAR_FECHA_ACTUALIZACION__` | DATE |  | NN |  | Fecha de la última actualización del carrito |
| 5 | `CAR_ESTADO__` | VARCHAR2(15) |  | NN |  | Estado del carrito |

## DETALLE_CARRITO

_Contiene la información general de las presentaciones y cantidades agregadas a un carrito_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `PRE_CODIGO__` | VARCHAR2(8) | PK, FK → PRESENTACION | NN |  | Código de la presentación agregada; junto con el carrito forma la clave única del detalle |
| 2 | `CAR_CODIGO__` | VARCHAR2(20) | PK, FK → CARRITO | NN |  | Código del carrito al que pertenece el detalle |
| 3 | `DCA_CANTIDAD__` | NUMBER(6) |  | NN |  | Cantidad de la presentación en el carrito |
| 4 | `DCA_FECHA_AGREGADO__` | DATE |  | NN |  | Fecha en la que se agregó la presentación al carrito |

## DESCUENTO

_Contiene la información general de los descuentos y cupones de la tienda_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `DES_CODIGO__` | NUMBER(10) | PK | NN |  | Código del descuento, sirve como clave que garantiza su registro único |
| 2 | `DES_NOMBRE__` | VARCHAR2(100) |  | NN |  | Nombre del descuento |
| 3 | `DES_CUPON__` | VARCHAR2(30) |  | NN |  | Código del cupón que aplica el descuento |
| 4 | `DES_TIPO__` | VARCHAR2(15) |  | NN |  | Tipo de descuento (porcentaje o valor fijo) |
| 5 | `DES_VALOR__` | NUMBER(10,2) |  | NN |  | Valor del descuento |
| 6 | `DES_FECHA_INICIO__` | DATE |  | NN |  | Fecha de inicio del descuento |
| 7 | `DES_FECHA_FIN__` | DATE |  | NN |  | Fecha de finalización del descuento |
| 8 | `DES_ESTADO__` | VARCHAR2(1) |  | NN |  | Estado del descuento (A=activo, I=inactivo) |

## PEDIDO

_Contiene la información general de los pedidos realizados por un usuario_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `PED_CODIGO__` | VARCHAR2(20) | PK | NN |  | Código del pedido, sirve como clave que garantiza su registro único |
| 2 | `USR_CODIGO__` | VARCHAR2(10) | FK → USUARIO | NN |  | Código del usuario que realiza el pedido |
| 3 | `CAR_CODIGO__` | VARCHAR2(20) | FK → CARRITO | Sí |  | Código del carrito del que se generó el pedido |
| 4 | `DES_CODIGO__` | NUMBER(10) | FK → DESCUENTO | Sí |  | Código del descuento aplicado al pedido |
| 5 | `DIR_CODIGO__` | VARCHAR2(10) | FK → DIRECCION | NN |  | Código de la dirección de entrega del pedido |
| 6 | `PED_FECHA__` | DATE |  | NN |  | Fecha del pedido |
| 7 | `PED_ESTADO__` | VARCHAR2(20) |  | NN |  | Estado del pedido (Recibido, Preparando, Enviado, Entregado) |
| 8 | `PED_SUBTOTAL__` | NUMBER(12,2) |  | NN |  | Subtotal del pedido sin IVA |
| 9 | `PED_COSTO_ENVIO__` | NUMBER(10,2) |  | NN |  | Costo de envío del pedido |
| 10 | `PED_TOTAL__` | NUMBER(12,2) |  | NN |  | Total a pagar del pedido (subtotal + IVA + envío) |
| 11 | `PED_RESUMEN` | CLOB |  | Sí |  | Resumen del pedido (productos, nombres y precios al momento de la compra) |
| 12 | `PED_SOLICITUD` | VARCHAR2(36) | UQ | Sí |  | Identificador de la solicitud que evita registrar el mismo pedido dos veces |
| 13 | `PED_IVA__` | NUMBER(12,2) |  | NN | 0 | Valor del IVA del pedido (15 % sobre el precio de los productos) |

## DETALLE_PEDIDO

_Contiene la información general de las presentaciones, cantidades y precios de cada pedido_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `PRE_CODIGO__` | VARCHAR2(8) | PK, FK → PRESENTACION | NN |  | Código de la presentación comprada; junto con el pedido forma la clave única del detalle |
| 2 | `PED_CODIGO__` | VARCHAR2(20) | PK, FK → PEDIDO | NN |  | Código del pedido al que pertenece el detalle |
| 3 | `DES_CODIGO__` | NUMBER(10) | FK → DESCUENTO | Sí |  | Código del descuento aplicado a la línea del pedido |
| 4 | `DPE_DESCRIPCION__` | VARCHAR2(160) |  | NN |  | Descripción del producto comprado |
| 5 | `DPE_CANTIDAD__` | NUMBER(5) |  | NN |  | Cantidad comprada |
| 6 | `DPE_PRECIO_UNITARIO__` | NUMBER(10,2) |  | NN |  | Precio unitario al momento de la compra |

## METODO_PAGO

_Contiene la información general de los métodos de pago disponibles en la tienda_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `MET_CODIGO__` | VARCHAR2(10) | PK | NN |  | Código del método de pago, sirve como clave que garantiza su registro único |
| 2 | `MET_NOMBRE__` | VARCHAR2(50) |  | NN |  | Nombre del método de pago |
| 3 | `MET_DESCRIPCION__` | VARCHAR2(250) |  | NN |  | Descripción del método de pago |
| 4 | `MET_ESTADO__` | VARCHAR2(1) |  | NN |  | Estado del método de pago (A=activo, I=inactivo) |

## ORDEN_COBRO

_Contiene la información general de las órdenes de cobro emitidas para un pedido_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `ORC_CODIGO__` | VARCHAR2(20) | PK | NN |  | Código de la orden de cobro, sirve como clave que garantiza su registro único |
| 2 | `PED_CODIGO__` | VARCHAR2(20) | FK → PEDIDO | NN |  | Código del pedido al que corresponde la orden de cobro |
| 3 | `ORC_FECHA_EMISION__` | DATE |  | NN |  | Fecha de emisión de la orden de cobro |
| 4 | `ORC_FECHA_VENCIMIENTO__` | DATE |  | NN |  | Fecha de vencimiento de la orden de cobro |
| 5 | `ORC_MONTO__` | NUMBER(10,2) |  | NN |  | Monto a cobrar |
| 6 | `ORC_ESTADO__` | VARCHAR2(15) |  | NN |  | Estado de la orden de cobro |

## PAGO

_Contiene la información general de los pagos registrados para una orden de cobro_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `PAG_CODIGO__` | VARCHAR2(20) | PK | NN |  | Código del pago, sirve como clave que garantiza su registro único |
| 2 | `ORC_CODIGO__` | VARCHAR2(20) | FK → ORDEN_COBRO | NN |  | Código de la orden de cobro que se paga |
| 3 | `MET_CODIGO__` | VARCHAR2(10) | FK → METODO_PAGO | NN |  | Código del método de pago utilizado |
| 4 | `PAG_FECHA__` | DATE |  | NN |  | Fecha del pago |
| 5 | `PAG_MONTO__` | NUMBER(10,2) |  | NN |  | Monto pagado |
| 6 | `PAG_REFERENCIA__` | VARCHAR2(100) |  | Sí |  | Referencia del pago |
| 7 | `PAG_ESTADO__` | VARCHAR2(15) |  | NN |  | Estado del pago (PENDIENTE, SIMULADO) |
| 8 | `PAG_FECHA_CONFIRMACION__` | DATE |  | Sí |  | Fecha de confirmación del pago |
| 9 | `PAG_CODIGO_ERROR__` | VARCHAR2(30) |  | Sí |  | Código de error cuando el pago es rechazado |

## REPARTIDOR

_Contiene la información general de los repartidores encargados de las entregas_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `REP_CODIGO__` | VARCHAR2(10) | PK | NN |  | Código del repartidor, sirve como clave que garantiza su registro único |
| 2 | `USR_CODIGO__` | VARCHAR2(10) | FK → USUARIO | NN |  | Código del usuario vinculado al repartidor |
| 3 | `REP_TIPO_VEHICULO__` | VARCHAR2(30) |  | NN |  | Tipo de vehículo del repartidor |
| 4 | `REP_PLACA__` | VARCHAR2(15) |  | NN |  | Placa del vehículo del repartidor |

## ENTREGA

_Contiene la información general de la entrega de un pedido_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `ENT_CODIGO__` | VARCHAR2(20) | PK | NN |  | Código de la entrega, sirve como clave que garantiza su registro único |
| 2 | `PED_CODIGO__` | VARCHAR2(20) | FK → PEDIDO, UQ | NN |  | Código del pedido que se entrega (un pedido tiene una sola entrega) |
| 3 | `REP_CODIGO__` | VARCHAR2(10) | FK → REPARTIDOR | NN |  | Código del repartidor asignado a la entrega |
| 4 | `ENT_RECEPTOR__` | VARCHAR2(100) |  | NN |  | Nombre de la persona que recibe el pedido |
| 5 | `ENT_TELEFONO__` | VARCHAR2(10) |  | NN |  | Teléfono de la persona que recibe el pedido |
| 6 | `ENT_FECHA_ENTREGA__` | DATE |  | Sí |  | Fecha en la que se realizó la entrega |
| 7 | `ENT_OBSERVACION__` | VARCHAR2(500) |  | Sí |  | Observación de la entrega |

## ESTADO_ENTREGA

_Contiene la información general de los estados por los que pasa una entrega_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `EST_CODIGO__` | NUMBER(10) | PK | NN |  | Código del estado de entrega, sirve como clave que garantiza su registro único |
| 2 | `EST_DESCRIPCION__` | VARCHAR2(30) |  | NN |  | Descripción del estado de entrega |

## HISTORIAL_ENTREGA

_Contiene la información general del historial de cambios de estado de una entrega_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `HIS_CODIGO__` | NUMBER(10) | PK | NN |  | Código del registro del historial, sirve como clave que garantiza su registro único |
| 2 | `USR_CODIGO__` | VARCHAR2(10) | FK → USUARIO | Sí |  | Código del usuario que registra el cambio de estado |
| 3 | `ENT_CODIGO__` | VARCHAR2(20) | FK → ENTREGA | NN |  | Código de la entrega |
| 4 | `EST_CODIGO__` | NUMBER(10) | FK → ESTADO_ENTREGA | NN |  | Código del estado registrado |
| 5 | `HIS_FECHA__` | DATE |  | NN |  | Fecha del cambio de estado |
| 6 | `HIS_OBSERVACION__` | VARCHAR2(500) |  | NN |  | Observación del cambio de estado |

## EVIDENCIA_ENTREGA

_Contiene la información general de las evidencias (fotografías y descripciones) de una entrega_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `EVI_CODIGO__` | NUMBER(10) | PK | NN |  | Código de la evidencia, sirve como clave que garantiza su registro único |
| 2 | `HIS_CODIGO__` | NUMBER(10) | FK → HISTORIAL_ENTREGA | NN |  | Código del registro del historial al que pertenece la evidencia |
| 3 | `EVI_IMAGEN_URL__` | VARCHAR2(500) |  | Sí |  | Dirección de la imagen de la evidencia |
| 4 | `EVI_FECHA__` | DATE |  | Sí |  | Fecha de la evidencia |
| 5 | `EVI_DESCRIPCION__` | VARCHAR2(500) |  | Sí |  | Descripción de la evidencia |

## SOPORTE_INCIDENCIA

_Contiene la información general de las incidencias que los usuarios envían a soporte_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `ID` | NUMBER(19) | PK | NN |  | Identificador de la incidencia, sirve como clave que garantiza su registro único (se muestra como INC-000123) |
| 2 | `SOLICITUD` | VARCHAR2(36) | UQ | NN |  | Identificador de la solicitud que evita registrar la misma incidencia dos veces |
| 3 | `USUARIO_ID` | VARCHAR2(36) | FK → USUARIO (USR_AUTH_ID) | Sí |  | Cuenta de Supabase Auth del usuario que crea la incidencia |
| 4 | `TOKEN_HASH` | RAW(32) |  | NN |  | Huella cifrada de un código de acceso reservado para consultas sin cuenta |
| 5 | `NOMBRE` | VARCHAR2(150) |  | NN |  | Nombre del usuario que crea la incidencia |
| 6 | `CORREO` | VARCHAR2(254) |  | NN |  | Correo al que se envían los avisos de la incidencia |
| 7 | `ASUNTO` | VARCHAR2(150) |  | NN |  | Asunto de la incidencia |
| 8 | `CATEGORIA` | VARCHAR2(20) |  | NN |  | Categoría de la incidencia (Compras, Envíos, Pagos, Cuenta, Otro) |
| 9 | `ESTADO` | VARCHAR2(30) |  | NN | 'Abierta' | Estado de la incidencia (Abierta, En atención, Esperando al usuario, Resuelta) |
| 10 | `CREADA` | TIMESTAMP WITH TIME ZONE |  | NN | SYSTIMESTAMP | Fecha y hora de creación de la incidencia |
| 11 | `ACTUALIZADA` | TIMESTAMP WITH TIME ZONE |  | NN | SYSTIMESTAMP | Fecha y hora de la última actualización de la incidencia |
| 12 | `ULTIMO_CLIENTE` | TIMESTAMP WITH TIME ZONE |  | NN | SYSTIMESTAMP | Fecha y hora del último mensaje del cliente |
| 13 | `ULTIMO_SOPORTE` | TIMESTAMP WITH TIME ZONE |  | Sí |  | Fecha y hora de la última respuesta de soporte |
| 14 | `LEIDO_CLIENTE` | TIMESTAMP WITH TIME ZONE |  | Sí |  | Fecha y hora en que el cliente leyó la incidencia por última vez |
| 15 | `LEIDO_SOPORTE` | TIMESTAMP WITH TIME ZONE |  | Sí |  | Fecha y hora en que soporte leyó la incidencia por última vez |

## SOPORTE_MENSAJE

_Contiene la información general de los mensajes de la conversación de una incidencia_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `ID` | NUMBER(19) | PK | NN |  | Identificador del mensaje, sirve como clave que garantiza su registro único |
| 2 | `INCIDENCIA_ID` | NUMBER(19) | FK → SOPORTE_INCIDENCIA | NN |  | Identificador de la incidencia a la que pertenece el mensaje |
| 3 | `SOLICITUD` | VARCHAR2(36) | UQ | NN |  | Identificador de la solicitud que evita registrar el mismo mensaje dos veces |
| 4 | `AUTOR_ID` | VARCHAR2(36) | FK → USUARIO (USR_AUTH_ID) | Sí |  | Cuenta de Supabase Auth de quien escribe el mensaje |
| 5 | `AUTOR` | VARCHAR2(10) |  | NN |  | Tipo de autor del mensaje (Cliente, Soporte, Sistema) |
| 6 | `TEXTO` | VARCHAR2(2000) |  | NN |  | Contenido del mensaje |
| 7 | `CREADO` | TIMESTAMP WITH TIME ZONE |  | NN | SYSTIMESTAMP | Fecha y hora del mensaje |

## SOPORTE_NOTIFICACION

_Contiene la información general de la cola de avisos por correo de las incidencias_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `ID` | NUMBER(19) | PK | NN |  | Identificador del aviso, sirve como clave que garantiza su registro único |
| 2 | `INCIDENCIA_ID` | NUMBER(19) | FK → SOPORTE_INCIDENCIA | NN |  | Identificador de la incidencia que genera el aviso |
| 3 | `AUDIENCIA` | VARCHAR2(10) |  | NN |  | Destinatarios del aviso (soporte o cliente) |
| 4 | `CREADA` | TIMESTAMP WITH TIME ZONE |  | NN | SYSTIMESTAMP | Fecha y hora de creación del aviso |
| 5 | `ESTADO` | VARCHAR2(15) |  | NN | 'pendiente' | Estado del envío (pendiente, procesando, enviada, fallida) |
| 6 | `INTENTOS` | NUMBER(10) |  | NN | 0 | Número de intentos de envío |
| 7 | `PROXIMO_INTENTO` | TIMESTAMP WITH TIME ZONE |  | NN | SYSTIMESTAMP | Fecha y hora del próximo intento de envío |
| 8 | `BLOQUEO` | VARCHAR2(36) |  | Sí |  | Identificador del proceso que está enviando el aviso |
| 9 | `ENVIADOS` | VARCHAR2(4000) |  | NN |  | Lista de correos a los que ya se envió el aviso |
| 10 | `ERROR` | VARCHAR2(500) |  | Sí |  | Último error del envío |

## SOPORTE_AUDITORIA_ROL

_Contiene la información general del registro de cambios de roles realizados por un administrador_

| # | Atributo | Tipo | Claves | Nulo | Por defecto | Descripción |
|---|---|---|---|---|---|---|
| 1 | `ID` | NUMBER(19) | PK | NN |  | Identificador del registro, sirve como clave que garantiza su registro único |
| 2 | `ADMINISTRADOR` | VARCHAR2(36) | FK → USUARIO (USR_AUTH_ID) | NN |  | Cuenta de Supabase Auth del administrador que realizó el cambio |
| 3 | `USUARIO` | VARCHAR2(254) |  | NN |  | Correo del usuario al que se le cambió el rol |
| 4 | `ROL` | VARCHAR2(30) |  | NN |  | Nombre del rol asignado o retirado |
| 5 | `CONCEDIDO` | NUMBER(1) |  | NN |  | Indica si el rol se asignó (verdadero) o se retiró (falso) |
| 6 | `CREADA` | TIMESTAMP WITH TIME ZONE |  | NN | SYSTIMESTAMP | Fecha y hora del cambio de rol |

Restricciones: `check (CONCEDIDO in (0,1))`
