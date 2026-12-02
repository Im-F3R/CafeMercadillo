# Soporte por incidencias

## Cómo funciona

1. El cliente inicia sesión y, en **Ayuda → Escribe a soporte**, envía asunto, categoría y descripción.
2. Supabase guarda la incidencia con un número como `INC-000123` y el primer mensaje de la conversación.
3. Todos los usuarios activos con el rol **SOPORTE** reciben un correo con el enlace a la incidencia en el **Panel de soporte** (`soporte.html`).
4. El técnico lee la conversación, responde y cambia el estado (`Abierta`, `En atención`, `Esperando al usuario`, `Resuelta`). Cada cambio de estado queda en el historial como mensaje del sistema.
5. El cliente recibe un correo avisando que su incidencia tiene respuesta y la consulta en **Mi cuenta → Mis incidencias** (`incidencias.html`). Si responde, la incidencia se reabre y soporte vuelve a recibir aviso.
6. Los administradores (rol **ADMIN**) también usan el panel y asignan o retiran los roles SOPORTE y ADMIN en **Equipo de soporte** (`equipo.html`). Cada cambio queda en `soporte_auditoria_rol`.

Los contadores de mensajes sin leer aparecen en el icono de cuenta y en el menú de Mi cuenta.

## Seguridad

- El navegador no puede leer ni escribir las tablas `soporte_*`: tienen RLS activo y sin permisos directos.
- Todo pasa por funciones `security definer` que comprueban `auth.uid()` y el rol en el servidor. Un cliente solo ve sus incidencias; el panel y el equipo exigen SOPORTE o ADMIN.
- Cada envío lleva un identificador de solicitud: si se reintenta, no se duplica la incidencia ni el mensaje.
- Un cliente puede crear como máximo 10 incidencias por día.
- La migración `20261202192209_cerrar_api_soporte_sustituida.sql` cierra los RPC de una implementación anterior que ya no usa la web y evita que una incidencia sin propietario pueda leerse desde una cuenta de cliente ajena. Conserva los registros y la API de soporte actualmente publicada.
- La Edge Function no acepta datos del navegador: solo procesa la cola con la clave de servicio, así que no sirve para enviar correos arbitrarios.

## Correos (cola con reintentos)

Crear una incidencia o responder registra un aviso en `soporte_notificacion`. La web llama a la Edge Function `soporte-notificaciones`, que reclama los avisos pendientes, envía cada correo con Brevo y anota el resultado. Si Brevo falla, el aviso queda como `fallida` y se reintenta en las siguientes llamadas (hasta 5 intentos, con espera creciente), sin repetir los destinatarios a los que ya llegó.

## Activación (una sola vez)

### 1. Aplicar la migración

En Supabase → **SQL Editor**, ejecuta el contenido de `supabase/migrations/20261202120000_soporte_incidencias.sql`.
No modifica las tablas existentes (`create table if not exists`); añade índices, cierra el acceso directo y crea las funciones.

### 2. Desplegar la Edge Function

Opción A, desde el panel de Supabase (la función `soporte-notificaciones` ya existe en el proyecto):

1. **Edge Functions → soporte-notificaciones → Code**.
2. Borra todo el código del editor, pega el de `supabase/functions/soporte-notificaciones/index.ts` y pulsa **Deploy updates**. Si el editor tiene más archivos además de `index.ts`, elimínalos: esta versión no los usa.
3. En **Details**, desactiva **Enforce JWT Verification** (Verify JWT) y guarda. La función no recibe datos del navegador y la clave publicable nueva no es un JWT.

Si la función no existiera: **Deploy a new function → Via Editor**, con el nombre `soporte-notificaciones` y los mismos pasos 2 y 3.

Opción B, con la CLI de Supabase:

```bash
supabase functions deploy soporte-notificaciones --project-ref ocprgekkwykgvghrsfrd --no-verify-jwt
```

### 3. Secretos de la función

En **Edge Functions → Secrets**:

| Nombre | Valor |
|---|---|
| `BREVO_API_KEY` | Clave de la API de Brevo (SMTP y API → Claves API) |
| `CORREO_SOPORTE` | Remitente verificado en Brevo |
| `SITIO_URL` | Opcional. Por defecto `https://cafe-mercadillo.vercel.app` |

`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` los pone Supabase automáticamente.

### 4. Roles

Los roles ya existen (`CLIENTE`, `ADMIN`, `SOPORTE`). Un administrador puede asignar SOPORTE desde **Equipo de soporte** escribiendo el correo de una cuenta registrada.

### 5. Comprobar

1. Con una cuenta de cliente, envía una consulta desde Ayuda.
2. Revisa el correo de los técnicos (y la carpeta de spam la primera vez).
3. En Supabase → **Edge Functions → soporte-notificaciones → Logs** se ve cada ejecución; en la tabla `soporte_notificacion`, el estado y el error de cada aviso.

### Opcional: reintentos automáticos

Sin tareas programadas, los avisos fallidos se reintentan cuando alguien vuelve a usar el soporte. Para reintentar cada 5 minutos aunque nadie escriba, activa las extensiones `pg_cron` y `pg_net` (Database → Extensions) y programa una llamada a `https://ocprgekkwykgvghrsfrd.supabase.co/functions/v1/soporte-notificaciones` con método POST.
