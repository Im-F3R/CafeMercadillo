-- Ejecutar en Supabase → SQL Editor y copiar el resultado (una sola celda JSON).
-- Solo lee la estructura de las tablas de roles y soporte; no modifica nada ni devuelve datos personales.
select jsonb_pretty(jsonb_build_object(
  'columnas', (
    select jsonb_agg(jsonb_build_object(
      'tabla', c.table_name, 'columna', c.column_name, 'tipo', c.data_type,
      'longitud', c.character_maximum_length, 'precision', c.numeric_precision,
      'nulo', c.is_nullable, 'defecto', c.column_default
    ) order by c.table_name, c.ordinal_position)
    from information_schema.columns c
    where c.table_schema = 'public'
      and c.table_name in ('rol', 'usuario', 'usuario_rol', 'soporte_incidencia', 'soporte_mensaje',
                           'soporte_notificacion', 'soporte_auditoria_rol')
  ),
  'restricciones', (
    select jsonb_agg(jsonb_build_object(
      'tabla', rel.relname, 'nombre', con.conname, 'tipo', con.contype,
      'definicion', pg_get_constraintdef(con.oid)
    ) order by rel.relname, con.conname)
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace n on n.oid = rel.relnamespace
    where n.nspname = 'public'
      and rel.relname in ('rol', 'usuario', 'usuario_rol', 'soporte_incidencia', 'soporte_mensaje',
                          'soporte_notificacion', 'soporte_auditoria_rol')
  ),
  'roles', (select jsonb_agg(to_jsonb(r) order by r.rol_codigo__) from public.rol r),
  'disparadores', (
    select jsonb_agg(jsonb_build_object('tabla', event_object_table, 'nombre', trigger_name, 'accion', action_statement))
    from information_schema.triggers
    where event_object_schema = 'public' and event_object_table like 'soporte%'
  ),
  'extensiones', (select jsonb_agg(extname) from pg_extension)
)) as esquema;
