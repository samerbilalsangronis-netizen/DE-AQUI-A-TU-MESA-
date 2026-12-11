-- =============================================================================
-- De Aquí a Tu Mesa — Storage
--   media           (público)  logos, portadas, fotos y PNG recortados.
--                              Ruta: businesses/<business_id>/...  |  platform/...
--   payment-proofs  (privado)  capturas de pago. Ruta: <business_id>/<uuid>.<ext>
--   delivery-photos (privado)  fotos de entrega. Ruta: <order_id>/<uuid>.<ext>
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/svg+xml']),
  ('payment-proofs', 'payment-proofs', false, 8388608, array['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'application/pdf']),
  ('delivery-photos', 'delivery-photos', false, 8388608, array['image/png', 'image/jpeg', 'image/webp', 'image/heic'])
on conflict (id) do nothing;

-- Helper: convierte el primer segmento de la ruta en uuid sin reventar si no lo es
create or replace function public.path_uuid(p_name text, p_index int)
returns uuid
language plpgsql immutable
as $$
begin
  return (storage.foldername(p_name))[p_index]::uuid;
exception when others then
  return null;
end;
$$;
grant execute on function public.path_uuid(text, int) to anon, authenticated;

-- media ------------------------------------------------------------------------
create policy "media_public_read" on storage.objects for select
  using (bucket_id = 'media');

create policy "media_business_write" on storage.objects for insert
  with check (
    bucket_id = 'media' and (
      public.is_admin()
      or ((storage.foldername(objects.name))[1] = 'businesses'
          and public.is_business_owner(public.path_uuid(objects.name, 2)))
    )
  );
create policy "media_business_update" on storage.objects for update
  using (
    bucket_id = 'media' and (
      public.is_admin()
      or ((storage.foldername(objects.name))[1] = 'businesses'
          and public.is_business_owner(public.path_uuid(objects.name, 2)))
    )
  );
create policy "media_business_delete" on storage.objects for delete
  using (
    bucket_id = 'media' and (
      public.is_admin()
      or ((storage.foldername(objects.name))[1] = 'businesses'
          and public.is_business_owner(public.path_uuid(objects.name, 2)))
    )
  );

-- payment-proofs -----------------------------------------------------------------
-- Cualquiera (incluido invitado) puede SUBIR un comprobante a la carpeta de un negocio
-- activo, pero nadie puede listarlos ni leerlos salvo ese negocio y el admin.
create policy "proofs_anyone_upload" on storage.objects for insert
  with check (
    bucket_id = 'payment-proofs'
    and exists (select 1 from public.businesses b where b.id = public.path_uuid(objects.name, 1) and b.is_active)
  );
create policy "proofs_business_read" on storage.objects for select
  using (
    bucket_id = 'payment-proofs'
    and (public.is_admin() or public.is_business_member(public.path_uuid(objects.name, 1)))
  );

-- delivery-photos ----------------------------------------------------------------
create policy "delivery_photos_driver_upload" on storage.objects for insert
  with check (
    bucket_id = 'delivery-photos'
    and exists (select 1 from public.orders o where o.id = public.path_uuid(objects.name, 1) and o.driver_id = auth.uid())
  );
create policy "delivery_photos_read" on storage.objects for select
  using (
    bucket_id = 'delivery-photos'
    and exists (
      select 1 from public.orders o
       where o.id = public.path_uuid(objects.name, 1)
         and (o.driver_id = auth.uid() or public.is_business_member(o.business_id) or public.is_admin())
    )
  );
