-- PASO 8 · Limpieza semanal de imágenes: comprobantes de pago y cédulas ya revisadas
-- con más de 7 días. La ejecuta la web cada lunes (Vercel Cron). Se puede ejecutar varias veces.
-- (Si usas 1-esquema-completo.sql en una base nueva ya viene incluido.)
-- =============================================================================
-- Limpieza semanal de imágenes (comprobantes de pago y fotos de cédula)
-- La ejecuta el servidor (service_role) desde /api/cron/limpiar-imagenes:
--   1) image_cleanup_candidates(días) → lista de archivos a borrar
--   2) el servidor los borra con la API de Storage (Supabase no deja borrarlos por SQL)
--   3) image_cleanup_finish() → quita de pedidos y perfiles las rutas que ya no existen
-- Se conservan las cédulas que esperan revisión (la actual de cada cuenta "pendiente").
-- =============================================================================

create or replace function public.image_cleanup_candidates(p_days int default 7)
returns table (bucket text, path text)
language sql stable security definer set search_path = public, storage
as $$
  select o.bucket_id::text, o.name::text
    from storage.objects o
   where o.created_at < now() - make_interval(days => greatest(p_days, 1))
     and (
       o.bucket_id = 'payment-proofs'
       or (o.bucket_id = 'kyc-documents'
           and not exists (
             select 1 from public.profiles p
              where p.kyc_status = 'pending' and p.kyc_document_path = o.name))
     )
   order by o.created_at
   limit 5000;
$$;

create or replace function public.image_cleanup_finish()
returns jsonb
language plpgsql security definer set search_path = public, storage
as $$
declare
  v_orders int;
  v_profiles int;
begin
  update public.orders r
     set payment_proof_url = null
   where r.payment_proof_url is not null
     and not exists (select 1 from storage.objects o where o.bucket_id = 'payment-proofs' and o.name = r.payment_proof_url);
  get diagnostics v_orders = row_count;

  update public.profiles p
     set kyc_document_path = null
   where p.kyc_document_path is not null
     and p.kyc_status <> 'pending'
     and not exists (select 1 from storage.objects o where o.bucket_id = 'kyc-documents' and o.name = p.kyc_document_path);
  get diagnostics v_profiles = row_count;

  return jsonb_build_object('orders', v_orders, 'profiles', v_profiles);
end;
$$;

revoke all on function public.image_cleanup_candidates(int) from public, anon, authenticated;
revoke all on function public.image_cleanup_finish() from public, anon, authenticated;
grant execute on function public.image_cleanup_candidates(int), public.image_cleanup_finish() to service_role;

-- Comprobación: debe salir true
select exists (select 1 from pg_proc where proname = 'image_cleanup_candidates')
   and exists (select 1 from pg_proc where proname = 'image_cleanup_finish') as limpieza_lista;
