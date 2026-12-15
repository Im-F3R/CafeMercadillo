-- Nombres del modelo de datos alineados con la documentación (documentacion/MODELO-BASE-DATOS.md):
-- 1. Se quita el sufijo "__" que PowerDesigner añadía a los atributos (usr_codigo__ -> usr_codigo).
-- 2. Cada atributo lleva el prefijo de su tabla:
--      tarjeta_guardada      -> tarjeta_bancaria (TRJ_)
--      soporte_incidencia    -> INC_     soporte_mensaje       -> MSJ_
--      soporte_notificacion  -> NTF_     soporte_auditoria_rol -> AUD_
--    y cada "id" pasa a ser "<prefijo>_codigo". usrl_fecha_asignacion pasa a uro_fecha_asignacion.
-- 3. Se vuelven a crear las funciones, porque PostgreSQL no actualiza el cuerpo de las funciones al
--    renombrar columnas (las políticas, índices, restricciones y claves foráneas sí se actualizan solas).
--
-- Las respuestas JSON de las funciones de soporte y de las tarjetas conservan sus claves, así que la
-- función de correo no cambia. La web debe publicarse a la vez que se aplica esta migración.
-- Es segura de ejecutar más de una vez: solo renombra lo que todavía tiene el nombre anterior.

-- 1 y 2. Renombrar tablas y columnas ---------------------------------------------------------------

create schema if not exists tienda_privado;

create or replace function pg_temp.renombrar_columna(p_tabla text, p_antes text, p_despues text)
returns void language plpgsql as $$
begin
   if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = p_tabla and column_name = p_antes)
      and not exists (select 1 from information_schema.columns
                      where table_schema = 'public' and table_name = p_tabla and column_name = p_despues) then
      execute format('alter table public.%I rename column %I to %I', p_tabla, p_antes, p_despues);
   end if;
end;
$$;

-- Sufijo "__" en las tablas del modelo.
do $$
declare
   v_columna record;
begin
   for v_columna in
      select table_name, column_name from information_schema.columns
      where table_schema = 'public' and column_name like '%\_\_' escape '\'
        and table_name in ('carrito', 'categoria', 'descuento', 'detalle_carrito', 'detalle_pedido', 'direccion',
           'entrega', 'estado_entrega', 'evidencia_entrega', 'favorito', 'historial_entrega', 'metodo_pago',
           'orden_cobro', 'pago', 'pedido', 'presentacion', 'producto', 'repartidor', 'resena', 'rol',
           'unidad_medida', 'usuario', 'usuario_rol', 'tarjeta_guardada', 'tarjeta_bancaria')
   loop
      perform pg_temp.renombrar_columna(v_columna.table_name, v_columna.column_name,
                                        left(v_columna.column_name, length(v_columna.column_name) - 2));
   end loop;
end $$;

select pg_temp.renombrar_columna('usuario_rol', 'usrl_fecha_asignacion', 'uro_fecha_asignacion');

-- Tarjeta bancaria.
do $$
begin
   if to_regclass('public.tarjeta_guardada') is not null and to_regclass('public.tarjeta_bancaria') is null then
      alter table public.tarjeta_guardada rename to tarjeta_bancaria;
   end if;
   if to_regclass('public.tarjeta_guardada_usuario') is not null then
      alter index public.tarjeta_guardada_usuario rename to tarjeta_bancaria_usuario;
   end if;
end $$;

select pg_temp.renombrar_columna('tarjeta_bancaria', v.antes, v.despues)
from (values ('codigo', 'trj_codigo'), ('marca', 'trj_marca'), ('ultimos', 'trj_ultimos'), ('mes', 'trj_mes'),
             ('anio', 'trj_anio'), ('tipo', 'trj_tipo'), ('predeterminada', 'trj_predeterminada'),
             ('creada', 'trj_creada')) v(antes, despues);

-- Las restricciones creadas con la tabla llevan su nombre anterior (tarjeta_guardada_pkey, ...).
do $$
declare
   v_restriccion record;
begin
   for v_restriccion in
      select con.conname from pg_constraint con
      where con.conrelid = to_regclass('public.tarjeta_bancaria') and con.conname like 'tarjeta\_guardada%' escape '\'
   loop
      execute format('alter table public.tarjeta_bancaria rename constraint %I to %I',
                     v_restriccion.conname, replace(v_restriccion.conname, 'tarjeta_guardada', 'tarjeta_bancaria'));
   end loop;
end $$;

do $$
begin
   if to_regclass('public.tarjeta_bancaria') is not null then
      comment on table public.tarjeta_bancaria is 'Referencias visuales del checkout sin pasarela bancaria. No son tokens de cobro y no permiten cargos reales.';
   end if;
end $$;

-- Soporte.
select pg_temp.renombrar_columna('soporte_incidencia', v.antes, v.despues)
from (values ('id', 'inc_codigo'), ('solicitud', 'inc_solicitud'), ('usuario_id', 'usr_auth_id'),
             ('token_hash', 'inc_token_hash'), ('nombre', 'inc_nombre'), ('correo', 'inc_correo'),
             ('asunto', 'inc_asunto'), ('categoria', 'inc_categoria'), ('estado', 'inc_estado'),
             ('creada', 'inc_creada'), ('actualizada', 'inc_actualizada'), ('ultimo_cliente', 'inc_ultimo_cliente'),
             ('ultimo_soporte', 'inc_ultimo_soporte'), ('leido_cliente', 'inc_leido_cliente'),
             ('leido_soporte', 'inc_leido_soporte')) v(antes, despues);

select pg_temp.renombrar_columna('soporte_mensaje', v.antes, v.despues)
from (values ('id', 'msj_codigo'), ('incidencia_id', 'inc_codigo'), ('solicitud', 'msj_solicitud'),
             ('autor_id', 'msj_autor_auth_id'), ('autor', 'msj_autor'), ('texto', 'msj_texto'),
             ('creado', 'msj_creado')) v(antes, despues);

select pg_temp.renombrar_columna('soporte_notificacion', v.antes, v.despues)
from (values ('id', 'ntf_codigo'), ('incidencia_id', 'inc_codigo'), ('audiencia', 'ntf_audiencia'),
             ('creada', 'ntf_creada'), ('estado', 'ntf_estado'), ('intentos', 'ntf_intentos'),
             ('proximo_intento', 'ntf_proximo_intento'), ('bloqueo', 'ntf_bloqueo'), ('enviados', 'ntf_enviados'),
             ('error', 'ntf_error')) v(antes, despues);

select pg_temp.renombrar_columna('soporte_auditoria_rol', v.antes, v.despues)
from (values ('id', 'aud_codigo'), ('administrador', 'aud_administrador_auth_id'), ('usuario', 'aud_usuario'),
             ('rol', 'aud_rol'), ('concedido', 'aud_concedido'), ('creada', 'aud_creada')) v(antes, despues);

-- 3. Funciones de la tienda ------------------------------------------------------------------------

-- public.crear_perfil_cliente (antes en 20261106200100_registro_apellido.sql)
CREATE OR REPLACE FUNCTION public.crear_perfil_cliente()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
   v_codigo varchar(10);
   v_rol numeric(3);
   v_nombre text;
   v_apellido text;
   v_telefono text;
begin
   if new.email is null or new.email = '' then
      raise exception 'El registro requiere un correo electrónico';
   end if;

   select rol_codigo
   into strict v_rol
   from public.rol
   where upper(trim(rol_nombre)) = 'CLIENTE'
     and rol_estado = 'A';

   v_nombre := nullif(
      trim(new.raw_user_meta_data ->> 'nombre'),
      ''
   );

   v_apellido := nullif(trim(new.raw_user_meta_data ->> 'apellido'), '');
   if length(v_apellido) > 100 then raise exception 'El apellido no puede superar 100 caracteres'; end if;
   v_telefono := nullif(
      trim(new.raw_user_meta_data ->> 'telefono'),
      ''
   );

   if v_telefono is not null
      and v_telefono !~ '^[0-9]{10}$' then
      raise exception 'El teléfono debe contener 10 dígitos';
   end if;

   if length(v_nombre) > 100 then
      raise exception 'El nombre no puede superar 100 caracteres';
   end if;

   loop
      v_codigo := 'U' || lpad(
         nextval('public.usuario_codigo_seq'::regclass)::text,
         9,
         '0'
      );

      insert into public.usuario (
         usr_codigo,
         usr_auth_id,
         usr_nombre,
         usr_apellido,
         usr_correo,
         usr_telefono,
         usr_fecha_registro,
         usr_estado
      )
      values (
         v_codigo,
         new.id,
         v_nombre,
         v_apellido,
         new.email,
         v_telefono,
         current_date,
         'A'
      )
      on conflict (usr_codigo) do nothing;

      exit when found;
   end loop;

   insert into public.usuario_rol (
      rol_codigo,
      usr_codigo,
      uro_fecha_asignacion
   )
   values (
      v_rol,
      v_codigo,
      current_date
   );

   return new;
end;
$function$;

-- public.tienda_opiniones (antes en 002-integracion-tienda.sql)
create or replace function public.tienda_opiniones(p_producto text)
returns table(calificacion numeric, comentario text, fecha date)
language sql stable security definer set search_path = '' as $$
   select r.res_calificacion, r.res_comentario::text, r.res_fecha
   from public.resena r join public.producto p on p.prd_codigo = r.prd_codigo
   where r.prd_codigo = p_producto and p.prd_estado = 'A'
   order by r.res_codigo desc limit 100;
$$;

-- public.tienda_cuenta (antes en 20261204103416_direcciones_y_tarjetas_guardadas.sql)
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
   where usr_auth_id = auth.uid() and usr_estado = 'A';
   if not found then raise exception 'Inicia sesión con una cuenta activa'; end if;
   return jsonb_build_object(
      'perfil', jsonb_build_object('codigo', v_usuario.usr_codigo,
         'nombre', v_usuario.usr_nombre, 'apellido', v_usuario.usr_apellido,
         'correo', (select email from auth.users where id = auth.uid()),
         'telefono', v_usuario.usr_telefono),
      'favoritos', coalesce((select jsonb_agg(prd_codigo) from public.favorito where usr_codigo = v_usuario.usr_codigo), '[]'::jsonb),
      'direcciones', coalesce((select jsonb_agg(to_jsonb(d)) from public.direccion d where usr_codigo = v_usuario.usr_codigo), '[]'::jsonb),
      'tarjetas', coalesce((select jsonb_agg(jsonb_build_object('codigo', t.trj_codigo, 'marca', t.trj_marca,
            'ultimos', t.trj_ultimos, 'mes', t.trj_mes, 'anio', t.trj_anio, 'tipo', t.trj_tipo,
            'predeterminada', t.trj_predeterminada, 'creada', t.trj_creada)
         order by t.trj_predeterminada desc, t.trj_creada, t.trj_codigo)
         from public.tarjeta_bancaria t where t.usr_codigo = v_usuario.usr_codigo), '[]'::jsonb),
      'carrito', coalesce((select jsonb_agg(to_jsonb(d)) from public.detalle_carrito d
         join public.carrito c on c.car_codigo = d.car_codigo
         where c.usr_codigo = v_usuario.usr_codigo and c.car_estado = 'ACTIVO'), '[]'::jsonb),
      'pedidos', coalesce((select jsonb_agg(jsonb_build_object(
         'codigo', p.ped_codigo, 'fecha', p.ped_fecha, 'estado', p.ped_estado,
         'total', p.ped_total, 'resumen', p.ped_resumen,
         'pagos', coalesce((select jsonb_agg(jsonb_build_object('estado', g.pag_estado, 'monto', g.pag_monto, 'fecha', g.pag_fecha))
            from public.pago g join public.orden_cobro o on o.orc_codigo = g.orc_codigo where o.ped_codigo = p.ped_codigo), '[]'::jsonb),
         'seguimiento', coalesce((select jsonb_agg(jsonb_build_object('fecha', h.his_fecha, 'estado', e.est_descripcion) order by h.his_codigo)
            from public.entrega t join public.historial_entrega h on h.ent_codigo = t.ent_codigo
            join public.estado_entrega e on e.est_codigo = h.est_codigo where t.ped_codigo = p.ped_codigo), '[]'::jsonb)
      ) order by p.ped_fecha desc, p.ped_codigo desc) from public.pedido p where p.usr_codigo = v_usuario.usr_codigo), '[]'::jsonb)
   );
end;
$function$
;

-- public.tienda_operacion (antes en 20261208120000_iva_separado.sql)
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
   v_iva numeric := 0;
   v_envio numeric(10,2);
   v_total numeric(12,2);
   v_items jsonb := '[]'::jsonb;
   v_resumen jsonb;
   v_entrega public.direccion;
   v_tarjeta jsonb;
begin
   select * into v_usuario from public.usuario
   where usr_auth_id = auth.uid() and usr_estado = 'A' for update;
   if not found then raise exception 'Inicia sesión con una cuenta activa'; end if;

   if p_accion = 'perfil' then
      if length(trim(coalesce(p_datos->>'nombre', ''))) not between 1 and 100
         or length(coalesce(p_datos->>'apellido', '')) > 100 then
         raise exception 'Revisa el nombre y apellido';
      end if;
      if coalesce(p_datos->>'telefono', '') <> '' and (p_datos->>'telefono') !~ '^[0-9]{10}$' then
         raise exception 'El teléfono debe contener 10 dígitos';
      end if;
      update public.usuario set usr_nombre = trim(p_datos->>'nombre'),
         usr_apellido = p_datos->>'apellido', usr_telefono = nullif(p_datos->>'telefono', '')
      where usr_codigo = v_usuario.usr_codigo;

   elsif p_accion = 'favorito' then
      if (p_datos->>'guardar')::boolean then
         if not exists (select 1 from public.producto where prd_codigo = p_datos->>'producto' and prd_estado = 'A') then
            raise exception 'Producto no disponible';
         end if;
         insert into public.favorito values(v_usuario.usr_codigo, p_datos->>'producto', current_date)
         on conflict do nothing;
      else
         delete from public.favorito where usr_codigo = v_usuario.usr_codigo and prd_codigo = p_datos->>'producto';
      end if;

   elsif p_accion = 'direccion' then
      v_codigo := tienda_privado.guardar_direccion(v_usuario.usr_codigo,p_datos);
      return jsonb_build_object('ok',true,'codigo',v_codigo);
   elsif p_accion = 'direccion_predeterminada' then
      perform tienda_privado.predeterminar_direccion(v_usuario.usr_codigo,p_datos->>'codigo');
   elsif p_accion = 'eliminar_direccion' then
      perform tienda_privado.eliminar_direccion(v_usuario.usr_codigo,p_datos->>'codigo');
   elsif p_accion in ('eliminar_tarjeta','tarjeta_predeterminada') then
      perform tienda_privado.gestionar_tarjeta(v_usuario.usr_codigo,p_accion,p_datos->>'codigo');

   elsif p_accion = 'opinion' then
      if coalesce(p_datos->>'calificacion', '') !~ '^[1-5]$'
         or length(trim(coalesce(p_datos->>'comentario', ''))) not between 1 and 500 then
         raise exception 'La opinión requiere una valoración de 1 a 5 y hasta 500 caracteres';
      end if;
      if not exists(select 1 from public.producto where prd_codigo = p_datos->>'producto' and prd_estado = 'A') then
         raise exception 'Producto no disponible';
      end if;
      insert into public.resena values(nextval('public.tienda_codigo_seq'), v_usuario.usr_codigo,
         p_datos->>'producto', (p_datos->>'calificacion')::integer, trim(p_datos->>'comentario'), current_date);

   elsif p_accion in ('carrito', 'pedido') then
      select car_codigo into v_carrito from public.carrito
      where usr_codigo = v_usuario.usr_codigo and car_estado = 'ACTIVO'
      order by car_codigo limit 1 for update;

      if p_accion = 'carrito' then
         if coalesce(p_datos->>'cantidad', '') !~ '^[0-9]{1,2}$' then raise exception 'Cantidad inválida'; end if;
         v_cantidad := (p_datos->>'cantidad')::integer;
         if v_carrito is null then
            v_carrito := 'C' || lpad(nextval('public.tienda_codigo_seq')::text, 9, '0');
            insert into public.carrito values(v_carrito, v_usuario.usr_codigo, current_date, current_date, 'ACTIVO');
         end if;
         if v_cantidad = 0 then
            delete from public.detalle_carrito where car_codigo = v_carrito and pre_codigo = p_datos->>'presentacion';
         else
            select * into v_variante from public.presentacion where pre_codigo = p_datos->>'presentacion' for update;
            if not found or v_variante.pre_estado <> 'A' or v_variante.pre_precio is null
               or coalesce(v_variante.pre_stock, 0) < v_cantidad
               or not exists(select 1 from public.producto p join public.categoria c on c.cat_codigo = p.cat_codigo
                  where p.prd_codigo = v_variante.prd_codigo and p.prd_estado = 'A' and c.cat_estado = 'A') then
               raise exception 'Esta presentación no tiene existencias confirmadas suficientes';
            end if;
            insert into public.detalle_carrito values(v_variante.pre_codigo, v_carrito, v_cantidad, current_date)
            on conflict(pre_codigo, car_codigo) do update set dca_cantidad = excluded.dca_cantidad;
         end if;
         update public.carrito set car_fecha_actualizacion = current_date where car_codigo = v_carrito;
      else
         if nullif(p_datos->>'solicitud', '') is null then raise exception 'Falta el identificador del pedido'; end if;
         select ped_codigo into v_pedido from public.pedido
         where ped_solicitud = (p_datos->>'solicitud')::uuid and usr_codigo = v_usuario.usr_codigo;
         if found then return jsonb_build_object('pedido', v_pedido); end if;
         if v_carrito is null or not exists(select 1 from public.detalle_carrito where car_codigo = v_carrito) then
            raise exception 'El carrito está vacío';
         end if;
         if nullif(p_datos->>'direccion_codigo','') is not null then
            select * into v_entrega from public.direccion where dir_codigo=p_datos->>'direccion_codigo' and usr_codigo=v_usuario.usr_codigo;
            if not found then raise exception 'Dirección no encontrada'; end if;
            v_direccion := v_entrega.dir_codigo;
            p_datos := p_datos || jsonb_build_object('provincia',v_entrega.dir_provincia,'ciudad',v_entrega.dir_ciudad,
              'direccion',v_entrega.dir_calle_principal,'referencia',v_entrega.dir_referencia);
         end if;
         if coalesce(p_datos->>'telefono', '') !~ '^[0-9]{10}$'
            or length(trim(coalesce(p_datos->>'nombre', ''))) not between 1 and 100
            or length(trim(coalesce(p_datos->>'direccion', ''))) not between 1 and 120
            or length(trim(coalesce(p_datos->>'provincia', ''))) not between 1 and 35
            or length(trim(coalesce(p_datos->>'ciudad', ''))) not between 1 and 35
            or length(coalesce(p_datos->>'referencia', '')) > 60 then raise exception 'Revisa los datos de entrega'; end if;
         if coalesce(p_datos->>'metodo', '') <> 'TARJDEMO' or not exists(select 1 from public.metodo_pago where met_codigo = p_datos->>'metodo' and met_estado = 'A') then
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
         v_tarjeta := tienda_privado.tarjeta_del_pedido(v_usuario.usr_codigo,p_datos);
         for v_linea in
            select d.*, p.pre_precio, p.pre_stock, p.pre_estado, p.pre_cantidad, p.pre_molienda,
               p.unm_codigo, r.prd_codigo, r.prd_nombre, r.prd_imagen_url, r.prd_estado, r.prd_iva_porcentaje, c.cat_estado
            from public.detalle_carrito d join public.presentacion p on p.pre_codigo = d.pre_codigo
            join public.producto r on r.prd_codigo = p.prd_codigo join public.categoria c on c.cat_codigo = r.cat_codigo
            where d.car_codigo = v_carrito order by p.pre_codigo for update of p
         loop
            if v_linea.pre_estado <> 'A' or v_linea.prd_estado <> 'A' or v_linea.cat_estado <> 'A'
               or v_linea.pre_precio is null or v_linea.pre_precio < 0 or v_linea.dca_cantidad < 1
               or coalesce(v_linea.pre_stock, 0) < v_linea.dca_cantidad then
               raise exception 'Un producto ya no tiene existencias suficientes. Actualiza tu carrito';
            end if;
            v_subtotal := v_subtotal + v_linea.pre_precio * v_linea.dca_cantidad;
            -- Los precios se guardan sin IVA: el impuesto de cada producto se suma aparte.
            v_iva := v_iva + v_linea.pre_precio * v_linea.dca_cantidad * coalesce(v_linea.prd_iva_porcentaje, 0) / 100;
            v_items := v_items || jsonb_build_array(jsonb_build_object('producto', v_linea.prd_codigo,
               'presentacion', v_linea.pre_codigo, 'nombre', v_linea.prd_nombre, 'imagen', v_linea.prd_imagen_url,
               'cantidad', v_linea.dca_cantidad, 'precio', v_linea.pre_precio, 'contenido', v_linea.pre_cantidad,
               'unidad', v_linea.unm_codigo, 'molienda', v_linea.pre_molienda,
               'iva_porcentaje', coalesce(v_linea.prd_iva_porcentaje, 0)));
         end loop;
         v_iva := round(v_iva, 2);
         -- El envío gratuito se calcula sobre el valor de los productos con IVA (igual que antes del cambio).
         v_envio := case when v_subtotal + v_iva >= 35 then 0 else 3.5 end;
         v_total := v_subtotal + v_iva + v_envio;
         v_pedido := 'CM-' || lpad(nextval('public.tienda_codigo_seq')::text, 9, '0');

         v_cobro := 'O' || lpad(nextval('public.tienda_codigo_seq')::text, 9, '0');
         if v_direccion is null then
            v_direccion := tienda_privado.guardar_direccion(v_usuario.usr_codigo,
              (p_datos - 'codigo') || jsonb_build_object('predeterminada',coalesce((p_datos->>'direccion_predeterminada')::boolean,false)));
         elsif coalesce((p_datos->>'direccion_predeterminada')::boolean,false) then
            perform tienda_privado.predeterminar_direccion(v_usuario.usr_codigo,v_direccion);
         end if;
         v_resumen := jsonb_build_object('nombre', p_datos->>'nombre', 'telefono', p_datos->>'telefono',
            'direccion', p_datos->>'direccion', 'provincia', p_datos->>'provincia', 'ciudad', p_datos->>'ciudad',
            'referencia', p_datos->>'referencia', 'tarjeta', v_tarjeta, 'metodo', p_datos->>'metodo', 'items', v_items,
            'envio', v_envio, 'subtotal', v_subtotal, 'iva', v_iva, 'pago_simulado', p_datos->>'metodo' = 'TARJDEMO');
         insert into public.pedido(ped_codigo, usr_codigo, car_codigo, dir_codigo, ped_fecha,
            ped_estado, ped_subtotal, ped_iva, ped_costo_envio, ped_total, ped_resumen, ped_solicitud)
         values(v_pedido, v_usuario.usr_codigo, v_carrito, v_direccion, current_date, 'Recibido',
            v_subtotal, v_iva, v_envio, v_total, v_resumen, (p_datos->>'solicitud')::uuid);
         insert into public.detalle_pedido(pre_codigo, ped_codigo, dpe_descripcion, dpe_cantidad, dpe_precio_unitario)
         select x->>'presentacion', v_pedido, left(x->>'nombre', 160), (x->>'cantidad')::integer, (x->>'precio')::numeric
         from jsonb_array_elements(v_items) x;
         update public.presentacion p set pre_stock = p.pre_stock - (x->>'cantidad')::integer
         from jsonb_array_elements(v_items) x where p.pre_codigo = x->>'presentacion';
         insert into public.orden_cobro values(v_cobro, v_pedido, current_date, current_date + 7, v_total, case when p_datos->>'metodo' = 'TARJDEMO' then 'SIMULADO' else 'PENDIENTE' end);
         insert into public.pago(pag_codigo, orc_codigo, met_codigo, pag_fecha, pag_monto, pag_estado, pag_referencia, pag_fecha_confirmacion)
         values('G' || lpad(nextval('public.tienda_codigo_seq')::text, 9, '0'), v_cobro, p_datos->>'metodo', current_date, v_total,
            case when p_datos->>'metodo' = 'TARJDEMO' then 'SIMULADO' else 'PENDIENTE' end,
            case when p_datos->>'metodo' = 'TARJDEMO' then 'SIMULACION SIN CARGO REAL ' || v_pedido end,
            case when p_datos->>'metodo' = 'TARJDEMO' then current_date end);
         update public.carrito set car_estado = 'CONVERTIDO', car_fecha_actualizacion = current_date where car_codigo = v_carrito;
         return jsonb_build_object('pedido', v_pedido);
      end if;
   else
      raise exception 'Operación no permitida';
   end if;
   return jsonb_build_object('ok', true);
end;
$function$
;

-- tienda_privado.predeterminar_direccion (antes en 20261204103416_direcciones_y_tarjetas_guardadas.sql)
create or replace function tienda_privado.predeterminar_direccion(p_usuario text, p_codigo text)
returns void language plpgsql set search_path = '' as $$
begin
  if not exists(select 1 from public.direccion where dir_codigo=p_codigo and usr_codigo=p_usuario) then
    raise exception 'Dirección no encontrada';
  end if;
  update public.direccion set dir_predeterminada=false where usr_codigo=p_usuario and dir_predeterminada;
  update public.direccion set dir_predeterminada=true where dir_codigo=p_codigo and usr_codigo=p_usuario;
end;
$$;

-- tienda_privado.asegurar_direccion_predeterminada (antes en 20261204103416_direcciones_y_tarjetas_guardadas.sql)
create or replace function tienda_privado.asegurar_direccion_predeterminada(p_usuario text)
returns void language plpgsql set search_path = '' as $$
begin
  if not exists(select 1 from public.direccion where usr_codigo=p_usuario and dir_predeterminada) then
    update public.direccion set dir_predeterminada=true where dir_codigo=(
      select dir_codigo from public.direccion where usr_codigo=p_usuario order by dir_codigo limit 1);
  end if;
end;
$$;

-- tienda_privado.guardar_direccion (antes en 20261204103416_direcciones_y_tarjetas_guardadas.sql)
create or replace function tienda_privado.guardar_direccion(p_usuario text, p_datos jsonb)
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
    insert into public.direccion(dir_codigo,usr_codigo,dir_provincia,dir_ciudad,dir_calle_principal,dir_referencia)
      values(v_codigo,p_usuario,trim(p_datos->>'provincia'),trim(p_datos->>'ciudad'),trim(p_datos->>'direccion'),p_datos->>'referencia');
  else
    update public.direccion set dir_provincia=trim(p_datos->>'provincia'),dir_ciudad=trim(p_datos->>'ciudad'),
      dir_calle_principal=trim(p_datos->>'direccion'),dir_referencia=p_datos->>'referencia'
      where dir_codigo=v_codigo and usr_codigo=p_usuario;
    if not found then raise exception 'Dirección no encontrada'; end if;
  end if;
  if coalesce((p_datos->>'predeterminada')::boolean,false) then
    perform tienda_privado.predeterminar_direccion(p_usuario,v_codigo);
  end if;
  perform tienda_privado.asegurar_direccion_predeterminada(p_usuario);
  return v_codigo;
end;
$$;

-- tienda_privado.eliminar_direccion (antes en 20261204103416_direcciones_y_tarjetas_guardadas.sql)
create or replace function tienda_privado.eliminar_direccion(p_usuario text, p_codigo text)
returns void language plpgsql set search_path = '' as $$
begin
  if not exists(select 1 from public.direccion where dir_codigo=p_codigo and usr_codigo=p_usuario) then
    raise exception 'Dirección no encontrada';
  end if;
  if exists(select 1 from public.pedido where dir_codigo=p_codigo) then
    raise exception 'Esta dirección está vinculada a un pedido y debe conservarse';
  end if;
  delete from public.direccion where dir_codigo=p_codigo and usr_codigo=p_usuario;
  perform tienda_privado.asegurar_direccion_predeterminada(p_usuario);
end;
$$;

-- tienda_privado.gestionar_tarjeta (antes en 20261204103416_direcciones_y_tarjetas_guardadas.sql)
create or replace function tienda_privado.gestionar_tarjeta(p_usuario text, p_accion text, p_codigo text)
returns void language plpgsql set search_path = '' as $$
begin
  if not exists(select 1 from public.tarjeta_bancaria where trj_codigo=p_codigo and usr_codigo=p_usuario) then
    raise exception 'Tarjeta no encontrada';
  end if;
  if p_accion='eliminar_tarjeta' then
    delete from public.tarjeta_bancaria where trj_codigo=p_codigo and usr_codigo=p_usuario;
  elsif p_accion='tarjeta_predeterminada' then
    update public.tarjeta_bancaria set trj_predeterminada=false where usr_codigo=p_usuario and trj_predeterminada;
    update public.tarjeta_bancaria set trj_predeterminada=true where trj_codigo=p_codigo and usr_codigo=p_usuario;
  else
    raise exception 'Operación no permitida';
  end if;
  if not exists(select 1 from public.tarjeta_bancaria where usr_codigo=p_usuario and trj_predeterminada) then
    update public.tarjeta_bancaria set trj_predeterminada=true where trj_codigo=(
      select trj_codigo from public.tarjeta_bancaria where usr_codigo=p_usuario order by trj_creada,trj_codigo limit 1);
  end if;
end;
$$;

-- tienda_privado.tarjeta_del_pedido (antes en 20261204103416_direcciones_y_tarjetas_guardadas.sql)
create or replace function tienda_privado.tarjeta_del_pedido(p_usuario text, p_datos jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_tarjeta public.tarjeta_bancaria;
  v_datos jsonb := p_datos->'tarjeta';
  v_mes integer;
  v_anio integer;
begin
  if nullif(p_datos->>'tarjeta_codigo','') is not null then
    select * into v_tarjeta from public.tarjeta_bancaria where trj_codigo=p_datos->>'tarjeta_codigo' and usr_codigo=p_usuario;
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
    select * into v_tarjeta from public.tarjeta_bancaria where usr_codigo=p_usuario
      and trj_marca=v_datos->>'marca' and trj_ultimos=v_datos->>'ultimos' and trj_mes=v_mes and trj_anio=v_anio
      and trj_tipo=v_datos->>'tipo'
      order by trj_creada,trj_codigo limit 1;
    if not found then
      insert into public.tarjeta_bancaria(usr_codigo,trj_marca,trj_ultimos,trj_mes,trj_anio,trj_tipo,trj_predeterminada)
        values(p_usuario,v_datos->>'marca',v_datos->>'ultimos',v_mes,v_anio,v_datos->>'tipo',
          not exists(select 1 from public.tarjeta_bancaria where usr_codigo=p_usuario))
        returning * into v_tarjeta;
    end if;
  else
    return null;
  end if;
  if make_date(v_tarjeta.trj_anio,v_tarjeta.trj_mes,1) < date_trunc('month',current_date)::date then
    raise exception 'La tarjeta está vencida. Usa una nueva tarjeta';
  end if;
  return jsonb_build_object('marca',v_tarjeta.trj_marca,'ultimos',v_tarjeta.trj_ultimos,'tipo',v_tarjeta.trj_tipo);
end;
$$;

-- 4. Funciones de soporte (antes en 20261202120000_soporte_incidencias.sql y 20261202192209_cerrar_api_soporte_sustituida.sql)
-- Las claves de las respuestas JSON no cambian: la web y la función de correo siguen recibiendo lo mismo.

create or replace function public.soporte_tiene_rol(p_roles text[])
returns boolean language sql stable security definer set search_path = '' as $$
   select exists (
      select 1
      from public.usuario u
      join public.usuario_rol ur on ur.usr_codigo = u.usr_codigo
      join public.rol r on r.rol_codigo = ur.rol_codigo
      where u.usr_auth_id = auth.uid() and u.usr_estado = 'A'
        and r.rol_estado = 'A' and upper(r.rol_nombre) = any (p_roles)
   );
$$;

create or replace function public.soporte_encolar(p_incidencia bigint, p_audiencia text)
returns void language sql security definer set search_path = '' as $$
   insert into public.soporte_notificacion (inc_codigo, ntf_audiencia) values (p_incidencia, p_audiencia);
$$;

create or replace function public.soporte_mensajes(p_incidencia bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
   select coalesce(jsonb_agg(jsonb_build_object(
      'autor', m.msj_autor, 'texto', m.msj_texto, 'creado', m.msj_creado
   ) order by m.msj_creado, m.msj_codigo), '[]'::jsonb)
   from public.soporte_mensaje m
   where m.inc_codigo = p_incidencia;
$$;

create or replace function public.soporte_resumen_incidencia(i public.soporte_incidencia, p_sin_leer boolean)
returns jsonb language sql stable set search_path = '' as $$
   select jsonb_build_object(
      'numero', public.soporte_numero(i.inc_codigo), 'asunto', i.inc_asunto, 'categoria', i.inc_categoria,
      'estado', i.inc_estado, 'nombre', i.inc_nombre, 'correo', i.inc_correo, 'creada', i.inc_creada,
      'actualizada', i.inc_actualizada, 'sin_leer', p_sin_leer
   );
$$;

create or replace function public.soporte_resumen()
returns jsonb language sql stable security definer set search_path = '' as $$
   select jsonb_build_object(
      'roles', coalesce((
         select jsonb_agg(upper(r.rol_nombre) order by r.rol_codigo)
         from public.usuario u
         join public.usuario_rol ur on ur.usr_codigo = u.usr_codigo
         join public.rol r on r.rol_codigo = ur.rol_codigo
         where u.usr_auth_id = auth.uid() and u.usr_estado = 'A' and r.rol_estado = 'A'
      ), '[]'::jsonb),
      'sin_leer_cliente', (
         select count(*) from public.soporte_incidencia i
         where i.usr_auth_id = auth.uid() and i.inc_ultimo_soporte > coalesce(i.inc_leido_cliente, '-infinity')
      ),
      'sin_leer_soporte', case when public.soporte_tiene_rol(array['SOPORTE', 'ADMIN']) then (
         select count(*) from public.soporte_incidencia i
         where i.inc_estado <> 'Resuelta' and i.inc_ultimo_cliente > coalesce(i.inc_leido_soporte, '-infinity')
      ) else 0 end
   );
$$;

create or replace function public.soporte_crear_incidencia(p_datos jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
   v_usuario public.usuario;
   v_solicitud uuid := public.soporte_solicitud(p_datos);
   v_asunto text := btrim(coalesce(p_datos->>'asunto', ''));
   v_categoria text := coalesce(p_datos->>'categoria', '');
   v_texto text;
   v_id bigint;
begin
   select * into v_usuario from public.usuario where usr_auth_id = auth.uid() and usr_estado = 'A';
   if not found then raise exception 'Inicia sesión con una cuenta activa para escribir a soporte'; end if;

   select inc_codigo into v_id from public.soporte_incidencia where inc_solicitud = v_solicitud and usr_auth_id = auth.uid();
   if found then return jsonb_build_object('numero', public.soporte_numero(v_id)); end if;

   if char_length(v_asunto) not between 3 and 150 then raise exception 'El asunto debe tener entre 3 y 150 caracteres'; end if;
   if v_categoria not in ('Compras', 'Envíos', 'Pagos', 'Cuenta', 'Otro') then raise exception 'Selecciona una categoría válida'; end if;
   v_texto := public.soporte_texto(p_datos->>'descripcion', 10, 'La descripción');
   if (select count(*) from public.soporte_incidencia
       where usr_auth_id = auth.uid() and inc_creada > now() - interval '1 day') >= 10 then
      raise exception 'Has enviado demasiadas consultas hoy. Espera la respuesta de soporte a las anteriores';
   end if;

   insert into public.soporte_incidencia (inc_solicitud, usr_auth_id, inc_token_hash, inc_nombre, inc_correo, inc_asunto, inc_categoria)
   values (
      v_solicitud, auth.uid(),
      sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8')),
      left(coalesce(nullif(btrim(concat_ws(' ', v_usuario.usr_nombre, v_usuario.usr_apellido)), ''), v_usuario.usr_correo), 150),
      v_usuario.usr_correo, v_asunto, v_categoria
   ) returning inc_codigo into v_id;
   insert into public.soporte_mensaje (inc_codigo, msj_solicitud, msj_autor_auth_id, msj_autor, msj_texto)
   values (v_id, v_solicitud, auth.uid(), 'Cliente', v_texto);
   perform public.soporte_encolar(v_id, 'soporte');
   return jsonb_build_object('numero', public.soporte_numero(v_id));
end;
$$;

create or replace function public.soporte_mis_incidencias()
returns jsonb language sql stable security definer set search_path = '' as $$
   select coalesce(jsonb_agg(
      public.soporte_resumen_incidencia(i, i.inc_ultimo_soporte > coalesce(i.inc_leido_cliente, '-infinity'))
      order by i.inc_actualizada desc
   ), '[]'::jsonb)
   from public.soporte_incidencia i
   where i.usr_auth_id = auth.uid();
$$;

-- Un propietario NULL (visitante o cuenta eliminada) nunca equivale al usuario actual.
create or replace function public.soporte_incidencia(p_numero text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
   v_incidencia public.soporte_incidencia;
   v_propia boolean;
begin
   select * into v_incidencia from public.soporte_incidencia
      where inc_codigo = public.soporte_id_de_numero(p_numero) for update;
   v_propia := coalesce(v_incidencia.usr_auth_id = auth.uid(), false);
   if v_incidencia.inc_codigo is null or (not v_propia and not public.soporte_tiene_rol(array['SOPORTE', 'ADMIN'])) then
      raise exception 'No encontramos esa incidencia en tu cuenta';
   end if;
   if v_propia then
      update public.soporte_incidencia set inc_leido_cliente = now() where inc_codigo = v_incidencia.inc_codigo;
   else
      update public.soporte_incidencia set inc_leido_soporte = now() where inc_codigo = v_incidencia.inc_codigo;
   end if;
   return public.soporte_resumen_incidencia(v_incidencia, false)
      || jsonb_build_object('mensajes', public.soporte_mensajes(v_incidencia.inc_codigo),
                            'vista', case when v_propia then 'cliente' else 'soporte' end);
end;
$$;

create or replace function public.soporte_responder_cliente(p_datos jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
   v_solicitud uuid := public.soporte_solicitud(p_datos);
   v_incidencia public.soporte_incidencia;
   v_texto text;
begin
   select * into v_incidencia from public.soporte_incidencia
   where inc_codigo = public.soporte_id_de_numero(p_datos->>'numero') and usr_auth_id = auth.uid()
   for update;
   if not found then raise exception 'No encontramos esa incidencia en tu cuenta'; end if;
   if exists (select 1 from public.soporte_mensaje where msj_solicitud = v_solicitud) then
      return public.soporte_incidencia(p_datos->>'numero');
   end if;
   v_texto := public.soporte_texto(p_datos->>'texto', 1, 'El mensaje');

   insert into public.soporte_mensaje (inc_codigo, msj_solicitud, msj_autor_auth_id, msj_autor, msj_texto)
   values (v_incidencia.inc_codigo, v_solicitud, auth.uid(), 'Cliente', v_texto);
   if v_incidencia.inc_estado in ('Esperando al usuario', 'Resuelta') then
      insert into public.soporte_mensaje (inc_codigo, msj_solicitud, msj_autor_auth_id, msj_autor, msj_texto)
      values (v_incidencia.inc_codigo, gen_random_uuid(), auth.uid(), 'Sistema',
              'La incidencia se reabrió con un nuevo mensaje del cliente.');
   end if;
   update public.soporte_incidencia set
      inc_estado = case when inc_estado in ('Esperando al usuario', 'Resuelta') then 'Abierta' else inc_estado end,
      inc_ultimo_cliente = now(), inc_actualizada = now(), inc_leido_cliente = now()
   where inc_codigo = v_incidencia.inc_codigo;
   perform public.soporte_encolar(v_incidencia.inc_codigo, 'soporte');
   return public.soporte_incidencia(p_datos->>'numero');
end;
$$;

create or replace function public.soporte_bandeja(p_filtro text default '')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
   perform public.soporte_exigir_tecnico();
   return jsonb_build_object(
      'incidencias', coalesce((
         select jsonb_agg(public.soporte_resumen_incidencia(i, x.sin_leer) order by x.sin_leer desc, i.inc_actualizada desc)
         from public.soporte_incidencia i
         cross join lateral (select i.inc_ultimo_cliente > coalesce(i.inc_leido_soporte, '-infinity') as sin_leer) x
         where coalesce(p_filtro, '') = ''
            or (p_filtro = 'Sin leer' and x.sin_leer)
            or i.inc_estado = p_filtro
      ), '[]'::jsonb),
      'resumen', (
         select jsonb_build_object(
            'Abierta', count(*) filter (where inc_estado = 'Abierta'),
            'En atención', count(*) filter (where inc_estado = 'En atención'),
            'Esperando al usuario', count(*) filter (where inc_estado = 'Esperando al usuario'),
            'Resuelta', count(*) filter (where inc_estado = 'Resuelta'),
            'Sin leer', count(*) filter (where inc_ultimo_cliente > coalesce(inc_leido_soporte, '-infinity'))
         ) from public.soporte_incidencia
      )
   );
end;
$$;

create or replace function public.soporte_atender(p_datos jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
   v_solicitud uuid := public.soporte_solicitud(p_datos);
   v_incidencia public.soporte_incidencia;
   v_texto text := btrim(coalesce(p_datos->>'texto', ''));
   v_estado text := coalesce(nullif(p_datos->>'estado', ''), '');
begin
   perform public.soporte_exigir_tecnico();
   select * into v_incidencia from public.soporte_incidencia
   where inc_codigo = public.soporte_id_de_numero(p_datos->>'numero') for update;
   if not found then raise exception 'No encontramos esa incidencia'; end if;
   if exists (select 1 from public.soporte_mensaje where msj_solicitud = v_solicitud) then
      return public.soporte_incidencia(p_datos->>'numero');
   end if;
   if v_estado <> '' and v_estado not in ('Abierta', 'En atención', 'Esperando al usuario', 'Resuelta') then
      raise exception 'Selecciona un estado válido';
   end if;
   if v_texto = '' and (v_estado = '' or v_estado = v_incidencia.inc_estado) then
      raise exception 'Escribe una respuesta o cambia el estado de la incidencia';
   end if;

   if v_texto <> '' then
      v_texto := public.soporte_texto(v_texto, 1, 'La respuesta');
      insert into public.soporte_mensaje (inc_codigo, msj_solicitud, msj_autor_auth_id, msj_autor, msj_texto)
      values (v_incidencia.inc_codigo, v_solicitud, auth.uid(), 'Soporte', v_texto);
      perform public.soporte_encolar(v_incidencia.inc_codigo, 'cliente');
   end if;
   if v_estado <> '' and v_estado <> v_incidencia.inc_estado then
      insert into public.soporte_mensaje (inc_codigo, msj_solicitud, msj_autor_auth_id, msj_autor, msj_texto)
      values (v_incidencia.inc_codigo, case when v_texto = '' then v_solicitud else gen_random_uuid() end, auth.uid(), 'Sistema',
              format('Estado cambiado de «%s» a «%s».', v_incidencia.inc_estado, v_estado));
   end if;
   update public.soporte_incidencia set
      inc_estado = case when v_estado <> '' then v_estado else inc_estado end,
      inc_ultimo_soporte = case when v_texto <> '' then now() else inc_ultimo_soporte end,
      inc_actualizada = now(), inc_leido_soporte = now()
   where inc_codigo = v_incidencia.inc_codigo;
   return public.soporte_incidencia(p_datos->>'numero');
end;
$$;

create or replace function public.soporte_equipo()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
   if not public.soporte_tiene_rol(array['ADMIN']) then raise exception 'Esta sección es solo para administradores'; end if;
   return jsonb_build_object(
      'miembros', coalesce((
         select jsonb_agg(jsonb_build_object(
            'codigo', u.usr_codigo, 'nombre', btrim(concat_ws(' ', u.usr_nombre, u.usr_apellido)),
            'correo', u.usr_correo, 'roles', x.roles
         ) order by u.usr_correo)
         from public.usuario u
         cross join lateral (
            select jsonb_agg(upper(r.rol_nombre) order by r.rol_codigo) as roles
            from public.usuario_rol ur join public.rol r on r.rol_codigo = ur.rol_codigo
            where ur.usr_codigo = u.usr_codigo and upper(r.rol_nombre) in ('ADMIN', 'SOPORTE')
         ) x
         where x.roles is not null
      ), '[]'::jsonb),
      'auditoria', coalesce((
         select jsonb_agg(jsonb_build_object('usuario', a.aud_usuario, 'rol', a.aud_rol, 'concedido', a.aud_concedido,
                                             'creada', a.aud_creada)
                          order by a.aud_creada desc)
         from (select * from public.soporte_auditoria_rol order by aud_creada desc limit 20) a
      ), '[]'::jsonb)
   );
end;
$$;

create or replace function public.soporte_cambiar_rol(p_correo text, p_rol text, p_conceder boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
   v_usuario public.usuario;
   v_rol public.rol;
begin
   if not public.soporte_tiene_rol(array['ADMIN']) then raise exception 'Esta sección es solo para administradores'; end if;
   if upper(coalesce(p_rol, '')) not in ('ADMIN', 'SOPORTE') then raise exception 'Selecciona el rol de soporte o de administrador'; end if;
   select * into v_rol from public.rol where upper(rol_nombre) = upper(p_rol) and rol_estado = 'A';
   if not found then raise exception 'El rol % no está activo', upper(p_rol); end if;
   select * into v_usuario from public.usuario where lower(usr_correo) = lower(btrim(coalesce(p_correo, ''))) and usr_estado = 'A';
   if not found then raise exception 'No hay una cuenta activa con ese correo'; end if;
   if not p_conceder and upper(p_rol) = 'ADMIN' and v_usuario.usr_auth_id = auth.uid() then
      raise exception 'No puedes quitarte tu propio rol de administrador';
   end if;

   if p_conceder then
      insert into public.usuario_rol (rol_codigo, usr_codigo, uro_fecha_asignacion)
      values (v_rol.rol_codigo, v_usuario.usr_codigo, current_date)
      on conflict do nothing;
   else
      delete from public.usuario_rol where rol_codigo = v_rol.rol_codigo and usr_codigo = v_usuario.usr_codigo;
   end if;
   if found then
      insert into public.soporte_auditoria_rol (aud_administrador_auth_id, aud_usuario, aud_rol, aud_concedido)
      values (auth.uid(), v_usuario.usr_correo, upper(v_rol.rol_nombre), p_conceder);
   end if;
   return public.soporte_equipo();
end;
$$;

create or replace function public.soporte_destinatarios(p_notificacion public.soporte_notificacion, p_incidencia public.soporte_incidencia)
returns text[] language sql stable security definer set search_path = '' as $$
   select coalesce(array_agg(distinct d.correo), '{}')
   from (
      select lower(p_incidencia.inc_correo) as correo where p_notificacion.ntf_audiencia = 'cliente'
      union
      select lower(u.usr_correo)
      from public.usuario u
      join public.usuario_rol ur on ur.usr_codigo = u.usr_codigo
      join public.rol r on r.rol_codigo = ur.rol_codigo
      where p_notificacion.ntf_audiencia = 'soporte' and u.usr_estado = 'A'
        and r.rol_estado = 'A' and upper(r.rol_nombre) = 'SOPORTE'
   ) d
   where d.correo <> all (p_notificacion.ntf_enviados);
$$;

create or replace function public.soporte_reclamar_notificaciones(p_bloqueo uuid, p_limite integer default 10)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
   v_notificacion public.soporte_notificacion;
   v_incidencia public.soporte_incidencia;
   v_resultado jsonb := '[]'::jsonb;
   v_autor text;
begin
   for v_notificacion in
      update public.soporte_notificacion n set
         ntf_estado = 'procesando', ntf_bloqueo = p_bloqueo, ntf_intentos = n.ntf_intentos + 1,
         ntf_proximo_intento = now() + interval '10 minutes'
      where n.ntf_codigo in (
         select ntf_codigo from public.soporte_notificacion
         where ntf_intentos < 5 and ntf_proximo_intento <= now() and ntf_estado in ('pendiente', 'fallida', 'procesando')
         order by ntf_codigo limit greatest(1, least(coalesce(p_limite, 10), 50))
         for update skip locked
      )
      returning n.*
   loop
      select * into v_incidencia from public.soporte_incidencia where inc_codigo = v_notificacion.inc_codigo;
      v_autor := case v_notificacion.ntf_audiencia when 'cliente' then 'Soporte' else 'Cliente' end;
      v_resultado := v_resultado || jsonb_build_object(
         'id', v_notificacion.ntf_codigo,
         'audiencia', v_notificacion.ntf_audiencia,
         'numero', public.soporte_numero(v_incidencia.inc_codigo),
         'asunto', v_incidencia.inc_asunto,
         'categoria', v_incidencia.inc_categoria,
         'estado', v_incidencia.inc_estado,
         'nombre', v_incidencia.inc_nombre,
         'nueva', not exists (select 1 from public.soporte_notificacion
                              where inc_codigo = v_incidencia.inc_codigo and ntf_audiencia = 'soporte'
                                and ntf_codigo < v_notificacion.ntf_codigo),
         'mensaje', (select msj_texto from public.soporte_mensaje
                     where inc_codigo = v_incidencia.inc_codigo and msj_autor = v_autor
                     order by msj_creado desc, msj_codigo desc limit 1),
         'destinatarios', to_jsonb(public.soporte_destinatarios(v_notificacion, v_incidencia)),
         'ya_enviados', cardinality(v_notificacion.ntf_enviados)
      );
   end loop;
   return v_resultado;
end;
$$;

create or replace function public.soporte_resultado_notificacion(p_id bigint, p_bloqueo uuid, p_enviados text[], p_error text)
returns void language sql security definer set search_path = '' as $$
   update public.soporte_notificacion set
      ntf_enviados = array(select distinct e from unnest(ntf_enviados || coalesce(p_enviados, '{}')) e),
      ntf_estado = case when p_error is null then 'enviada' else 'fallida' end,
      ntf_error = left(p_error, 500),
      ntf_bloqueo = null,
      ntf_proximo_intento = case when p_error is null then ntf_proximo_intento else now() + make_interval(mins => 5 * ntf_intentos) end
   where ntf_codigo = p_id and ntf_bloqueo = p_bloqueo;
$$;

-- 5. Comprobación ----------------------------------------------------------------------------------
-- Si alguna función que la web o un disparador puede ejecutar sigue usando un nombre anterior, se
-- cancela la migración entera (no queda nada a medias). Las funciones antiguas ya cerradas solo se avisan.
do $$
declare
   v_funcion record;
   v_pendientes text := '';
begin
   for v_funcion in
      select p.oid::regprocedure as firma,
             p.prorettype = 'trigger'::regtype
             or has_function_privilege('anon', p.oid, 'execute')
             or has_function_privilege('authenticated', p.oid, 'execute')
             or (exists (select 1 from pg_roles where rolname = 'service_role')
                 and has_function_privilege('service_role', p.oid, 'execute')) as en_uso
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname in ('public', 'tienda_privado')
        and p.prosrc ~* '([a-z0-9]__\M|\mtarjeta_guardada\M|\musrl_|\mincidencia_id\M|\musuario_id\M|\mautor_id\M)'
   loop
      if v_funcion.en_uso then
         v_pendientes := v_pendientes || ' ' || v_funcion.firma::text;
      else
         raise notice 'La función cerrada % todavía usa nombres anteriores; no se puede ejecutar desde la web.', v_funcion.firma;
      end if;
   end loop;
   if v_pendientes <> '' then
      raise exception 'Estas funciones todavía usan nombres anteriores:%', v_pendientes;
   end if;
end $$;
