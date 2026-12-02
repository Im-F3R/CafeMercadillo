-- La web integrada utiliza soporte_crear_incidencia/soporte_incidencia/etc.
-- Cerrar los RPC de la implementación paralela sin borrar tablas ni conversaciones.
do $$
declare firma text; funcion regprocedure;
begin
  foreach firma in array array[
    'public.soporte_contexto()',
    'public.soporte_crear(text,text,text,text,text,uuid,uuid)',
    'public.soporte_detalle(bigint,uuid,bigint)',
    'public.soporte_responder(bigint,text,uuid,uuid)',
    'public.soporte_listar(text,integer)',
    'public.soporte_cambiar_estado(bigint,text)',
    'public.soporte_buscar_usuarios(text)',
    'public.soporte_asignar_rol(text,text,boolean)',
    'public.soporte_reclamar_notificaciones()',
    'public.soporte_finalizar_notificacion(bigint,uuid,boolean,text)',
    'public.soporte_confirmar_destinatario(bigint,uuid,text)'
  ] loop
    funcion:=to_regprocedure(firma);
    if funcion is not null then
      execute format('revoke all on function %s from public,anon,authenticated,service_role',funcion);
    end if;
  end loop;
end $$;

-- Un propietario NULL (visitante o cuenta eliminada) nunca equivale al usuario actual.
create or replace function public.soporte_incidencia(p_numero text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  v_incidencia public.soporte_incidencia;
  v_propia boolean;
begin
  select * into v_incidencia from public.soporte_incidencia
    where id=public.soporte_id_de_numero(p_numero) for update;
  v_propia:=coalesce(v_incidencia.usuario_id=auth.uid(),false);
  if v_incidencia.id is null or (not v_propia and not public.soporte_tiene_rol(array['SOPORTE','ADMIN'])) then
    raise exception 'No encontramos esa incidencia en tu cuenta';
  end if;
  if v_propia then
    update public.soporte_incidencia set leido_cliente=now() where id=v_incidencia.id;
  else
    update public.soporte_incidencia set leido_soporte=now() where id=v_incidencia.id;
  end if;
  return public.soporte_resumen_incidencia(v_incidencia,false)
    ||jsonb_build_object('mensajes',public.soporte_mensajes(v_incidencia.id),'vista',case when v_propia then 'cliente' else 'soporte' end);
end $$;
revoke all on function public.soporte_incidencia(text) from public,anon;
grant execute on function public.soporte_incidencia(text) to authenticated;
