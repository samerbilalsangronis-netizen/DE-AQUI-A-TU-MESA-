-- =============================================================================
-- De Aquí a Tu Mesa — Funciones, triggers y RPC
-- Convención de errores: RAISE EXCEPTION 'DAM_<CODIGO>: mensaje legible'
-- El frontend traduce el código (ver src/lib/errors.ts).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Helpers de identidad (SECURITY DEFINER para evitar recursión en RLS)
-- -----------------------------------------------------------------------------
create or replace function public.auth_role()
returns public.user_role
language sql stable security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.auth_business_id()
returns uuid
language sql stable security definer set search_path = public
as $$
  select business_id from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_business_member(p_business_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce((
    select role in ('business_owner', 'business_staff') and business_id = p_business_id
    from public.profiles where id = auth.uid()
  ), false);
$$;

create or replace function public.is_business_owner(p_business_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce((
    select role = 'business_owner' and business_id = p_business_id
    from public.profiles where id = auth.uid()
  ), false);
$$;

create or replace function public.is_driver()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p join public.drivers d on d.id = p.id
    where p.id = auth.uid() and p.role = 'driver' and d.is_active
  );
$$;

-- -----------------------------------------------------------------------------
-- Alta de usuario: crea el perfil SIEMPRE como 'customer'.
-- (Nunca confiar en el rol que venga en raw_user_meta_data.)
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Un usuario no-admin no puede cambiarse el rol ni el negocio.
create or replace function public.guard_profile_update()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role or new.business_id is distinct from old.business_id then
      raise exception 'DAM_FORBIDDEN: No puedes cambiar tu rol ni tu negocio';
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Un dueño no puede cambiar el slug, la comisión ni la activación de su negocio.
create or replace function public.guard_business_update()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.slug is distinct from old.slug
       or new.is_active is distinct from old.is_active
       or new.commission_percent is distinct from old.commission_percent
       or new.monthly_fee is distinct from old.monthly_fee
       or new.rating is distinct from old.rating
       or new.rating_count is distinct from old.rating_count
       or new.sort_order is distinct from old.sort_order then
      raise exception 'DAM_FORBIDDEN: Solo el administrador puede cambiar ese dato';
    end if;
  end if;
  return new;
end;
$$;

create trigger businesses_guard before update on public.businesses
  for each row execute function public.guard_business_update();

-- -----------------------------------------------------------------------------
-- Pedidos: código legible, marcas de tiempo por estado y auditoría
-- -----------------------------------------------------------------------------
create or replace function public.orders_before_insert()
returns trigger
language plpgsql
as $$
begin
  if new.code is null or new.code = '' then
    new.code := 'DAM-' || lpad(nextval('public.order_code_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

create trigger orders_before_insert before insert on public.orders
  for each row execute function public.orders_before_insert();

create or replace function public.orders_before_update()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    case new.status
      when 'accepted'          then new.accepted_at  := coalesce(new.accepted_at, now());
      when 'preparing'         then new.preparing_at := coalesce(new.preparing_at, now());
      when 'ready_for_pickup'  then new.ready_at     := coalesce(new.ready_at, now());
      when 'picked_up'         then new.picked_up_at := coalesce(new.picked_up_at, now());
      when 'delivered'         then new.delivered_at := coalesce(new.delivered_at, now());
      when 'rejected'          then new.rejected_at  := coalesce(new.rejected_at, now());
      when 'cancelled'         then new.cancelled_at := coalesce(new.cancelled_at, now());
      else null;
    end case;
  end if;
  if new.driver_id is not null and old.driver_id is null then
    new.driver_assigned_at := coalesce(new.driver_assigned_at, now());
  end if;
  return new;
end;
$$;

create trigger orders_before_update before update on public.orders
  for each row execute function public.orders_before_update();

create or replace function public.orders_audit()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.order_events (order_id, actor_id, from_status, to_status)
    values (new.id, auth.uid(), null, new.status);
  else
    if new.status is distinct from old.status then
      insert into public.order_events (order_id, actor_id, from_status, to_status, note)
      values (new.id, auth.uid(), old.status, new.status,
              case when new.status in ('rejected', 'cancelled') then new.cancel_reason end);
    end if;
    if new.driver_id is distinct from old.driver_id and new.driver_id is not null then
      insert into public.order_events (order_id, actor_id, from_status, to_status, note)
      values (new.id, auth.uid(), new.status, new.status, 'driver_assigned');
    end if;
  end if;
  return null;
end;
$$;

create trigger orders_audit after insert or update on public.orders
  for each row execute function public.orders_audit();

-- -----------------------------------------------------------------------------
-- RPC: crear pedido (clientes invitados o registrados)
-- El precio SIEMPRE se calcula en el servidor a partir de la base de datos.
--
-- p_customer: {"name","phone","address","address_reference","zone_id","lat","lng"}
-- p_payment:  {"method","proof_url","cash_change_for"}
-- p_items:    [{"product_id","quantity","option_ids":[...],"notes"}]
-- -----------------------------------------------------------------------------
create or replace function public.place_order(
  p_business_id uuid,
  p_customer    jsonb,
  p_payment     jsonb,
  p_items       jsonb,
  p_notes       text default null
)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_business      public.businesses%rowtype;
  v_zone          public.zones%rowtype;
  v_method        public.payment_method;
  v_proof         text := nullif(trim(p_payment ->> 'proof_url'), '');
  v_name          text := nullif(trim(p_customer ->> 'name'), '');
  v_phone         text := nullif(trim(p_customer ->> 'phone'), '');
  v_address       text := nullif(trim(p_customer ->> 'address'), '');
  v_item          jsonb;
  v_product       public.products%rowtype;
  v_qty           int;
  v_option_ids    uuid[];
  v_options_json  jsonb;
  v_options_total numeric(10,2);
  v_valid_count   int;
  v_bad_group     text;
  v_subtotal      numeric(10,2) := 0;
  v_order_id      uuid;
  v_order         public.orders%rowtype;
  v_lines         jsonb := '[]'::jsonb;
  v_line          jsonb;
begin
  -- Negocio
  select * into v_business from public.businesses where id = p_business_id and is_active;
  if not found then
    raise exception 'DAM_BUSINESS_NOT_FOUND: El negocio no existe';
  end if;
  if not v_business.is_open then
    raise exception 'DAM_BUSINESS_CLOSED: % está cerrado en este momento', v_business.name;
  end if;

  -- Cliente
  if v_name is null or v_phone is null or v_address is null then
    raise exception 'DAM_INVALID_CUSTOMER: Faltan tu nombre, teléfono o dirección';
  end if;
  if length(regexp_replace(v_phone, '\D', '', 'g')) < 10 then
    raise exception 'DAM_INVALID_PHONE: El teléfono no parece válido';
  end if;

  -- Zona
  select * into v_zone from public.zones
  where id = nullif(p_customer ->> 'zone_id', '')::uuid and is_active;
  if not found then
    raise exception 'DAM_INVALID_ZONE: Elige una zona de entrega válida';
  end if;

  -- Pago
  begin
    v_method := (p_payment ->> 'method')::public.payment_method;
  exception when others then
    raise exception 'DAM_INVALID_PAYMENT: Método de pago no válido';
  end;
  if v_method is null or not (v_method = any (v_business.accepted_payment_methods)) then
    raise exception 'DAM_INVALID_PAYMENT: % no acepta ese método de pago', v_business.name;
  end if;
  if v_method in ('pago_movil', 'zelle', 'binance') then
    if v_proof is null then
      raise exception 'DAM_PROOF_REQUIRED: Adjunta la captura del comprobante de pago';
    end if;
    -- El comprobante debe estar en la carpeta del negocio dentro del bucket privado
    if v_proof !~ ('^' || p_business_id::text || '/') then
      raise exception 'DAM_INVALID_PROOF: El comprobante no es válido';
    end if;
  else
    v_proof := null;
  end if;

  -- Ítems
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'DAM_EMPTY_CART: Tu carrito está vacío';
  end if;
  if jsonb_array_length(p_items) > 50 then
    raise exception 'DAM_TOO_MANY_ITEMS: Demasiados productos en un solo pedido';
  end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from public.products
    where id = (v_item ->> 'product_id')::uuid and business_id = p_business_id;
    if not found then
      raise exception 'DAM_INVALID_PRODUCT: Un producto del carrito ya no existe';
    end if;
    if not v_product.is_available then
      raise exception 'DAM_PRODUCT_UNAVAILABLE: "%" está agotado', v_product.name;
    end if;

    v_qty := coalesce((v_item ->> 'quantity')::int, 1);
    if v_qty < 1 or v_qty > 99 then
      raise exception 'DAM_INVALID_QUANTITY: Cantidad no válida para "%"', v_product.name;
    end if;

    select coalesce(array_agg(distinct x::uuid), '{}')
      into v_option_ids
      from jsonb_array_elements_text(coalesce(v_item -> 'option_ids', '[]'::jsonb)) as x;

    -- Todas las opciones deben pertenecer al producto
    select count(*) into v_valid_count
      from public.product_options where product_id = v_product.id and id = any (v_option_ids);
    if v_valid_count <> coalesce(array_length(v_option_ids, 1), 0) then
      raise exception 'DAM_INVALID_OPTION: Una opción de "%" no es válida', v_product.name;
    end if;

    -- Grupos obligatorios y máximos por grupo
    select g.group_name into v_bad_group
      from (
        select group_name,
               bool_or(is_required) as required,
               max(max_select) as max_select,
               count(*) filter (where id = any (v_option_ids)) as chosen
          from public.product_options
         where product_id = v_product.id
         group by group_name
      ) g
     where (g.required and g.chosen = 0) or g.chosen > g.max_select
     limit 1;
    if v_bad_group is not null then
      raise exception 'DAM_INVALID_OPTION: Revisa "%" en "%"', v_bad_group, v_product.name;
    end if;

    select coalesce(sum(extra_price), 0),
           coalesce(jsonb_agg(jsonb_build_object(
             'id', id, 'group', group_name, 'name', name, 'extra_price', extra_price
           ) order by sort_order), '[]'::jsonb)
      into v_options_total, v_options_json
      from public.product_options
     where product_id = v_product.id and id = any (v_option_ids);

    v_line := jsonb_build_object(
      'product_id', v_product.id,
      'name', v_product.name,
      'unit_price', v_product.price + v_options_total,
      'quantity', v_qty,
      'options', v_options_json,
      'notes', left(nullif(trim(v_item ->> 'notes'), ''), 300)
    );
    v_lines := v_lines || v_line;
    v_subtotal := v_subtotal + (v_product.price + v_options_total) * v_qty;
  end loop;

  if v_subtotal < v_business.min_order then
    raise exception 'DAM_MIN_ORDER: El pedido mínimo en % es de $%', v_business.name, v_business.min_order;
  end if;

  insert into public.orders (
    business_id, customer_id, customer_name, customer_phone, address, address_reference,
    zone_id, lat, lng, payment_method, payment_proof_url, cash_change_for,
    subtotal, delivery_fee, total, notes
  ) values (
    p_business_id, auth.uid(), left(v_name, 120), left(v_phone, 30), left(v_address, 300),
    left(nullif(trim(p_customer ->> 'address_reference'), ''), 300),
    v_zone.id, nullif(p_customer ->> 'lat', '')::double precision, nullif(p_customer ->> 'lng', '')::double precision,
    v_method, v_proof,
    case when v_method in ('efectivo_cop', 'efectivo_usd', 'efectivo_bs') then nullif(p_payment ->> 'cash_change_for', '')::numeric end,
    v_subtotal, v_zone.delivery_fee, v_subtotal + v_zone.delivery_fee,
    left(nullif(trim(p_notes), ''), 500)
  )
  returning * into v_order;

  insert into public.order_items (order_id, product_id, name_snapshot, unit_price, quantity, options, notes)
  select v_order.id, (l ->> 'product_id')::uuid, l ->> 'name', (l ->> 'unit_price')::numeric,
         (l ->> 'quantity')::int, l -> 'options', l ->> 'notes'
    from jsonb_array_elements(v_lines) as l;

  return jsonb_build_object(
    'id', v_order.id,
    'code', v_order.code,
    'tracking_token', v_order.tracking_token,
    'subtotal', v_order.subtotal,
    'delivery_fee', v_order.delivery_fee,
    'total', v_order.total
  );
end;
$$;

-- -----------------------------------------------------------------------------
-- RPC: seguimiento público del pedido (código + token, o dueño registrado)
-- Devuelve solo lo necesario; nunca expone pedidos de otros.
-- -----------------------------------------------------------------------------
create or replace function public.get_order_tracking(p_code text, p_token uuid default null)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where code = upper(trim(p_code));
  if not found then
    return null;
  end if;
  if not (
       (p_token is not null and v_order.tracking_token = p_token)
    or (auth.uid() is not null and v_order.customer_id = auth.uid())
    or public.is_admin()
  ) then
    return null;
  end if;

  return jsonb_build_object(
    'id', v_order.id,
    'code', v_order.code,
    'status', v_order.status,
    'customer_name', v_order.customer_name,
    'address', v_order.address,
    'payment_method', v_order.payment_method,
    'payment_verified', v_order.payment_verified,
    'subtotal', v_order.subtotal,
    'delivery_fee', v_order.delivery_fee,
    'total', v_order.total,
    'prep_eta_minutes', v_order.prep_eta_minutes,
    'cancel_reason', v_order.cancel_reason,
    'created_at', v_order.created_at,
    'accepted_at', v_order.accepted_at,
    'preparing_at', v_order.preparing_at,
    'ready_at', v_order.ready_at,
    'picked_up_at', v_order.picked_up_at,
    'delivered_at', v_order.delivered_at,
    'rejected_at', v_order.rejected_at,
    'cancelled_at', v_order.cancelled_at,
    'zone', (select jsonb_build_object('name', z.name, 'eta_minutes', z.eta_minutes)
               from public.zones z where z.id = v_order.zone_id),
    'business', (select jsonb_build_object(
                   'name', b.name, 'slug', b.slug, 'phone', b.phone, 'whatsapp', b.whatsapp,
                   'logo_url', b.logo_url, 'theme', b.theme)
                 from public.businesses b where b.id = v_order.business_id),
    'driver', (select jsonb_build_object('name', p.full_name, 'phone', p.phone, 'vehicle', d.vehicle)
                 from public.profiles p join public.drivers d on d.id = p.id
                where p.id = v_order.driver_id),
    'items', (select coalesce(jsonb_agg(jsonb_build_object(
                'name', i.name_snapshot, 'quantity', i.quantity, 'unit_price', i.unit_price,
                'options', i.options, 'notes', i.notes) order by i.id), '[]'::jsonb)
                from public.order_items i where i.order_id = v_order.id),
    'reviewed', exists (select 1 from public.reviews r where r.order_id = v_order.id)
  );
end;
$$;

-- -----------------------------------------------------------------------------
-- RPC: cambiar el estado de un pedido (negocio, repartidor o admin)
-- -----------------------------------------------------------------------------
create or replace function public.set_order_status(
  p_order_id uuid,
  p_status   public.order_status,
  p_reason   text default null,
  p_eta_minutes int default null
)
returns public.orders
language plpgsql security definer set search_path = public
as $$
declare
  v_order   public.orders%rowtype;
  v_allowed boolean := false;
  v_is_member boolean;
  v_is_assigned_driver boolean;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'DAM_ORDER_NOT_FOUND: El pedido no existe';
  end if;

  v_is_member := public.is_business_member(v_order.business_id);
  v_is_assigned_driver := v_order.driver_id is not null and v_order.driver_id = auth.uid() and public.is_driver();

  if public.is_admin() then
    v_allowed := v_order.status not in ('delivered', 'rejected', 'cancelled') and p_status <> v_order.status;
  elsif v_is_member then
    v_allowed := (v_order.status, p_status) in (
      ('pending', 'accepted'), ('pending', 'rejected'),
      ('accepted', 'preparing'), ('accepted', 'ready_for_pickup'),
      ('preparing', 'ready_for_pickup'),
      ('accepted', 'cancelled'), ('preparing', 'cancelled'), ('ready_for_pickup', 'cancelled')
    );
  elsif v_is_assigned_driver then
    v_allowed := (v_order.status, p_status) in (
      ('accepted', 'picked_up'), ('preparing', 'picked_up'), ('ready_for_pickup', 'picked_up'),
      ('picked_up', 'delivered')
    );
  else
    raise exception 'DAM_FORBIDDEN: No tienes permiso sobre este pedido';
  end if;

  if not v_allowed then
    raise exception 'DAM_INVALID_TRANSITION: No se puede pasar de % a %', v_order.status, p_status;
  end if;

  if p_status in ('rejected', 'cancelled') and nullif(trim(p_reason), '') is null then
    raise exception 'DAM_REASON_REQUIRED: Indica el motivo';
  end if;

  update public.orders
     set status = p_status,
         cancel_reason = case when p_status in ('rejected', 'cancelled') then left(trim(p_reason), 300) else cancel_reason end,
         prep_eta_minutes = case when p_status = 'accepted' then coalesce(p_eta_minutes, prep_eta_minutes) else prep_eta_minutes end
   where id = p_order_id
  returning * into v_order;

  return v_order;
end;
$$;

-- RPC: marcar pago verificado (negocio o admin)
create or replace function public.set_payment_verified(p_order_id uuid, p_verified boolean default true)
returns public.orders
language plpgsql security definer set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id;
  if not found then
    raise exception 'DAM_ORDER_NOT_FOUND: El pedido no existe';
  end if;
  if not (public.is_admin() or public.is_business_member(v_order.business_id)) then
    raise exception 'DAM_FORBIDDEN: No tienes permiso sobre este pedido';
  end if;
  update public.orders set payment_verified = p_verified where id = p_order_id returning * into v_order;
  return v_order;
end;
$$;

-- -----------------------------------------------------------------------------
-- RPC: asignación atómica "el primero que acepta, se lo lleva"
-- Un único UPDATE condicional: si dos repartidores llaman a la vez, Postgres
-- serializa las filas y solo uno ve driver_id IS NULL.
-- -----------------------------------------------------------------------------
create or replace function public.accept_order_as_driver(p_order_id uuid)
returns public.orders
language plpgsql security definer set search_path = public
as $$
declare
  v_order    public.orders%rowtype;
  v_settings public.app_settings%rowtype;
  v_statuses public.order_status[];
begin
  if not public.is_driver() then
    raise exception 'DAM_FORBIDDEN: Solo los repartidores pueden aceptar pedidos';
  end if;

  select * into v_settings from public.app_settings where id;
  v_statuses := case when v_settings.dispatch_on = 'ready_for_pickup'
                     then array['ready_for_pickup']::public.order_status[]
                     else array['accepted', 'preparing', 'ready_for_pickup']::public.order_status[] end;

  update public.orders
     set driver_id = auth.uid(),
         driver_earning = round(delivery_fee * v_settings.driver_fee_percent / 100, 2)
   where id = p_order_id
     and driver_id is null
     and status = any (v_statuses)
  returning * into v_order;

  if not found then
    raise exception 'DAM_ORDER_TAKEN: Este pedido ya fue tomado';
  end if;

  update public.drivers set is_online = true, last_seen_at = now() where id = auth.uid();
  return v_order;
end;
$$;

-- RPC: el repartidor guarda la foto de entrega (opcional)
create or replace function public.set_delivery_photo(p_order_id uuid, p_photo_url text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  update public.orders set delivery_photo_url = p_photo_url
   where id = p_order_id and driver_id = auth.uid() and status in ('picked_up', 'delivered');
  if not found then
    raise exception 'DAM_FORBIDDEN: No puedes modificar este pedido';
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- RPC: disponibilidad y latido del repartidor
-- -----------------------------------------------------------------------------
create or replace function public.set_driver_online(p_online boolean)
returns public.drivers
language plpgsql security definer set search_path = public
as $$
declare
  v_driver public.drivers%rowtype;
begin
  if not public.is_driver() then
    raise exception 'DAM_FORBIDDEN: No eres repartidor activo';
  end if;
  update public.drivers set is_online = p_online, last_seen_at = now()
   where id = auth.uid() returning * into v_driver;
  return v_driver;
end;
$$;

create or replace function public.driver_heartbeat(p_lat double precision default null, p_lng double precision default null)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  update public.drivers
     set last_seen_at = now(),
         current_lat = coalesce(p_lat, current_lat),
         current_lng = coalesce(p_lng, current_lng)
   where id = auth.uid();
end;
$$;

-- -----------------------------------------------------------------------------
-- RPC: reseña del cliente (con código + token, o dueño registrado)
-- -----------------------------------------------------------------------------
create or replace function public.submit_review(
  p_code text,
  p_token uuid,
  p_business_rating int,
  p_driver_rating int default null,
  p_comment text default null
)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where code = upper(trim(p_code));
  if not found or not (
       (p_token is not null and v_order.tracking_token = p_token)
    or (auth.uid() is not null and v_order.customer_id = auth.uid())
  ) then
    raise exception 'DAM_ORDER_NOT_FOUND: El pedido no existe';
  end if;
  if v_order.status <> 'delivered' then
    raise exception 'DAM_NOT_DELIVERED: Podrás calificar cuando recibas tu pedido';
  end if;
  insert into public.reviews (order_id, business_rating, driver_rating, comment)
  values (v_order.id, p_business_rating, p_driver_rating, left(nullif(trim(p_comment), ''), 500));
exception when unique_violation then
  raise exception 'DAM_ALREADY_REVIEWED: Ya calificaste este pedido';
end;
$$;

create or replace function public.reviews_update_rating()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_business_id uuid;
begin
  select business_id into v_business_id from public.orders where id = new.order_id;
  update public.businesses b
     set rating = coalesce(s.avg, 0), rating_count = coalesce(s.cnt, 0)
    from (
      select round(avg(r.business_rating)::numeric, 2) as avg, count(r.business_rating)::int as cnt
        from public.reviews r join public.orders o on o.id = r.order_id
       where o.business_id = v_business_id
    ) s
   where b.id = v_business_id;
  return null;
end;
$$;

create trigger reviews_rating after insert on public.reviews
  for each row execute function public.reviews_update_rating();

-- -----------------------------------------------------------------------------
-- RPC: métricas del negocio (zona horaria de Venezuela)
-- -----------------------------------------------------------------------------
create or replace function public.business_metrics(p_business_id uuid, p_from timestamptz, p_to timestamptz)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare
  v_result jsonb;
begin
  if not (public.is_admin() or public.is_business_member(p_business_id)) then
    raise exception 'DAM_FORBIDDEN: No tienes acceso a estas métricas';
  end if;

  with o as (
    select * from public.orders
     where business_id = p_business_id and created_at >= p_from and created_at < p_to
  ),
  delivered as (select * from o where status = 'delivered'),
  items as (
    select i.* from public.order_items i join delivered d on d.id = i.order_id
  )
  select jsonb_build_object(
    'sales',            coalesce((select sum(subtotal) from delivered), 0),
    'orders_count',     (select count(*) from o),
    'delivered_count',  (select count(*) from delivered),
    'avg_ticket',       coalesce((select round(avg(subtotal), 2) from delivered), 0),
    'avg_prep_minutes', coalesce((select round(avg(extract(epoch from (ready_at - accepted_at)) / 60)::numeric, 1)
                                    from o where ready_at is not null and accepted_at is not null), 0),
    'rejection_rate',   coalesce((select round(count(*) filter (where status in ('rejected', 'cancelled'))::numeric
                                    / nullif(count(*), 0), 4) from o), 0),
    'top_products',     coalesce((select jsonb_agg(t order by t.quantity desc) from (
                            select name_snapshot as name, sum(quantity)::int as quantity,
                                   sum(quantity * unit_price) as revenue
                              from items group by name_snapshot order by sum(quantity) desc limit 10) t), '[]'::jsonb),
    'peak_hours',       coalesce((select jsonb_agg(h order by h.hour) from (
                            select extract(hour from created_at at time zone 'America/Caracas')::int as hour,
                                   count(*)::int as orders
                              from o group by 1) h), '[]'::jsonb),
    'sales_by_day',     coalesce((select jsonb_agg(d order by d.day) from (
                            select (created_at at time zone 'America/Caracas')::date as day,
                                   sum(subtotal) as sales, count(*)::int as orders
                              from delivered group by 1) d), '[]'::jsonb),
    'payment_methods',  coalesce((select jsonb_agg(p) from (
                            select payment_method as method, count(*)::int as orders, sum(subtotal) as sales
                              from delivered group by 1) p), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- -----------------------------------------------------------------------------
-- RPC: ganancias del repartidor
-- -----------------------------------------------------------------------------
create or replace function public.driver_earnings(p_driver_id uuid, p_from timestamptz, p_to timestamptz)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare
  v_result jsonb;
begin
  if not (public.is_admin() or p_driver_id = auth.uid()) then
    raise exception 'DAM_FORBIDDEN: No tienes acceso a estas ganancias';
  end if;

  with d as (
    select * from public.orders
     where driver_id = p_driver_id and status = 'delivered'
       and delivered_at >= p_from and delivered_at < p_to
  )
  select jsonb_build_object(
    'deliveries',      (select count(*) from d),
    'earned',          coalesce((select sum(driver_earning) from d), 0),
    -- Efectivo cobrado al cliente menos lo que gana el repartidor = lo que debe entregar
    'cash_to_remit',   coalesce((select sum(total - coalesce(driver_earning, 0)) from d
                                  where payment_method in ('efectivo_cop', 'efectivo_usd', 'efectivo_bs')), 0),
    'cash_by_method',  coalesce((select jsonb_object_agg(payment_method, s) from (
                                  select payment_method, sum(total - coalesce(driver_earning, 0)) as s from d
                                   where payment_method in ('efectivo_cop', 'efectivo_usd', 'efectivo_bs') group by 1) c), '{}'::jsonb),
    'by_day', coalesce((select jsonb_agg(x order by x.day) from (
                 select (delivered_at at time zone 'America/Caracas')::date as day,
                        count(*)::int as deliveries, sum(driver_earning) as earned
                   from d group by 1) x), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- -----------------------------------------------------------------------------
-- Permisos de ejecución
-- -----------------------------------------------------------------------------
revoke execute on all functions in schema public from public;

grant execute on function
  public.auth_role(), public.auth_business_id(), public.is_admin(),
  public.is_business_member(uuid), public.is_business_owner(uuid), public.is_driver()
  to anon, authenticated;

-- Abiertas a invitados
grant execute on function public.place_order(uuid, jsonb, jsonb, jsonb, text) to anon, authenticated;
grant execute on function public.get_order_tracking(text, uuid) to anon, authenticated;
grant execute on function public.submit_review(text, uuid, int, int, text) to anon, authenticated;

-- Solo usuarios con sesión (cada función valida el rol internamente)
grant execute on function public.set_order_status(uuid, public.order_status, text, int) to authenticated;
grant execute on function public.set_payment_verified(uuid, boolean) to authenticated;
grant execute on function public.accept_order_as_driver(uuid) to authenticated;
grant execute on function public.set_delivery_photo(uuid, text) to authenticated;
grant execute on function public.set_driver_online(boolean) to authenticated;
grant execute on function public.driver_heartbeat(double precision, double precision) to authenticated;
grant execute on function public.business_metrics(uuid, timestamptz, timestamptz) to authenticated;
grant execute on function public.driver_earnings(uuid, timestamptz, timestamptz) to authenticated;
