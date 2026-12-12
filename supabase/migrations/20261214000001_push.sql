-- =============================================================================
-- Fase 5 — Notificaciones Web Push
--
--   orders (trigger) ──► push_outbox ──(pg_net)──► Edge Function send-push ──► Web Push
--                                       ▲
--                 pg_cron cada minuto ──┘ redispatch_stale_orders(): reenvía la alerta a
--                                         los repartidores y avisa al admin.
--
-- La base decide QUÉ avisar y A QUIÉN (push_targets): así el aislamiento entre negocios
-- se prueba en SQL igual que el RLS. La Edge Function solo cifra y envía.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Suscripciones: un mismo teléfono puede seguir varios pedidos (invitado) o ser de un usuario
-- -----------------------------------------------------------------------------
alter table public.push_subscriptions drop constraint if exists push_subscriptions_endpoint_key;
create unique index if not exists push_sub_profile_uq on public.push_subscriptions (endpoint, profile_id) where profile_id is not null;
create unique index if not exists push_sub_order_uq on public.push_subscriptions (endpoint, order_id) where order_id is not null;
create index if not exists push_sub_order_idx on public.push_subscriptions (order_id);

-- -----------------------------------------------------------------------------
-- Bandeja de salida
-- -----------------------------------------------------------------------------
create table public.push_outbox (
  id                  bigint generated always as identity primary key,
  audience            text not null check (audience in ('business', 'drivers', 'driver', 'customer', 'admin')),
  order_id            uuid references public.orders (id) on delete cascade,
  business_id         uuid references public.businesses (id) on delete cascade,
  profile_id          uuid references public.profiles (id) on delete cascade, -- audience = 'driver'
  title               text not null,
  body                text not null,
  url                 text not null,
  tag                 text,
  require_interaction boolean not null default false,
  created_at          timestamptz not null default now(),
  sent_at             timestamptz,
  attempts            int not null default 0,
  sent_count          int,
  claimed_at          timestamptz,
  last_error          text
);
create index push_outbox_pending_idx on public.push_outbox (id) where sent_at is null;
alter table public.push_outbox enable row level security;
-- Sin políticas: solo la service role (Edge Function) y las funciones security definer la tocan.
create policy "push_outbox_admin_read" on public.push_outbox for select using (public.is_admin());

-- Pesos colombianos: 12500 → "$12.500"
create or replace function public.fmt_cop(p numeric)
returns text
language sql immutable
as $$ select '$' || replace(to_char(round(coalesce(p, 0)), 'FM999,999,999,990'), ',', '.') $$;

create or replace function public.push_enqueue(
  p_audience text, p_order public.orders, p_title text, p_body text, p_url text,
  p_tag text default null, p_require boolean default false, p_profile uuid default null
)
returns void
language sql security definer set search_path = public
as $$
  insert into public.push_outbox (audience, order_id, business_id, profile_id, title, body, url, tag, require_interaction)
  values (p_audience, p_order.id, p_order.business_id, p_profile, p_title, left(p_body, 240), p_url, p_tag, p_require);
$$;

-- Mensaje "pedido disponible" para los repartidores
create or replace function public.push_dispatch(p_order public.orders, p_again boolean default false)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_business text;
  v_zone     text;
  v_pct      numeric;
begin
  select name into v_business from public.businesses where id = p_order.business_id;
  select name into v_zone from public.zones where id = p_order.zone_id;
  select driver_fee_percent into v_pct from public.app_settings where id;
  perform public.push_enqueue(
    'drivers', p_order,
    case when p_again then '🔁 Sigue disponible: ' else '🛵 Pedido disponible en ' end || coalesce(v_business, 'un negocio'),
    '→ ' || coalesce(v_zone, 'Sin zona') || ' · Ganas ' || public.fmt_cop(p_order.delivery_fee * coalesce(v_pct, 100) / 100)
      || case when p_order.payment_method in ('efectivo_cop', 'efectivo_usd', 'efectivo_bs')
              then ' · Cobras ' || public.fmt_cop(p_order.total) else '' end,
    '/delivery', 'dispatch-' || p_order.id, true);
end;
$$;

-- -----------------------------------------------------------------------------
-- Pedido nuevo → negocio. Diferido al COMMIT para contar los productos ya insertados.
-- -----------------------------------------------------------------------------
create or replace function public.orders_push_insert()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_items int;
begin
  select coalesce(sum(quantity), 0) into v_items from public.order_items where order_id = new.id;
  perform public.push_enqueue(
    'business', new,
    '🔔 Nuevo pedido ' || new.code,
    v_items || case when v_items = 1 then ' producto' else ' productos' end || ' · ' || public.fmt_cop(new.total)
      || ' · ' || new.customer_name,
    '/panel/cocina', 'order-' || new.id, true);
  return null;
end;
$$;

create constraint trigger orders_push_insert after insert on public.orders
  deferrable initially deferred
  for each row execute function public.orders_push_insert();

-- -----------------------------------------------------------------------------
-- Cambios de estado → cliente, repartidores, negocio
-- -----------------------------------------------------------------------------
create or replace function public.orders_push_update()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_business text;
  v_driver   text;
  v_eta      int;
  v_track    text := '/pedido/' || new.code || '?t=' || new.tracking_token;
  v_dispatch public.order_status;
begin
  select coalesce(name, 'El negocio') into v_business from public.businesses where id = new.business_id;
  select dispatch_on into v_dispatch from public.app_settings where id;

  if new.status is distinct from old.status then
    -- cliente
    case new.status
      when 'accepted' then
        perform public.push_enqueue('customer', new, '✅ ' || v_business || ' aceptó tu pedido',
          'Estará listo en unos ' || coalesce(new.prep_eta_minutes, 20) || ' min. Te avisamos cuando salga.', v_track, 'track-' || new.id);
      when 'picked_up' then
        select p.full_name into v_driver from public.profiles p where p.id = new.driver_id;
        select eta_minutes into v_eta from public.zones where id = new.zone_id;
        perform public.push_enqueue('customer', new, '🛵 Tu pedido va en camino',
          coalesce(v_driver, 'El repartidor') || ' lo lleva' || coalesce('. Llega en unos ' || v_eta || ' min.', '.'), v_track, 'track-' || new.id);
      when 'delivered' then
        perform public.push_enqueue('customer', new, '🎉 ¡Pedido entregado!',
          'Buen provecho. Cuéntanos qué tal estuvo ' || v_business || '.', v_track, 'track-' || new.id);
      when 'rejected' then
        perform public.push_enqueue('customer', new, v_business || ' no pudo aceptar tu pedido',
          coalesce(new.cancel_reason, 'Lo sentimos.'), v_track, 'track-' || new.id);
      when 'cancelled' then
        perform public.push_enqueue('customer', new, 'Tu pedido ' || new.code || ' fue cancelado',
          coalesce(new.cancel_reason, 'Lo sentimos.'), v_track, 'track-' || new.id);
      else null;
    end case;

    -- repartidores: el pedido entra en estado despachable sin repartidor
    if new.driver_id is null and new.status = v_dispatch then
      perform public.push_dispatch(new);
    end if;

    -- el repartidor asignado se entera si el negocio cancela
    if new.status = 'cancelled' and new.driver_id is not null then
      perform public.push_enqueue('driver', new, '❌ ' || v_business || ' canceló ' || new.code,
        coalesce(new.cancel_reason, 'No lo retires.'), '/delivery', 'order-' || new.id, true, new.driver_id);
    end if;
  end if;

  -- repartidor asignado → negocio
  if new.driver_id is not null and old.driver_id is null then
    select p.full_name into v_driver from public.profiles p where p.id = new.driver_id;
    perform public.push_enqueue('business', new, '🛵 ' || coalesce(v_driver, 'Un repartidor') || ' va por ' || new.code,
      'Tenlo listo para entregar.', '/panel/cocina', 'driver-' || new.id);
  end if;

  -- repartidor lo devolvió → vuelve a sonar a los demás
  if new.driver_id is null and old.driver_id is not null
     and new.status in ('accepted', 'preparing', 'ready_for_pickup') then
    perform public.push_dispatch(new, true);
  end if;

  return null;
end;
$$;

create trigger orders_push_update after update on public.orders
  for each row execute function public.orders_push_update();

-- -----------------------------------------------------------------------------
-- A quién enviar cada aviso (solo la service role)
-- -----------------------------------------------------------------------------
create or replace function public.push_targets(p_outbox_id bigint)
returns table (subscription_id uuid, endpoint text, keys jsonb)
language sql stable security definer set search_path = public
as $$
  with m as (select * from public.push_outbox where id = p_outbox_id),
       o as (select o.* from public.orders o join m on m.order_id = o.id)
  select s.id, s.endpoint, s.keys
    from public.push_subscriptions s
    join m on true
    left join public.profiles p on p.id = s.profile_id
    left join public.drivers d on d.id = s.profile_id
   where case m.audience
     when 'business' then p.business_id = m.business_id and p.role in ('business_owner', 'business_staff')
     -- repartidores disponibles que dieron señal en las últimas 4 horas (con la app cerrada siguen recibiendo)
     when 'drivers'  then p.role = 'driver' and d.is_active and d.is_online and d.last_seen_at > now() - interval '4 hours'
     when 'driver'   then s.profile_id = m.profile_id
     when 'customer' then s.order_id = m.order_id
                          or (s.profile_id is not null and s.profile_id = (select customer_id from o))
     when 'admin'    then p.role = 'admin'
     else false
   end;
$$;

-- La Edge Function reclama avisos pendientes sin pisarse con otra ejecución simultánea
create or replace function public.claim_push_outbox(p_limit int default 100)
returns setof public.push_outbox
language sql security definer set search_path = public
as $$
  update public.push_outbox o
     set claimed_at = now(), attempts = o.attempts + 1
   where o.id in (
     select id from public.push_outbox
      where sent_at is null and attempts < 5
        and (claimed_at is null or claimed_at < now() - interval '2 minutes')
      order by id
      limit p_limit
      for update skip locked)
  returning o.*;
$$;

-- -----------------------------------------------------------------------------
-- Guardar / quitar suscripción desde el navegador
--   - con sesión: queda a nombre del usuario (si el teléfono era de otro usuario, pasa al nuevo)
--   - invitado: necesita el código y el token de seguimiento del pedido
-- -----------------------------------------------------------------------------
create or replace function public.save_push_subscription(
  p_endpoint text, p_keys jsonb, p_user_agent text default null,
  p_order_code text default null, p_tracking_token uuid default null
)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_order_id uuid;
begin
  if p_endpoint !~ '^https://' or length(p_endpoint) > 1000 or not (p_keys ? 'p256dh' and p_keys ? 'auth') then
    raise exception 'DAM_INVALID_SUBSCRIPTION: Suscripción no válida';
  end if;

  if p_order_code is not null then
    select id into v_order_id from public.orders where code = upper(p_order_code) and tracking_token = p_tracking_token;
    if v_order_id is null then
      raise exception 'DAM_ORDER_NOT_FOUND: El pedido no existe';
    end if;
    insert into public.push_subscriptions (order_id, endpoint, keys, user_agent)
    values (v_order_id, p_endpoint, p_keys, left(p_user_agent, 300))
    on conflict (endpoint, order_id) where order_id is not null do update set keys = excluded.keys;
    return;
  end if;

  if auth.uid() is null then
    raise exception 'DAM_FORBIDDEN: Inicia sesión para activar los avisos';
  end if;
  delete from public.push_subscriptions where endpoint = p_endpoint and profile_id is not null and profile_id <> auth.uid();
  insert into public.push_subscriptions (profile_id, endpoint, keys, user_agent)
  values (auth.uid(), p_endpoint, p_keys, left(p_user_agent, 300))
  on conflict (endpoint, profile_id) where profile_id is not null do update set keys = excluded.keys, user_agent = excluded.user_agent;
end;
$$;

create or replace function public.delete_push_subscription(
  p_endpoint text, p_order_code text default null, p_tracking_token uuid default null
)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if p_order_code is not null then
    delete from public.push_subscriptions s using public.orders o
     where s.endpoint = p_endpoint and s.order_id = o.id and o.code = upper(p_order_code) and o.tracking_token = p_tracking_token;
  elsif auth.uid() is not null then
    delete from public.push_subscriptions where endpoint = p_endpoint and profile_id = auth.uid();
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- Pedidos que nadie toma: reenviar la alerta y avisar al admin (pg_cron, cada minuto)
-- -----------------------------------------------------------------------------
create or replace function public.redispatch_stale_orders()
returns int
language plpgsql security definer set search_path = public
as $$
declare
  v_settings public.app_settings%rowtype;
  v_order    public.orders%rowtype;
  v_count    int := 0;
  v_business text;
  v_wait     int;
begin
  select * into v_settings from public.app_settings where id;
  for v_order in
    select * from public.orders
     where driver_id is null
       and status in ('accepted', 'preparing', 'ready_for_pickup')
       and (v_settings.dispatch_on = 'accepted' or status = 'ready_for_pickup')
       and coalesce(last_dispatched_at,
                    case when v_settings.dispatch_on = 'accepted' then accepted_at else ready_at end,
                    created_at) < now() - make_interval(mins => v_settings.dispatch_timeout_minutes)
     for update skip locked
  loop
    perform public.push_dispatch(v_order, true);
    v_wait := floor(extract(epoch from now() - coalesce(v_order.accepted_at, v_order.created_at)) / 60);
    -- al admin solo la primera vez y luego cada 3 reenvíos, para no saturarlo
    if v_order.dispatch_attempts % 3 = 0 then
      select name into v_business from public.businesses where id = v_order.business_id;
      perform public.push_enqueue('admin', v_order, '⚠️ ' || v_order.code || ' sin repartidor',
        coalesce(v_business, 'Negocio') || ' · esperando hace ' || v_wait || ' min. Nadie lo ha aceptado.', '/admin', 'stale-' || v_order.id, true);
    end if;
    update public.orders set dispatch_attempts = dispatch_attempts + 1, last_dispatched_at = now() where id = v_order.id;
    v_count := v_count + 1;
  end loop;

  -- limpieza de la bandeja
  delete from public.push_outbox where created_at < now() - interval '7 days';
  return v_count;
end;
$$;

-- -----------------------------------------------------------------------------
-- Envío inmediato: cada fila nueva despierta a la Edge Function (pg_net).
-- La URL y el secreto se guardan en Supabase Vault (ver README). Si faltan, los
-- avisos quedan en la bandeja y salen en la siguiente pasada del cron.
-- Nunca rompe el flujo del pedido.
-- -----------------------------------------------------------------------------
create or replace function public.push_outbox_notify()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_url    text;
  v_secret text;
begin
  begin
    execute $q$select max(decrypted_secret) filter (where name = 'push_function_url'),
                      max(decrypted_secret) filter (where name = 'push_webhook_secret')
                 from vault.decrypted_secrets$q$ into v_url, v_secret;
    if v_url is not null then
      execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := 5000)'
        using v_url, jsonb_build_object('reason', 'outbox'),
              jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || coalesce(v_secret, ''));
    end if;
  exception when others then
    null; -- sin pg_net / vault (local, pruebas): la siguiente pasada del cron lo envía
  end;
  return null;
end;
$$;

create trigger push_outbox_notify after insert on public.push_outbox
  for each statement execute function public.push_outbox_notify();

-- Cron: reenvío de pedidos atascados + despertar a la función por si algo quedó pendiente
create or replace function public.push_tick()
returns void
language plpgsql security definer set search_path = public
as $$
begin
  perform public.redispatch_stale_orders();
  if exists (select 1 from public.push_outbox where sent_at is null and attempts < 5) then
    perform public.push_outbox_notify_now();
  end if;
end;
$$;

create or replace function public.push_outbox_notify_now()
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_url    text;
  v_secret text;
begin
  execute $q$select max(decrypted_secret) filter (where name = 'push_function_url'),
                    max(decrypted_secret) filter (where name = 'push_webhook_secret')
               from vault.decrypted_secrets$q$ into v_url, v_secret;
  if v_url is not null then
    execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := 5000)'
      using v_url, jsonb_build_object('reason', 'cron'),
            jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || coalesce(v_secret, ''));
  end if;
exception when others then
  null;
end;
$$;

do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_net;
  end if;
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('dam-push-tick', '* * * * *', 'select public.push_tick()');
  end if;
exception when others then
  raise notice 'pg_net / pg_cron no disponibles: activa las extensiones y programa public.push_tick() cada minuto';
end;
$$;

-- -----------------------------------------------------------------------------
-- Permisos
-- -----------------------------------------------------------------------------
revoke all on function public.push_enqueue(text, public.orders, text, text, text, text, boolean, uuid) from public, anon, authenticated;
revoke all on function public.push_dispatch(public.orders, boolean) from public, anon, authenticated;
revoke all on function public.push_targets(bigint) from public, anon, authenticated;
revoke all on function public.redispatch_stale_orders() from public, anon, authenticated;
revoke all on function public.push_tick() from public, anon, authenticated;
revoke all on function public.push_outbox_notify_now() from public, anon, authenticated;
revoke all on function public.claim_push_outbox(int) from public, anon, authenticated;
grant execute on function public.push_targets(bigint), public.claim_push_outbox(int) to service_role;
grant execute on function public.save_push_subscription(text, jsonb, text, text, uuid) to anon, authenticated;
grant execute on function public.delete_push_subscription(text, text, uuid) to anon, authenticated;
