-- Permite distinguir en el inicio de sesión y en la recuperación entre
-- "el usuario no existe" y "la contraseña es incorrecta", como pidió la revisión.
-- Solo devuelve verdadero o falso; no expone ningún otro dato de la cuenta.
create or replace function public.tienda_correo_registrado(p_correo text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u where lower(u.email) = lower(trim(coalesce(p_correo, '')))
  );
$$;

revoke all on function public.tienda_correo_registrado(text) from public;
grant execute on function public.tienda_correo_registrado(text) to anon, authenticated;
