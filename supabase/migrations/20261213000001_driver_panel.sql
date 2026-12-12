-- =============================================================================
-- Fase 4 — Panel del repartidor
--   release_order_as_driver: el repartidor devuelve un pedido que tomó pero aún no
--   recogió ("no puedo llevarlo"). Vuelve a quedar disponible para los demás.
-- =============================================================================

create or replace function public.release_order_as_driver(p_order_id uuid, p_reason text)
returns public.orders
language plpgsql security definer set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  if not public.is_driver() then
    raise exception 'DAM_FORBIDDEN: Solo los repartidores pueden devolver pedidos';
  end if;
  if nullif(trim(p_reason), '') is null then
    raise exception 'DAM_REASON_REQUIRED: Indica el motivo';
  end if;

  update public.orders
     set driver_id = null,
         driver_earning = null,
         driver_assigned_at = null,
         dispatch_attempts = dispatch_attempts + 1,
         last_dispatched_at = now()
   where id = p_order_id
     and driver_id = auth.uid()
     and status in ('accepted', 'preparing', 'ready_for_pickup')
  returning * into v_order;

  if not found then
    raise exception 'DAM_INVALID_TRANSITION: Solo puedes devolver un pedido tuyo que aún no hayas recogido';
  end if;

  insert into public.order_events (order_id, actor_id, from_status, to_status, note)
  values (v_order.id, auth.uid(), v_order.status, v_order.status, 'driver_released: ' || left(trim(p_reason), 200));

  return v_order;
end;
$$;

grant execute on function public.release_order_as_driver(uuid, text) to authenticated;
