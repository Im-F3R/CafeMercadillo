-- Solo en Base 2. Conserva los códigos y descripciones que ya existan.
insert into public.estado_entrega(est_codigo,est_descripcion)
select codigo,descripcion from (values
 (1,'Preparando'),(2,'En camino'),(3,'Intento fallido'),(4,'Entregado')
) as estados(codigo,descripcion)
where not exists (select 1 from public.estado_entrega e where lower(e.est_descripcion)=lower(descripcion))
on conflict do nothing;
