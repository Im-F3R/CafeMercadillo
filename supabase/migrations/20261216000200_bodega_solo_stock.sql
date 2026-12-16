-- Base 1. Sustituye la edición general sin alterar las operaciones del administrador.
create or replace function public.bodega_guardar_producto(p_datos jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  codigo text := p_datos->>'codigo';
begin
  if not tienda_privado.tiene_rol(array['BODEGA']) then
    raise exception 'Se requiere el rol de bodega' using errcode='42501';
  end if;
  if jsonb_typeof(p_datos) is distinct from 'object' then
    raise exception 'Solicitud de inventario inválida';
  end if;
  if p_datos - array['codigo','variante','version_variante','stock'] <> '{}'::jsonb then
    raise exception 'Bodega solo puede cambiar las existencias';
  end if;
  if coalesce(p_datos->>'stock','') !~ '^[0-9]{1,7}$' then
    raise exception 'Las existencias deben ser un entero entre 0 y 9999999';
  end if;
  update public.presentacion v
     set pre_stock = (p_datos->>'stock')::integer
   where v.prd_codigo = codigo and v.pre_codigo = p_datos->>'variante'
     and v.pre_estado = 'A' and v.xmin::text = p_datos->>'version_variante'
     and exists (select 1 from public.producto p where p.prd_codigo = v.prd_codigo and p.prd_estado = 'A');
  if not found then
    raise exception 'La presentación cambió o ya no está disponible. Actualiza la lista antes de guardar.';
  end if;
  return codigo;
end;
$$;

create or replace function public.bodega_catalogo() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not tienda_privado.tiene_rol(array['BODEGA']) then
    raise exception 'Se requiere el rol de bodega' using errcode='42501';
  end if;
  return jsonb_build_object('productos', coalesce((
    select jsonb_agg(jsonb_build_object('codigo', p.prd_codigo, 'nombre', p.prd_nombre,
      'variantes', opciones.lista) order by p.prd_nombre, p.prd_codigo)
    from public.producto p
    cross join lateral (
      select jsonb_agg(jsonb_build_object('codigo', v.pre_codigo, 'nombre', v.pre_nombre,
        'stock', v.pre_stock, 'version', v.xmin::text) order by v.pre_codigo) as lista
      from public.presentacion v where v.prd_codigo = p.prd_codigo and v.pre_estado = 'A'
    ) opciones
    where p.prd_estado = 'A' and opciones.lista is not null
  ),'[]'::jsonb));
end;
$$;
revoke all on function public.bodega_catalogo(), public.bodega_guardar_producto(jsonb) from public, anon;
grant execute on function public.bodega_catalogo(), public.bodega_guardar_producto(jsonb) to authenticated;
