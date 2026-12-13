-- PASO 5 · Permisos de tablas para la API. Arregla "permission denied for table businesses".
-- Se puede ejecutar varias veces. (Si usas 1-esquema-completo.sql en una base nueva ya viene incluido.)
-- Permisos de tabla para la API (PostgREST).
-- Los proyectos nuevos de Supabase ya no dan SELECT/INSERT/… automáticos a anon y
-- authenticated sobre las tablas de "public". Sin esto: "permission denied for table".
-- Es seguro: las 14 tablas tienen RLS activado, y las políticas deciden qué fila ve
-- o cambia cada rol (sin política = nada). service_role la usan solo el servidor y la
-- Edge Function send-push.
grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- Tablas futuras creadas por migraciones (rol postgres)
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;

-- Comprobación: ninguna tabla de public sin RLS
do $$
declare v text;
begin
  select string_agg(c.relname, ', ') into v
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
    and c.relname not like 't\_%';
  if v is not null then
    raise exception 'Tablas sin RLS: %', v;
  end if;
end $$;

-- Debe salir true en las dos
select has_table_privilege('anon', 'public.businesses', 'select') as catalogo_publico,
       has_table_privilege('authenticated', 'public.orders', 'select') as pedidos_con_rls;
