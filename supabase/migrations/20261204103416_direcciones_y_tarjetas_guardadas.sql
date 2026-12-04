-- Preferencias de cuenta. Nunca almacenar PAN, CVV ni credenciales bancarias.
alter table public.direccion add column dir_predeterminada boolean not null default false;
with primeras as (
  select distinct on (usr_codigo__) dir_codigo__ from public.direccion order by usr_codigo__, dir_codigo__
)
update public.direccion set dir_predeterminada = true where dir_codigo__ in (select dir_codigo__ from primeras);
create unique index direccion_una_predeterminada on public.direccion(usr_codigo__) where dir_predeterminada;

create table public.tarjeta_guardada (
  codigo text primary key default gen_random_uuid()::text,
  usr_codigo__ varchar(10) not null references public.usuario(usr_codigo__) on delete cascade,
  marca text not null check (marca in ('Visa','Mastercard','American Express','Diners Club','Discover')),
  ultimos text not null check (ultimos ~ '^[0-9]{4}$'),
  mes integer not null check (mes between 1 and 12),
  anio integer not null check (anio between 2000 and 2200),
  tipo text not null check (tipo in ('Crédito','Débito')),
  predeterminada boolean not null default false,
  creada timestamptz not null default now()
);
comment on table public.tarjeta_guardada is 'Referencias visuales del checkout sin pasarela bancaria. No son tokens de cobro y no permiten cargos reales.';
create index tarjeta_guardada_usuario on public.tarjeta_guardada(usr_codigo__);
create unique index tarjeta_una_predeterminada on public.tarjeta_guardada(usr_codigo__) where predeterminada;
alter table public.tarjeta_guardada enable row level security;
revoke all on public.tarjeta_guardada from public, anon, authenticated;
-- Acceso exclusivamente por RPC con autorización de propietario, como el resto de la cuenta.
create schema if not exists tienda_privado;
revoke all on schema tienda_privado from public, anon, authenticated;

create function tienda_privado.predeterminar_direccion(p_usuario text, p_codigo text)
returns void language plpgsql set search_path = '' as $$
begin
  if not exists(select 1 from public.direccion where dir_codigo__=p_codigo and usr_codigo__=p_usuario) then
    raise exception 'Dirección no encontrada';
  end if;
  update public.direccion set dir_predeterminada=false where usr_codigo__=p_usuario and dir_predeterminada;
  update public.direccion set dir_predeterminada=true where dir_codigo__=p_codigo and usr_codigo__=p_usuario;
end;
$$;

create function tienda_privado.asegurar_direccion_predeterminada(p_usuario text)
returns void language plpgsql set search_path = '' as $$
begin
  if not exists(select 1 from public.direccion where usr_codigo__=p_usuario and dir_predeterminada) then
    update public.direccion set dir_predeterminada=true where dir_codigo__=(
      select dir_codigo__ from public.direccion where usr_codigo__=p_usuario order by dir_codigo__ limit 1);
  end if;
end;
$$;

create function tienda_privado.guardar_direccion(p_usuario text, p_datos jsonb)
returns text language plpgsql set search_path = '' as $$
declare v_codigo text := nullif(p_datos->>'codigo','');
begin
  if length(trim(coalesce(p_datos->>'provincia',''))) not between 1 and 35
    or length(trim(coalesce(p_datos->>'ciudad',''))) not between 1 and 35
    or length(trim(coalesce(p_datos->>'direccion',''))) not between 1 and 120
    or length(coalesce(p_datos->>'referencia','')) > 60 then
    raise exception 'Revisa la provincia, ciudad, dirección y referencia (máximo 60 caracteres)';
  end if;
  if v_codigo is null then
    v_codigo := 'D' || lpad(nextval('public.tienda_codigo_seq')::text,9,'0');
    insert into public.direccion(dir_codigo__,usr_codigo__,dir_provincia__,dir_ciudad__,dir_calle_principal__,dir_referencia__)
      values(v_codigo,p_usuario,trim(p_datos->>'provincia'),trim(p_datos->>'ciudad'),trim(p_datos->>'direccion'),p_datos->>'referencia');
  else
    update public.direccion set dir_provincia__=trim(p_datos->>'provincia'),dir_ciudad__=trim(p_datos->>'ciudad'),
      dir_calle_principal__=trim(p_datos->>'direccion'),dir_referencia__=p_datos->>'referencia'
      where dir_codigo__=v_codigo and usr_codigo__=p_usuario;
    if not found then raise exception 'Dirección no encontrada'; end if;
  end if;
  if coalesce((p_datos->>'predeterminada')::boolean,false) then
    perform tienda_privado.predeterminar_direccion(p_usuario,v_codigo);
  end if;
  perform tienda_privado.asegurar_direccion_predeterminada(p_usuario);
  return v_codigo;
end;
$$;

create function tienda_privado.eliminar_direccion(p_usuario text, p_codigo text)
returns void language plpgsql set search_path = '' as $$
begin
  if not exists(select 1 from public.direccion where dir_codigo__=p_codigo and usr_codigo__=p_usuario) then
    raise exception 'Dirección no encontrada';
  end if;
  if exists(select 1 from public.pedido where dir_codigo__=p_codigo) then
    raise exception 'Esta dirección está vinculada a un pedido y debe conservarse';
  end if;
  delete from public.direccion where dir_codigo__=p_codigo and usr_codigo__=p_usuario;
  perform tienda_privado.asegurar_direccion_predeterminada(p_usuario);
end;
$$;

create function tienda_privado.gestionar_tarjeta(p_usuario text, p_accion text, p_codigo text)
returns void language plpgsql set search_path = '' as $$
begin
  if not exists(select 1 from public.tarjeta_guardada where codigo=p_codigo and usr_codigo__=p_usuario) then
    raise exception 'Tarjeta no encontrada';
  end if;
  if p_accion='eliminar_tarjeta' then
    delete from public.tarjeta_guardada where codigo=p_codigo and usr_codigo__=p_usuario;
  elsif p_accion='tarjeta_predeterminada' then
    update public.tarjeta_guardada set predeterminada=false where usr_codigo__=p_usuario and predeterminada;
    update public.tarjeta_guardada set predeterminada=true where codigo=p_codigo and usr_codigo__=p_usuario;
  else
    raise exception 'Operación no permitida';
  end if;
  if not exists(select 1 from public.tarjeta_guardada where usr_codigo__=p_usuario and predeterminada) then
    update public.tarjeta_guardada set predeterminada=true where codigo=(
      select codigo from public.tarjeta_guardada where usr_codigo__=p_usuario order by creada,codigo limit 1);
  end if;
end;
$$;

create function tienda_privado.tarjeta_del_pedido(p_usuario text, p_datos jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_tarjeta public.tarjeta_guardada;
  v_datos jsonb := p_datos->'tarjeta';
  v_mes integer;
  v_anio integer;
begin
  if nullif(p_datos->>'tarjeta_codigo','') is not null then
    select * into v_tarjeta from public.tarjeta_guardada where codigo=p_datos->>'tarjeta_codigo' and usr_codigo__=p_usuario;
    if not found then raise exception 'Tarjeta no encontrada'; end if;
  elsif coalesce((p_datos->>'guardar_tarjeta')::boolean,false) then
    if v_datos is null or coalesce(v_datos->>'marca','') not in ('Visa','Mastercard','American Express','Diners Club','Discover')
      or coalesce(v_datos->>'ultimos','') !~ '^[0-9]{4}$'
      or coalesce(v_datos->>'mes','') !~ '^[0-9]{1,2}$' or coalesce(v_datos->>'anio','') !~ '^[0-9]{4}$'
      or coalesce(v_datos->>'tipo','') not in ('Crédito','Débito') then
      raise exception 'Revisa los datos de la tarjeta que deseas guardar';
    end if;
    v_mes := (v_datos->>'mes')::integer;
    v_anio := (v_datos->>'anio')::integer;
    if v_mes not between 1 and 12 or v_anio not between extract(year from current_date)::integer and extract(year from current_date)::integer+20
      or (v_anio=extract(year from current_date)::integer and v_mes<extract(month from current_date)::integer) then
      raise exception 'Revisa el vencimiento de la tarjeta';
    end if;
    -- Reutiliza una referencia visual idéntica; no intenta identificar una tarjeta bancaria real.
    select * into v_tarjeta from public.tarjeta_guardada where usr_codigo__=p_usuario
      and marca=v_datos->>'marca' and ultimos=v_datos->>'ultimos' and mes=v_mes and anio=v_anio and tipo=v_datos->>'tipo'
      order by creada,codigo limit 1;
    if not found then
      insert into public.tarjeta_guardada(usr_codigo__,marca,ultimos,mes,anio,tipo,predeterminada)
        values(p_usuario,v_datos->>'marca',v_datos->>'ultimos',v_mes,v_anio,v_datos->>'tipo',
          not exists(select 1 from public.tarjeta_guardada where usr_codigo__=p_usuario))
        returning * into v_tarjeta;
    end if;
  else
    return null;
  end if;
  if make_date(v_tarjeta.anio,v_tarjeta.mes,1) < date_trunc('month',current_date)::date then
    raise exception 'La tarjeta está vencida. Usa una nueva tarjeta';
  end if;
  return jsonb_build_object('marca',v_tarjeta.marca,'ultimos',v_tarjeta.ultimos,'tipo',v_tarjeta.tipo);
end;
$$;

revoke all on all functions in schema tienda_privado from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.tienda_cuenta()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
   v_usuario public.usuario;
begin
   select * into v_usuario from public.usuario
   where usr_auth_id = auth.uid() and usr_estado__ = 'A';
   if not found then raise exception 'Inicia sesión con una cuenta activa'; end if;
   return jsonb_build_object(
      'perfil', jsonb_build_object('codigo', v_usuario.usr_codigo__,
         'nombre', v_usuario.usr_nombre__, 'apellido', v_usuario.usr_apellido,
         'correo', (select email from auth.users where id = auth.uid()),
         'telefono', v_usuario.usr_telefono__),
      'favoritos', coalesce((select jsonb_agg(prd_codigo__) from public.favorito where usr_codigo__ = v_usuario.usr_codigo__), '[]'::jsonb),
      'direcciones', coalesce((select jsonb_agg(to_jsonb(d)) from public.direccion d where usr_codigo__ = v_usuario.usr_codigo__), '[]'::jsonb),
      'tarjetas', coalesce((select jsonb_agg(to_jsonb(t) - 'usr_codigo__' order by t.predeterminada desc,t.creada,t.codigo)
         from public.tarjeta_guardada t where t.usr_codigo__=v_usuario.usr_codigo__), '[]'::jsonb),
      'carrito', coalesce((select jsonb_agg(to_jsonb(d)) from public.detalle_carrito d
         join public.carrito c on c.car_codigo__ = d.car_codigo__
         where c.usr_codigo__ = v_usuario.usr_codigo__ and c.car_estado__ = 'ACTIVO'), '[]'::jsonb),
      'pedidos', coalesce((select jsonb_agg(jsonb_build_object(
         'codigo', p.ped_codigo__, 'fecha', p.ped_fecha__, 'estado', p.ped_estado__,
         'total', p.ped_total__, 'resumen', p.ped_resumen,
         'pagos', coalesce((select jsonb_agg(jsonb_build_object('estado', g.pag_estado__, 'monto', g.pag_monto__, 'fecha', g.pag_fecha__))
            from public.pago g join public.orden_cobro o on o.orc_codigo__ = g.orc_codigo__ where o.ped_codigo__ = p.ped_codigo__), '[]'::jsonb),
         'seguimiento', coalesce((select jsonb_agg(jsonb_build_object('fecha', h.his_fecha__, 'estado', e.est_descripcion__) order by h.his_codigo__)
            from public.entrega t join public.historial_entrega h on h.ent_codigo__ = t.ent_codigo__
            join public.estado_entrega e on e.est_codigo__ = h.est_codigo__ where t.ped_codigo__ = p.ped_codigo__), '[]'::jsonb)
      ) order by p.ped_fecha__ desc, p.ped_codigo__ desc) from public.pedido p where p.usr_codigo__ = v_usuario.usr_codigo__), '[]'::jsonb)
   );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.tienda_operacion(p_accion text, p_datos jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
   v_usuario public.usuario;
   v_carrito text;
   v_codigo text;
   v_direccion text;
   v_pedido text;
   v_cobro text;
   v_cantidad integer;
   v_variante public.presentacion;
   v_linea record;
   v_subtotal numeric(12,2) := 0;
   v_envio numeric(10,2);
   v_total numeric(12,2);
   v_items jsonb := '[]'::jsonb;
   v_resumen jsonb;
   v_entrega public.direccion;
   v_tarjeta jsonb;
begin
   select * into v_usuario from public.usuario
   where usr_auth_id = auth.uid() and usr_estado__ = 'A' for update;
   if not found then raise exception 'Inicia sesión con una cuenta activa'; end if;

   if p_accion = 'perfil' then
      if length(trim(coalesce(p_datos->>'nombre', ''))) not between 1 and 100
         or length(coalesce(p_datos->>'apellido', '')) > 100 then
         raise exception 'Revisa el nombre y apellido';
      end if;
      if coalesce(p_datos->>'telefono', '') <> '' and (p_datos->>'telefono') !~ '^[0-9]{10}$' then
         raise exception 'El teléfono debe contener 10 dígitos';
      end if;
      update public.usuario set usr_nombre__ = trim(p_datos->>'nombre'),
         usr_apellido = p_datos->>'apellido', usr_telefono__ = nullif(p_datos->>'telefono', '')
      where usr_codigo__ = v_usuario.usr_codigo__;

   elsif p_accion = 'favorito' then
      if (p_datos->>'guardar')::boolean then
         if not exists (select 1 from public.producto where prd_codigo__ = p_datos->>'producto' and prd_estado__ = 'A') then
            raise exception 'Producto no disponible';
         end if;
         insert into public.favorito values(v_usuario.usr_codigo__, p_datos->>'producto', current_date)
         on conflict do nothing;
      else
         delete from public.favorito where usr_codigo__ = v_usuario.usr_codigo__ and prd_codigo__ = p_datos->>'producto';
      end if;

   elsif p_accion = 'direccion' then
      v_codigo := tienda_privado.guardar_direccion(v_usuario.usr_codigo__,p_datos);
      return jsonb_build_object('ok',true,'codigo',v_codigo);
   elsif p_accion = 'direccion_predeterminada' then
      perform tienda_privado.predeterminar_direccion(v_usuario.usr_codigo__,p_datos->>'codigo');
   elsif p_accion = 'eliminar_direccion' then
      perform tienda_privado.eliminar_direccion(v_usuario.usr_codigo__,p_datos->>'codigo');
   elsif p_accion in ('eliminar_tarjeta','tarjeta_predeterminada') then
      perform tienda_privado.gestionar_tarjeta(v_usuario.usr_codigo__,p_accion,p_datos->>'codigo');

   elsif p_accion = 'opinion' then
      if coalesce(p_datos->>'calificacion', '') !~ '^[1-5]$'
         or length(trim(coalesce(p_datos->>'comentario', ''))) not between 1 and 500 then
         raise exception 'La opinión requiere una valoración de 1 a 5 y hasta 500 caracteres';
      end if;
      if not exists(select 1 from public.producto where prd_codigo__ = p_datos->>'producto' and prd_estado__ = 'A') then
         raise exception 'Producto no disponible';
      end if;
      insert into public.resena values(nextval('public.tienda_codigo_seq'), v_usuario.usr_codigo__,
         p_datos->>'producto', (p_datos->>'calificacion')::integer, trim(p_datos->>'comentario'), current_date);

   elsif p_accion in ('carrito', 'pedido') then
      select car_codigo__ into v_carrito from public.carrito
      where usr_codigo__ = v_usuario.usr_codigo__ and car_estado__ = 'ACTIVO'
      order by car_codigo__ limit 1 for update;

      if p_accion = 'carrito' then
         if coalesce(p_datos->>'cantidad', '') !~ '^[0-9]{1,2}$' then raise exception 'Cantidad inválida'; end if;
         v_cantidad := (p_datos->>'cantidad')::integer;
         if v_carrito is null then
            v_carrito := 'C' || lpad(nextval('public.tienda_codigo_seq')::text, 9, '0');
            insert into public.carrito values(v_carrito, v_usuario.usr_codigo__, current_date, current_date, 'ACTIVO');
         end if;
         if v_cantidad = 0 then
            delete from public.detalle_carrito where car_codigo__ = v_carrito and pre_codigo__ = p_datos->>'presentacion';
         else
            select * into v_variante from public.presentacion where pre_codigo__ = p_datos->>'presentacion' for update;
            if not found or v_variante.pre_estado__ <> 'A' or v_variante.pre_precio__ is null
               or coalesce(v_variante.pre_stock__, 0) < v_cantidad
               or not exists(select 1 from public.producto p join public.categoria c on c.cat_codigo__ = p.cat_codigo__
                  where p.prd_codigo__ = v_variante.prd_codigo__ and p.prd_estado__ = 'A' and c.cat_estado__ = 'A') then
               raise exception 'Esta presentación no tiene existencias confirmadas suficientes';
            end if;
            insert into public.detalle_carrito values(v_variante.pre_codigo__, v_carrito, v_cantidad, current_date)
            on conflict(pre_codigo__, car_codigo__) do update set dca_cantidad__ = excluded.dca_cantidad__;
         end if;
         update public.carrito set car_fecha_actualizacion__ = current_date where car_codigo__ = v_carrito;
      else
         if nullif(p_datos->>'solicitud', '') is null then raise exception 'Falta el identificador del pedido'; end if;
         select ped_codigo__ into v_pedido from public.pedido
         where ped_solicitud = (p_datos->>'solicitud')::uuid and usr_codigo__ = v_usuario.usr_codigo__;
         if found then return jsonb_build_object('pedido', v_pedido); end if;
         if v_carrito is null or not exists(select 1 from public.detalle_carrito where car_codigo__ = v_carrito) then
            raise exception 'El carrito está vacío';
         end if;
         if nullif(p_datos->>'direccion_codigo','') is not null then
            select * into v_entrega from public.direccion where dir_codigo__=p_datos->>'direccion_codigo' and usr_codigo__=v_usuario.usr_codigo__;
            if not found then raise exception 'Dirección no encontrada'; end if;
            v_direccion := v_entrega.dir_codigo__;
            p_datos := p_datos || jsonb_build_object('provincia',v_entrega.dir_provincia__,'ciudad',v_entrega.dir_ciudad__,
              'direccion',v_entrega.dir_calle_principal__,'referencia',v_entrega.dir_referencia__);
         end if;
         if coalesce(p_datos->>'telefono', '') !~ '^[0-9]{10}$'
            or length(trim(coalesce(p_datos->>'nombre', ''))) not between 1 and 100
            or length(trim(coalesce(p_datos->>'direccion', ''))) not between 1 and 120
            or length(trim(coalesce(p_datos->>'provincia', ''))) not between 1 and 35
            or length(trim(coalesce(p_datos->>'ciudad', ''))) not between 1 and 35
            or length(coalesce(p_datos->>'referencia', '')) > 60 then raise exception 'Revisa los datos de entrega'; end if;
         if coalesce(p_datos->>'metodo', '') <> 'TARJDEMO' or not exists(select 1 from public.metodo_pago where met_codigo__ = p_datos->>'metodo' and met_estado__ = 'A') then
            raise exception 'Método de pago no disponible';
         end if;
         if p_datos->>'metodo' = 'PAYPAL' then
            raise exception 'PayPal no está disponible';
         end if;
         if p_datos->>'metodo' = 'TARJDEMO' then
            if coalesce(p_datos->>'simulacion', '') not in ('APROBADO', 'RECHAZADO') then
               raise exception 'Falta el resultado de la validación de tarjeta';
            end if;
            if p_datos->>'simulacion' = 'RECHAZADO' then
               raise exception 'Pago rechazado. No se creó ningún pedido ni se descontó stock. Revisa los datos o usa otra tarjeta.';
            end if;
         end if;
         v_tarjeta := tienda_privado.tarjeta_del_pedido(v_usuario.usr_codigo__,p_datos);
         for v_linea in
            select d.*, p.pre_precio__, p.pre_stock__, p.pre_estado__, p.pre_cantidad__, p.pre_molienda__,
               p.unm_codigo__, r.prd_codigo__, r.prd_nombre__, r.prd_imagen_url__, r.prd_estado__, c.cat_estado__
            from public.detalle_carrito d join public.presentacion p on p.pre_codigo__ = d.pre_codigo__
            join public.producto r on r.prd_codigo__ = p.prd_codigo__ join public.categoria c on c.cat_codigo__ = r.cat_codigo__
            where d.car_codigo__ = v_carrito order by p.pre_codigo__ for update of p
         loop
            if v_linea.pre_estado__ <> 'A' or v_linea.prd_estado__ <> 'A' or v_linea.cat_estado__ <> 'A'
               or v_linea.pre_precio__ is null or v_linea.pre_precio__ < 0 or v_linea.dca_cantidad__ < 1
               or coalesce(v_linea.pre_stock__, 0) < v_linea.dca_cantidad__ then
               raise exception 'Un producto ya no tiene existencias suficientes. Actualiza tu carrito';
            end if;
            v_subtotal := v_subtotal + v_linea.pre_precio__ * v_linea.dca_cantidad__;
            v_items := v_items || jsonb_build_array(jsonb_build_object('producto', v_linea.prd_codigo__,
               'presentacion', v_linea.pre_codigo__, 'nombre', v_linea.prd_nombre__, 'imagen', v_linea.prd_imagen_url__,
               'cantidad', v_linea.dca_cantidad__, 'precio', v_linea.pre_precio__, 'contenido', v_linea.pre_cantidad__,
               'unidad', v_linea.unm_codigo__, 'molienda', v_linea.pre_molienda__));
         end loop;
         v_envio := case when v_subtotal >= 35 then 0 else 3.5 end;
         v_total := v_subtotal + v_envio;
         v_pedido := 'CM-' || lpad(nextval('public.tienda_codigo_seq')::text, 9, '0');

         v_cobro := 'O' || lpad(nextval('public.tienda_codigo_seq')::text, 9, '0');
         if v_direccion is null then
            v_direccion := tienda_privado.guardar_direccion(v_usuario.usr_codigo__,
              (p_datos - 'codigo') || jsonb_build_object('predeterminada',coalesce((p_datos->>'direccion_predeterminada')::boolean,false)));
         elsif coalesce((p_datos->>'direccion_predeterminada')::boolean,false) then
            perform tienda_privado.predeterminar_direccion(v_usuario.usr_codigo__,v_direccion);
         end if;
         v_resumen := jsonb_build_object('nombre', p_datos->>'nombre', 'telefono', p_datos->>'telefono',
            'direccion', p_datos->>'direccion', 'provincia', p_datos->>'provincia', 'ciudad', p_datos->>'ciudad',
            'referencia', p_datos->>'referencia', 'tarjeta', v_tarjeta, 'metodo', p_datos->>'metodo', 'items', v_items,
            'envio', v_envio, 'subtotal', v_subtotal, 'pago_simulado', p_datos->>'metodo' = 'TARJDEMO');
         insert into public.pedido(ped_codigo__, usr_codigo__, car_codigo__, dir_codigo__, ped_fecha__,
            ped_estado__, ped_subtotal__, ped_costo_envio__, ped_total__, ped_resumen, ped_solicitud)
         values(v_pedido, v_usuario.usr_codigo__, v_carrito, v_direccion, current_date, 'Recibido',
            v_subtotal, v_envio, v_total, v_resumen, (p_datos->>'solicitud')::uuid);
         insert into public.detalle_pedido(pre_codigo__, ped_codigo__, dpe_descripcion__, dpe_cantidad__, dpe_precio_unitario__)
         select x->>'presentacion', v_pedido, left(x->>'nombre', 160), (x->>'cantidad')::integer, (x->>'precio')::numeric
         from jsonb_array_elements(v_items) x;
         update public.presentacion p set pre_stock__ = p.pre_stock__ - (x->>'cantidad')::integer
         from jsonb_array_elements(v_items) x where p.pre_codigo__ = x->>'presentacion';
         insert into public.orden_cobro values(v_cobro, v_pedido, current_date, current_date + 7, v_total, case when p_datos->>'metodo' = 'TARJDEMO' then 'SIMULADO' else 'PENDIENTE' end);
         insert into public.pago(pag_codigo__, orc_codigo__, met_codigo__, pag_fecha__, pag_monto__, pag_estado__, pag_referencia__, pag_fecha_confirmacion__)
         values('G' || lpad(nextval('public.tienda_codigo_seq')::text, 9, '0'), v_cobro, p_datos->>'metodo', current_date, v_total,
            case when p_datos->>'metodo' = 'TARJDEMO' then 'SIMULADO' else 'PENDIENTE' end,
            case when p_datos->>'metodo' = 'TARJDEMO' then 'SIMULACION SIN CARGO REAL ' || v_pedido end,
            case when p_datos->>'metodo' = 'TARJDEMO' then current_date end);
         update public.carrito set car_estado__ = 'CONVERTIDO', car_fecha_actualizacion__ = current_date where car_codigo__ = v_carrito;
         return jsonb_build_object('pedido', v_pedido);
      end if;
   else
      raise exception 'Operación no permitida';
   end if;
   return jsonb_build_object('ok', true);
end;
$function$
;

revoke all on function public.tienda_cuenta() from public,anon;
revoke all on function public.tienda_operacion(text,jsonb) from public,anon;
grant execute on function public.tienda_cuenta(), public.tienda_operacion(text,jsonb) to authenticated;
