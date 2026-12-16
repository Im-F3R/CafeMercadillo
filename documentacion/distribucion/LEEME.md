# Distribución de la base de datos: scripts

Scripts de PostgreSQL para dos proyectos de Supabase. El diseño completo está en el documento "Distribución de la base de datos de Café Mercadillo".

| Orden | Script | Dónde se ejecuta | Qué crea |
|---|---|---|---|
| 1 | `01-base1-tienda.sql` | Base 1 (tienda) | 19 tablas, 24 FK, índices, RLS y el usuario `REPLICADOR` (solo lectura, sin `USR_PASSWORD_HASH`) |
| 2 | `02-base2-logistica-soporte.sql` | Base 2 (logística y soporte) | Enlace a la Base 1, 13 réplicas en `REPL` con sus 15 FK, 9 tablas propias, triggers de integridad entre bases, `SP_SINCRONIZAR` y los trabajos de `pg_cron` |
| 3 | `03-base1-enlace-base2.sql` | Base 1 (tienda) | Las 9 tablas de la Base 2 como tablas foráneas en `LOGISTICA` y los triggers del lado padre en `PEDIDO` y `USUARIO` |

## Antes de ejecutar

- Cambia `'...'` por contraseñas reales y `<host-pooler-baseN>` y `<ref-proyecto-baseN>` por los datos de cada proyecto. Los encuentras en Supabase, en el botón **Connect**, opción *Session pooler*. No subas las contraseñas al repositorio.
- En la Base 2, activa `pg_cron` y `postgres_fdw` en **Database > Extensions** si el `create extension` no tiene permiso.
- Los scripts son para una base vacía: no se pueden ejecutar dos veces.

## Integridad entre bases

| Referencia (Base 2 → Base 1) | Al crear o cambiar el hijo | Al borrar el padre |
|---|---|---|
| `ENTREGA.PED_CODIGO` → `PEDIDO` | se valida contra la réplica y, si aún no llegó, contra la Base 1 | restrict |
| `REPARTIDOR.USR_CODIGO` → `USUARIO` | igual | restrict |
| `SOPORTE_AUDITORIA_ROL.AUD_ADMINISTRADOR_AUTH_ID` → `USUARIO` | igual | restrict |
| `HISTORIAL_ENTREGA.USR_CODIGO` → `USUARIO` | igual | set null |
| `SOPORTE_INCIDENCIA.USR_AUTH_ID` → `USUARIO` | igual | set null |
| `SOPORTE_MENSAJE.MSJ_AUTOR_AUTH_ID` → `USUARIO` | igual | set null |

El borrado del padre se controla dos veces. Primero, los triggers de la Base 1 (script 03) lo revisan antes de borrar. Si algo se los salta, el trigger de la réplica rechaza la sincronización, la deshace y deja el error en `REPL.BITACORA_SINCRONIZACION`.

## Verificación

```sql
-- Base 2: últimas sincronizaciones
select bit_inicio, bit_error, bit_detalle from repl.bitacora_sincronizacion order by bit_codigo desc limit 5;
-- Base 2: trabajos programados
select jobname, schedule, active from cron.job;
-- Base 1: la Base 2 vista desde la tienda
select * from logistica.entrega limit 5;
```

Los tres scripts se probaron en PostgreSQL 16 con dos bases enlazadas por `postgres_fdw`. Lo único que se simuló fue `pg_cron`.
