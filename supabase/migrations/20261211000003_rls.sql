-- =============================================================================
-- De Aquí a Tu Mesa — Row Level Security
-- Regla de oro: un negocio NUNCA ve pedidos, clientes ni métricas de otro.
-- Los pedidos solo se crean/modifican mediante RPC (place_order, set_order_status,
-- accept_order_as_driver...). Solo el admin puede actualizar `orders` directamente.
-- =============================================================================

alter table public.app_settings       enable row level security;
alter table public.businesses         enable row level security;
alter table public.profiles           enable row level security;
alter table public.categories         enable row level security;
alter table public.products           enable row level security;
alter table public.product_options    enable row level security;
alter table public.zones              enable row level security;
alter table public.drivers            enable row level security;
alter table public.orders             enable row level security;
alter table public.order_items        enable row level security;
alter table public.order_events       enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.reviews            enable row level security;

-- -----------------------------------------------------------------------------
-- app_settings: lectura pública (tasa Bs, despacho), escritura admin
-- -----------------------------------------------------------------------------
create policy "settings_read_all" on public.app_settings for select using (true);
create policy "settings_admin_update" on public.app_settings for update
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- businesses: catálogo público (los datos de pago son públicos a propósito:
-- el cliente los necesita en el checkout). Dueño edita el suyo; admin todo.
-- -----------------------------------------------------------------------------
create policy "businesses_read_public" on public.businesses for select
  using (is_active or public.is_admin() or public.is_business_member(id));
create policy "businesses_owner_update" on public.businesses for update
  using (public.is_business_owner(id)) with check (public.is_business_owner(id));
create policy "businesses_admin_all" on public.businesses for all
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- profiles
-- -----------------------------------------------------------------------------
create policy "profiles_read_own" on public.profiles for select
  using (id = auth.uid());
create policy "profiles_read_admin" on public.profiles for select
  using (public.is_admin());
-- El dueño ve a su staff
create policy "profiles_read_business_staff" on public.profiles for select
  using (business_id is not null and public.is_business_owner(business_id));
-- El negocio ve al repartidor asignado a sus pedidos
create policy "profiles_read_assigned_driver" on public.profiles for select
  using (exists (
    select 1 from public.orders o
     where o.driver_id = profiles.id and public.is_business_member(o.business_id)
  ));
create policy "profiles_update_own" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_admin_all" on public.profiles for all
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- Menú: lectura pública, escritura del dueño del negocio o admin
-- -----------------------------------------------------------------------------
create policy "categories_read_public" on public.categories for select using (true);
create policy "categories_owner_write" on public.categories for all
  using (public.is_business_owner(business_id) or public.is_admin())
  with check (public.is_business_owner(business_id) or public.is_admin());

create policy "products_read_public" on public.products for select using (true);
create policy "products_owner_write" on public.products for all
  using (public.is_business_owner(business_id) or public.is_admin())
  with check (public.is_business_owner(business_id) or public.is_admin());
-- El staff (cocina) puede marcar "agotado"
create policy "products_staff_update" on public.products for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "product_options_read_public" on public.product_options for select using (true);
create policy "product_options_owner_write" on public.product_options for all
  using (exists (select 1 from public.products p where p.id = product_id
                  and (public.is_business_owner(p.business_id) or public.is_admin())))
  with check (exists (select 1 from public.products p where p.id = product_id
                  and (public.is_business_owner(p.business_id) or public.is_admin())));

-- -----------------------------------------------------------------------------
-- zones
-- -----------------------------------------------------------------------------
create policy "zones_read_public" on public.zones for select using (is_active or public.is_admin());
create policy "zones_admin_write" on public.zones for all
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- drivers: cada repartidor ve su ficha; el negocio ve al asignado; admin todo.
-- Cambios de disponibilidad vía RPC (set_driver_online / driver_heartbeat).
-- -----------------------------------------------------------------------------
create policy "drivers_read_own" on public.drivers for select using (id = auth.uid());
create policy "drivers_read_assigned" on public.drivers for select
  using (exists (
    select 1 from public.orders o
     where o.driver_id = drivers.id and public.is_business_member(o.business_id)
  ));
create policy "drivers_admin_all" on public.drivers for all
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- orders
-- -----------------------------------------------------------------------------
create policy "orders_read_admin" on public.orders for select using (public.is_admin());
create policy "orders_read_business" on public.orders for select
  using (public.is_business_member(business_id));
create policy "orders_read_customer" on public.orders for select
  using (customer_id is not null and customer_id = auth.uid());
-- Repartidor: sus pedidos asignados...
create policy "orders_read_driver_assigned" on public.orders for select
  using (driver_id = auth.uid());
-- ...y los disponibles para tomar (sin asignar, en estado despachable)
create policy "orders_read_driver_available" on public.orders for select
  using (
    driver_id is null
    and status in ('accepted', 'preparing', 'ready_for_pickup')
    and public.is_driver()
    and (
      status = 'ready_for_pickup'
      or (select dispatch_on from public.app_settings where id) = 'accepted'
    )
  );
create policy "orders_admin_update" on public.orders for update
  using (public.is_admin()) with check (public.is_admin());
create policy "orders_admin_delete" on public.orders for delete using (public.is_admin());
-- Sin política INSERT: los pedidos se crean solo con place_order().

-- -----------------------------------------------------------------------------
-- order_items / order_events: visibles si el pedido es visible
-- (la subconsulta sobre orders ya aplica el RLS de orders)
-- -----------------------------------------------------------------------------
create policy "order_items_read" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id));
create policy "order_events_read" on public.order_events for select
  using (exists (select 1 from public.orders o where o.id = order_id));

-- -----------------------------------------------------------------------------
-- push_subscriptions: cada quien gestiona las suyas
-- (las de invitados se guardan desde el servidor con service role)
-- -----------------------------------------------------------------------------
create policy "push_own_all" on public.push_subscriptions for all
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "push_admin_read" on public.push_subscriptions for select using (public.is_admin());

-- -----------------------------------------------------------------------------
-- reviews: se crean con submit_review(); las ve el negocio, el repartidor y el admin
-- -----------------------------------------------------------------------------
create policy "reviews_read" on public.reviews for select
  using (exists (select 1 from public.orders o where o.id = order_id));

-- -----------------------------------------------------------------------------
-- Realtime: publicar las tablas que los paneles escuchan
-- -----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.orders, public.order_events, public.businesses, public.drivers;
  end if;
end;
$$;
