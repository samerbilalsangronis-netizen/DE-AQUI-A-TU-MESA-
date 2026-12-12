-- =============================================================================
-- El staff (cocina) solo puede cambiar la disponibilidad ("agotado") de un producto.
-- La política products_staff_update permite UPDATE de la fila completa; este trigger
-- rechaza cualquier otro cambio si quien actualiza no es el dueño ni el admin.
-- =============================================================================
create or replace function public.guard_product_staff_update()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is not null
     and not public.is_admin()
     and not public.is_business_owner(old.business_id) then
    if (to_jsonb(new) - 'is_available' - 'updated_at') is distinct from (to_jsonb(old) - 'is_available' - 'updated_at') then
      raise exception 'DAM_FORBIDDEN: La cocina solo puede marcar productos como agotados';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists products_staff_guard on public.products;
create trigger products_staff_guard before update on public.products
  for each row execute function public.guard_product_staff_update();
