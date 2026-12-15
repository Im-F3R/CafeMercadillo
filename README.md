# Café Mercadillo

Tienda de demostración con HTML, CSS, JavaScript y Supabase. Publicación: https://cafe-mercadillo.vercel.app.

## Desarrollo

Ejecutar npm ci, npm test y npm start con Node.js 18 o superior. El servidor local sirve dist en el puerto 3000 (variable PORT). npm run build copia public/ a dist, empaqueta la aplicación React con esbuild en dist/app/app.js y prerenderiza las 17 páginas; Vercel publica únicamente dist.

## React

La interfaz está hecha con React 18. En la compilación, `react-dom/server` dibuja cada página (index.html, tienda.html…) con el catálogo de Supabase, de modo que el HTML llega con su contenido (TAW/RDA2). En el navegador, `hydrateRoot` activa esa misma página; si la dirección lleva parámetros (`?id=`, `?q=`, `?tipo=`), React la dibuja directamente en el cliente. El catálogo usado en el prerender viaja incrustado en la página (`#datos-iniciales`) y luego se actualiza desde Supabase.

## Estructura (modelo, vista, controlador)

```
src/
  configuracion.js        configuración pública, páginas y constantes de la tienda
  modelos/                datos y reglas, sin React ni DOM: estado (almacén observable),
                          rutas, catálogo, filtros, cuenta, carrito, autenticación, tarjeta
  controladores/          acciones del usuario: navegación, catálogo, producto, carrito,
                          acceso, pago, cuenta, ayuda, sesión, validación y mensajes
  vistas/                 componentes React (JSX)
    App.jsx               diseño común (encabezado, contenido, pie) y elección de página
    componentes/          piezas reutilizables: Encabezado, Pie, Campo, Productos…
    paginas/              una vista por página: Inicio, Catalogo, Producto, Pago…
    hooks/                useEstado (suscripción al almacén), useFormulario, useAccion
  main.jsx                entrada del navegador (hidratación)
  servidor.jsx            entrada del prerender en la compilación
public/                   plantilla index.html, css/, imagenes/ (WebP), favicon
servidor/                 API Express (misma estructura que el ejemplo ServidorBD)
  server.js               arranque local: npm run servidor (sirve dist y la API)
  app.js                  aplicación Express (también la usa Vercel desde api/index.js)
  Modelo/conexion.js      pool de conexiones pg configurado con .env
  Modelo/probarConexion.js  npm run db:probar
  Modelo/                 productoModelo, usuarioModelo (roles), sesionModelo (Supabase Auth)
  Controlador/            productoControlador y validacionProducto
  Routes/productoRutas.js rutas /api/admin/*
  Middleware/verificarToken.js  token de sesión + rol ADMIN
api/index.js              función de Vercel que publica servidor/app.js en /api/*
.env.example              variables de entorno (copiar como .env)
scripts/                  compilación con esbuild y prerender
tests/                    PostgreSQL (PGlite), soporte, correos, interfaz React (JSDOM) y páginas generadas
supabase/functions/       Edge Function soporte-notificaciones (correos con Brevo)
database/, supabase/      esquema, catálogo y migraciones
```

Las vistas no llaman a Supabase y los modelos no conocen React ni el DOM. Los componentes llaman a los controladores, que actualizan el almacén de `modelos/estado.js`; React vuelve a dibujar lo que cambia mediante `useSyncExternalStore`. Cada función realiza una sola tarea.

## Integración

src/modelos/catalogo.js consulta PRODUCTO, CATEGORIA, PRESENTACION y METODO_PAGO. Los precios y existencias proceden de PRESENTACION. Supabase Auth gestiona contraseñas, registro, sesión y recuperación; USUARIO se vincula mediante usr_auth_id.

tienda_cuenta devuelve exclusivamente perfil, favoritos, direcciones, carrito, pedidos, pagos y seguimiento del usuario autenticado. tienda_operacion valida y guarda cambios. tienda_opiniones devuelve calificación, comentario y fecha públicos. Las funciones comprueban identidad y propiedad en el servidor; las tablas privadas no permiten escrituras directas desde el navegador.

El checkout exige cuenta y calcula precios y existencias en PostgreSQL. Pedido, detalle, orden de cobro, pago pendiente y descuento de stock se registran en una transacción. Una clave de solicitud evita duplicados al reintentar. El pedido conserva nombres y precios aunque cambie el catálogo.

La configuración de src/configuracion.js es pública y no contiene claves administrativas. .env* y .vercel no se publican ni versionan. Las antiguas cuentas locales no se migran: el acceso utiliza Supabase Auth.

## Administración de productos (API Express)

Los administradores gestionan el catálogo en **Mi cuenta → Productos e inventario** (`inventario.html`): añadir productos con sus presentaciones, actualizar stock y precio, eliminar y volver a poner a la venta. La página llama a la API Express de `servidor/`, organizada como el programa de ejemplo (Modelo, Controlador, Routes, Middleware, `.env` y pool de `pg`).

| Método | Ruta | Acción |
|---|---|---|
| GET | `/api/salud` | Comprueba la API y la conexión del pool con PostgreSQL (público, sin datos) |
| GET | `/api/admin/productos` | Productos con presentaciones, categorías y unidades |
| POST | `/api/admin/productos` | Crea un producto con 1 a 12 presentaciones |
| PATCH | `/api/admin/presentaciones/:codigo` | Cambia stock y/o precio |
| DELETE | `/api/admin/productos/:codigo` | Elimina; si tiene pedidos, favoritos u opiniones, lo desactiva |
| PATCH | `/api/admin/productos/:codigo/estado` | Vuelve a poner a la venta (`{ "activo": true }`) |

**Token.** Las rutas `/api/admin/*` exigen `Authorization: Bearer <token>`. El token es el de la sesión de Supabase del usuario: `Middleware/verificarToken.js` lo valida con Supabase Auth y comprueba en la base que la cuenta tiene el rol ADMIN. No hay ningún token fijo en el navegador.

**Pool y `.env`.** `Modelo/conexion.js` crea el pool de `pg` con las variables de `.env` (ver `.env.example`). Para Supabase usa el *Transaction pooler* (puerto 6543) con TLS. `npm run db:probar` comprueba la conexión.

**Puesta en marcha**
1. Local: copia `.env.example` como `.env`, completa `DB_PASSWORD` y el host del pooler, y ejecuta `npm start`.
2. Vercel: en *Settings → Environment Variables* añade `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` y `DB_SSL=true`, y vuelve a desplegar. La API queda publicada en `/api/*` mediante `api/index.js`.

Los productos y presentaciones desactivados dejan de mostrarse en la tienda y no se pueden comprar; sus pedidos y opiniones se conservan.

## Soporte

Los clientes crean incidencias (`INC-000123`) desde Ayuda y las siguen en Mis incidencias; el rol SOPORTE las atiende en el Panel de soporte y ADMIN gestiona los roles. Los avisos por correo salen de la Edge Function `soporte-notificaciones` con Brevo. Funcionamiento, seguridad y activación: [SOPORTE.md](SOPORTE.md).

## Direcciones y tarjetas de la cuenta

La migración `20261204103416_direcciones_y_tarjetas_guardadas.sql` añade `direccion.dir_predeterminada` y `tarjeta_guardada` (hoy `tarjeta_bancaria`, ver «Nombres del modelo»). Se aplica antes de publicar la interfaz. Es compatible con el cliente anterior; ambas webs comparten Supabase. Los índices parciales garantizan una sola predeterminada por usuario y las operaciones bloquean su fila de usuario para serializar los cambios.

El checkout carga la dirección predeterminada (o la primera disponible), permite elegir otra y reutiliza su identificador. Editar sus campos durante el checkout prepara una nueva dirección, que se guarda junto con el pedido. El resumen conserva la dirección original del pedido aunque después se edite la libreta. Las direcciones vinculadas a pedidos no se eliminan. La primera dirección es predeterminada automáticamente; al eliminar una predeterminada sin pedidos se elige otra.

El guardado de tarjeta requiere marcar una casilla desactivada por defecto. Solo se persisten marca, últimos cuatro dígitos, tipo y vencimiento; nunca PAN, CVV ni nombre del titular. Se pueden elegir, predeterminar y eliminar desde Mi cuenta. Estas referencias son para el checkout sin pasarela: **no son tokens bancarios ni permiten cobros reales**. Una integración bancaria futura deberá usar el proveedor para tokenizar, validar la titularidad y confirmar cargos; no debe reutilizar estas referencias como autorizaciones.

El acceso a las referencias está limitado a `tienda_cuenta` y `tienda_operacion`, con identificación mediante `auth.uid()` y comprobación de propietario. La tabla tiene RLS y no concede acceso directo al navegador. Los auxiliares viven en `tienda_privado`, sin permisos públicos. Pedido, nueva dirección, tarjeta opcional y stock se guardan en una transacción idempotente; un fallo revierte todos los cambios.

Se retiraron los rótulos de demostración de la interfaz y los testimonios ficticios de portada. El checkout y el estado de pedido siguen indicando que no hay cargos bancarios. `tests/cuenta-base-datos.cjs` verifica permisos entre cuentas, direcciones predeterminadas, reutilización, historial, consentimiento, tarjetas vencidas e idempotencia; `tests/interfaz.prueba.jsx` verifica selección automática, cambios de selector y ausencia de PAN/CVV en las solicitudes.

## Base de datos

Las migraciones database/002-integracion-tienda.sql y database/003-restringir-trigger.sql ya se aplicaron al proyecto existente de 23 tablas. Dependen del esquema original y de la vinculación previa con Auth. Esos scripts, el catálogo de `database/` y las migraciones anteriores al 15/12/2026 conservan los nombres de entonces (con `__`): son el historial ya aplicado y no se vuelven a ejecutar.

### Nombres del modelo

La migración `supabase/migrations/20261215120000_modelo_prefijos.sql` alinea la base con el modelo documentado en [documentacion/MODELO-BASE-DATOS.md](documentacion/MODELO-BASE-DATOS.md):

- Quita el sufijo `__` de todos los atributos (`usr_codigo__` → `usr_codigo`).
- Renombra `tarjeta_guardada` a `tarjeta_bancaria` con el prefijo `trj_`, y da los prefijos `inc_`, `msj_`, `ntf_` y `aud_` a las tablas de soporte; cada `id` pasa a `<prefijo>_codigo`. `usrl_fecha_asignacion` pasa a `uro_fecha_asignacion`.
- Vuelve a crear las funciones, porque PostgreSQL no actualiza su cuerpo al renombrar columnas. Las respuestas JSON de soporte y tarjetas conservan sus claves, así que la Edge Function de correo no cambia.
- Termina con una comprobación: si una función que la web puede ejecutar sigue usando un nombre anterior, la migración se cancela entera.

Orden para publicarla: aplicar la migración en Supabase (`supabase db push` o pegarla en el SQL Editor) y **después** publicar la web. La compilación de Vercel lee el catálogo de Supabase con los nombres nuevos, así que falla (sin afectar a la versión publicada) si se hace antes. Entre la migración y la nueva publicación la web anterior no puede leer el catálogo; conviene hacerlo seguido.

En Supabase, Authentication → URL Configuration debe permitir https://cafe-mercadillo.vercel.app/ para confirmación y recuperación. Comprobar entrega de correos antes del uso público.

## Alcance pendiente

- El 2 de diciembre de 2026, por solicitud del usuario, se fijó un total de 300–400 unidades por producto, repartido de forma equilibrada entre sus presentaciones. Resultado verificado: 41 productos, 162 presentaciones y 14.668 unidades; los totales por producto quedaron entre 305 y 400. La diferencia entre presentaciones de un mismo producto es como máximo una unidad. Es una carga de inventario de demostración; las compras posteriores descontarán existencias.
- No hay pasarela de cobro ni verificación automática de transferencias.
- Hay panel de productos e inventario para administradores; no hay panel de repartidores ni carga de evidencias. El seguimiento lee los registros existentes.
- Los cupones no están habilitados. DESCUENTO se conserva para una implementación posterior.
- Provincia y ciudad se eligen de una lista local; DIRECCION guarda la selección.
- Contacto y perfil sensorial siguen siendo demostrativos. Verificar precios, impuestos, fotografías y tarifas antes de vender.

## Verificación

npm test comprueba las funciones en PostgreSQL aislado mediante PGlite: aislamiento de cuentas, permisos, stock, precio del servidor, pago pendiente e idempotencia. Las pruebas de interfaz montan los componentes React en JSDOM y comprueban catálogo, variantes, acceso requerido y favoritos pendientes con respuestas simuladas. No sustituyen una compra completa con cuenta real ni una auditoría integral de accesibilidad.

El asesor de Supabase señala funciones SECURITY DEFINER intencionales y tablas privadas sin políticas directas: el acceso está encapsulado en funciones que validan auth.uid(). La protección de contraseñas filtradas está deshabilitada en Auth; revisar https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection.

## Navegación multipágina

La compilación genera 17 documentos HTML independientes con contenido inicial y navegación mediante archivos .html. Los datos privados se cargan tras autenticar la cuenta. node tests/paginas.cjs valida documentos, títulos y destinos. Se conservaron los colores y los textos de precio y nota de portada se aumentaron a 1 rem.

## Simulación de pago con tarjeta

La migración supabase/migrations/20261103042200_simular_pago_tarjeta.sql habilita TARJDEMO y deshabilita PAYPAL. Debe aplicarse en Supabase para que aparezca la tarjeta en el checkout. La interfaz solo ofrece tarjeta si el catálogo remoto la devuelve como activa.

El checkout solo ofrece pago con tarjeta (PayPal se retiró de la interfaz; la función del servidor también lo rechaza). El cliente escribe titular, número, vencimiento y CVV. src/modelos/tarjeta.js da formato a los campos, reconoce la marca, valida el número (Luhn), la fecha y la longitud del CVV. Los datos de la tarjeta no se envían ni se guardan: solo se informa al servidor el resultado de la simulación.

Tarjetas de prueba (no se muestran en la tienda; sirven para las demostraciones): 4242 4242 4242 4242 y 5555 5555 5555 4444 aprueban; 4000 0000 0000 0002 se rechaza por fondos insuficientes. Una aprobación registra PAGO y ORDEN_COBRO como SIMULADO, con referencia explícita sin cargo real. Un rechazo no crea pedido, no consume stock y conserva el carrito.

## IVA

Por petición de ingeniería, los precios de las presentaciones se guardan **sin IVA** y cada producto registra su porcentaje en `prd_iva_porcentaje` (15 %). Al pagar, `tienda_operacion` calcula en PostgreSQL: subtotal sin IVA + IVA de cada producto (redondeado a centavos) + envío. Guarda el IVA en `pedido.ped_iva` y en el resumen del pedido, y la orden de cobro y el pago registran el total con IVA. El envío es gratuito desde $35 con IVA incluido. La migración `supabase/migrations/20261208120000_iva_separado.sql` convierte los precios actuales (precio / 1,15) solo para los productos que aún tienen IVA 0, por lo que puede ejecutarse más de una vez. El panel de inventario registra precios sin IVA y aplica el 15 % por defecto a los productos nuevos.

## Acceso

Si el inicio de sesión falla, la tienda consulta tienda_correo_registrado (supabase/migrations/20261201120000_correo_registrado.sql) para indicar «El usuario no existe» o «La contraseña es incorrecta». La recuperación de contraseña usa la misma comprobación y traduce al español los límites de envío del servicio (por ejemplo, el intervalo de 60 segundos entre correos). Todos los errores de Supabase se traducen en src/modelos/supabase.js y src/modelos/autenticacion.js.
