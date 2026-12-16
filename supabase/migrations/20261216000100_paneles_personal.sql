-- Base 1. Requiere B1-01-roles-aplicacion.sql. Sin permisos directos sobre tablas.
create function public.bodega_catalogo() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not tienda_privado.tiene_rol(array['BODEGA']) then raise exception 'Se requiere el rol de bodega' using errcode='42501'; end if;
  return jsonb_build_object(
    'categorias', (select jsonb_object_agg(cat_codigo,cat_nombre) from public.categoria where cat_estado='A'),
    'productos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'codigo',p.prd_codigo,'nombre',p.prd_nombre,'categoria',p.cat_codigo,
        'descripcion',p.prd_descripcion,'imagen',p.prd_imagen_url,'iva',p.prd_iva_porcentaje,
        'version',p.xmin::text,'variantes',(
          select jsonb_agg(jsonb_build_object('codigo',v.pre_codigo,'nombre',v.pre_nombre,
            'precio',v.pre_precio,'stock',v.pre_stock,'version',v.xmin::text) order by v.pre_codigo)
          from public.presentacion v where v.prd_codigo=p.prd_codigo and v.pre_estado='A'
        )) order by p.prd_nombre) from public.producto p where p.prd_estado='A'
    ),'[]'::jsonb));
end;
$$;

create function public.bodega_guardar_producto(p_datos jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  codigo text := nullif(p_datos->>'codigo','');
  variante text := nullif(p_datos->>'variante','');
  nombre text := btrim(p_datos->>'nombre');
  categoria text := p_datos->>'categoria';
  imagen text := nullif(btrim(p_datos->>'imagen'),'');
  descripcion text := btrim(p_datos->>'descripcion');
  precio numeric;
  stock numeric;
  iva numeric;
  peso numeric;
  molienda text := p_datos->>'molienda';
  siguiente integer;
begin
  if not tienda_privado.tiene_rol(array['BODEGA']) then
    raise exception 'Se requiere el rol de bodega' using errcode='42501';
  end if;
  if p_datos is null or jsonb_typeof(p_datos)<>'object' or
     p_datos - array['codigo','variante','version','version_variante','categoria','nombre',
       'imagen','descripcion','precio','stock','iva','peso','molienda'] <> '{}'::jsonb then
    raise exception 'Campos de producto no permitidos';
  end if;
  precio := (p_datos->>'precio')::numeric;
  stock := (p_datos->>'stock')::numeric;
  iva := (p_datos->>'iva')::numeric;
  if not coalesce(length(nombre) between 1 and 100 and length(descripcion) between 1 and 1000
    and (imagen is not null and (length(imagen)<=500 and imagen ~ '^https://[^[:space:]]+$'))
    and precio between 0.01 and 99999999.99 and precio=round(precio,2)
    and stock between 0 and 9999999 and stock=trunc(stock)
    and iva between 0 and 100 and iva=round(iva,2),false)
    or not exists(select 1 from public.categoria c where c.cat_codigo=categoria and c.cat_estado='A') then
    raise exception 'Revisa el nombre, descripción, imagen, categoría, precio, IVA y existencias';
  end if;
  if codigo is null then
    if variante is not null or p_datos ? 'version' then raise exception 'Identificador inválido'; end if;
    if categoria='CAF' then
      peso := (p_datos->>'peso')::numeric;
      if not coalesce(peso in (250,450,900) and molienda in
        ('MOLIDO_MEDIA','MOLIDO_FINA','MOLIDO_GRUESA','EN_GRANO'),false) then
        raise exception 'Selecciona el peso y la molienda';
      end if;
    else
      peso := 1;
      molienda := 'NO_APLICA';
    end if;
    lock table public.producto in share row exclusive mode;
    select coalesce(max(substr(prd_codigo,2)::integer),0)+1 into siguiente
      from public.producto where prd_codigo ~ '^P[0-9]{7}$';
    if siguiente>99999 then raise exception 'Se agotaron los códigos de presentación'; end if;
    codigo := 'P'||lpad(siguiente::text,7,'0');
    variante := 'V'||lpad(siguiente::text,5,'0')||'01';
    insert into public.producto(prd_codigo,cat_codigo,prd_nombre,prd_descripcion,prd_imagen_url,prd_iva_porcentaje,prd_estado)
      values(codigo,categoria,nombre,descripcion,imagen,iva,'A');
    insert into public.presentacion(prd_codigo,pre_codigo,unm_codigo,pre_nombre,pre_cantidad,pre_molienda,pre_precio,pre_stock,pre_estado)
      values(codigo,variante,case when categoria='CAF' then 'G' else 'UND' end,
        case when categoria='CAF' then peso::text||' g · '||molienda else 'Unidad' end,peso,molienda,precio,stock,'A');
  else
    -- Si una compra cambió el stock, se revierte también la edición del producto.
    update public.producto p set prd_nombre=nombre,prd_descripcion=descripcion,
      cat_codigo=categoria,prd_imagen_url=imagen,prd_iva_porcentaje=iva
      where p.prd_codigo=codigo and p.prd_estado='A' and p.xmin::text=p_datos->>'version'
        and (p.cat_codigo='CAF')=(categoria='CAF');
    if not found then raise exception 'Producto modificado o categoría incompatible. Actualiza el catálogo.'; end if;
    update public.presentacion v set pre_precio=precio,pre_stock=stock
      where v.prd_codigo=codigo and v.pre_codigo=variante and v.pre_estado='A'
        and v.xmin::text=p_datos->>'version_variante';
    if not found then raise exception 'La presentación cambió. Actualiza el catálogo antes de guardar.'; end if;
  end if;
  return codigo;
end;
$$;

revoke all on function public.bodega_catalogo(), public.bodega_guardar_producto(jsonb) from public, anon, authenticated;
grant execute on function public.bodega_catalogo(), public.bodega_guardar_producto(jsonb) to authenticated;

-- Solo en Base 1. Al omitir his_codigo se usa la identidad generada en Base 2.
create foreign table logistica.nuevo_estado (
  usr_codigo varchar(10), ent_codigo varchar(20), est_codigo numeric(10,0),
  his_fecha date, his_observacion varchar(500)
) server base2_operaciones options (schema_name 'public', table_name 'historial_entrega');
revoke all on logistica.nuevo_estado from public, anon, authenticated;

create function public.repartidor_panel() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare usuario_actual text;
begin
  if not tienda_privado.tiene_rol(array['REPARTIDOR']) then
    raise exception 'Se requiere el rol de repartidor' using errcode='42501';
  end if;
  select usr_codigo into strict usuario_actual from public.usuario where usr_auth_id=auth.uid() and usr_estado='A';
  return jsonb_build_object(
    'estados',coalesce((select jsonb_agg(est_descripcion order by est_codigo) from logistica.estado_entrega),'[]'::jsonb),
    'entregas',coalesce((select jsonb_agg(jsonb_build_object(
      'entrega',e.ent_codigo,'pedido',e.ped_codigo,'receptor',e.ent_receptor,'telefono',e.ent_telefono,
      'estado',ultimo.est_descripcion,'version',coalesce(ultimo.his_codigo,0))
      order by e.ent_fecha_entrega nulls first,e.ent_codigo)
      from logistica.entrega e join logistica.repartidor r using(rep_codigo)
      left join lateral (
        select h.his_codigo,s.est_descripcion from logistica.historial_entrega h
        join logistica.estado_entrega s using(est_codigo)
        where h.ent_codigo=e.ent_codigo order by h.his_codigo desc limit 1
      ) ultimo on true where r.usr_codigo=usuario_actual),'[]'::jsonb));
end;
$$;

create function public.repartidor_cambiar_estado(p_datos jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  usuario_actual text;
  entrega_id text := p_datos->>'entrega';
  nuevo numeric;
  anterior record;
  nota text := btrim(coalesce(p_datos->>'observacion',''));
begin
  if not tienda_privado.tiene_rol(array['REPARTIDOR']) then
    raise exception 'Se requiere el rol de repartidor' using errcode='42501';
  end if;
  select usr_codigo into strict usuario_actual from public.usuario where usr_auth_id=auth.uid() and usr_estado='A';
  if length(nota)>500 or entrega_id is null then raise exception 'Revisa la entrega y la observación'; end if;
  perform pg_advisory_xact_lock(hashtextextended('reparto:'||entrega_id,0));
  perform 1 from logistica.entrega e join logistica.repartidor r using(rep_codigo)
    where e.ent_codigo=entrega_id and r.usr_codigo=usuario_actual for update of e,r;
  if not found then raise exception 'La entrega no está asignada a tu cuenta'; end if;
  select est_codigo into nuevo from logistica.estado_entrega where est_descripcion=p_datos->>'estado';
  if not found then raise exception 'Estado no válido'; end if;
  select h.his_codigo,h.est_codigo,s.est_descripcion into anterior
    from logistica.historial_entrega h join logistica.estado_entrega s using(est_codigo)
    where h.ent_codigo=entrega_id order by h.his_codigo desc limit 1;
  if anterior.est_codigo=nuevo then return jsonb_build_object('cambio',false); end if;
  if coalesce(anterior.his_codigo,0)::text is distinct from p_datos->>'version' then
    raise exception 'El estado cambió. Actualiza la lista antes de continuar.';
  end if;
  if lower(anterior.est_descripcion)='entregado' then raise exception 'Esta entrega ya finalizó'; end if;
  insert into logistica.nuevo_estado(usr_codigo,ent_codigo,est_codigo,his_fecha,his_observacion)
    values(usuario_actual,entrega_id,nuevo,(now() at time zone 'America/Guayaquil')::date,coalesce(nullif(nota,''),'Cambio de estado'));
  if lower(p_datos->>'estado')='entregado' then
    update logistica.entrega set ent_fecha_entrega=(now() at time zone 'America/Guayaquil')::date where ent_codigo=entrega_id;
  end if;
  return jsonb_build_object('cambio',true);
end;
$$;
revoke all on function public.repartidor_panel(),public.repartidor_cambiar_estado(jsonb) from public, anon, authenticated;
grant execute on function public.repartidor_panel(),public.repartidor_cambiar_estado(jsonb) to authenticated;
