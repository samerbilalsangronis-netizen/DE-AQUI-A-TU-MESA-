-- PASO 1 · Esquema completo (SOLO en una base nueva, vacía).
-- Si el PASO 0 dice que ya tienes algunas partes, NO uses este archivo: ejecuta solo los
-- archivos de supabase/migrations que falten, en orden.
-- Generado por "npm run sql:web" a partir de supabase/migrations (no editar a mano).

-- ===================== 20261211000001_schema.sql =====================
-- =============================================================================
-- De Aquí a Tu Mesa — Esquema base
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
create type public.user_role as enum ('customer', 'business_owner', 'business_staff', 'driver', 'admin');

create type public.order_status as enum (
  'pending',          -- Recibido, esperando que el negocio acepte
  'accepted',         -- Aceptado por el negocio
  'preparing',        -- En preparación
  'ready_for_pickup', -- Listo para retirar
  'picked_up',        -- En camino (el repartidor lo recogió)
  'delivered',        -- Entregado
  'rejected',         -- Rechazado por el negocio
  'cancelled'         -- Cancelado
);

create type public.payment_method as enum ('efectivo_cop', 'pago_movil', 'zelle', 'binance', 'efectivo_usd', 'efectivo_bs');

create type public.image_status as enum ('pending', 'prompt_ready', 'uploaded');

-- -----------------------------------------------------------------------------
-- Utilidad: updated_at automático
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Configuración global de la plataforma (una sola fila)
-- -----------------------------------------------------------------------------
create table public.app_settings (
  id                        boolean primary key default true check (id), -- garantiza fila única
  dispatch_on               public.order_status not null default 'accepted'
                              check (dispatch_on in ('accepted', 'ready_for_pickup')),
  dispatch_timeout_minutes  int not null default 3 check (dispatch_timeout_minutes between 1 and 60),
  driver_fee_percent        numeric(5,2) not null default 100 check (driver_fee_percent between 0 and 100),
  currency                  text not null default 'COP', -- moneda de precios y totales
  exchange_rates            jsonb not null default '{}'::jsonb, -- {"usd": COP por 1 USD, "bs": COP por 1 Bs} para mostrar equivalentes
  support_phone             text,
  updated_at                timestamptz not null default now()
);
insert into public.app_settings (id) values (true);

create trigger app_settings_updated_at before update on public.app_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Negocios
-- -----------------------------------------------------------------------------
create table public.businesses (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name              text not null,
  tagline           text,
  brand_phrase      text,
  brand_highlight   text,           -- palabra de la frase que se resalta (ej. "hazaña")
  category          text not null,  -- hamburguesas, pizza, arabe, postres, criolla, pollo, bebidas...
  description       text,
  logo_url          text,
  cover_url         text,
  theme             jsonb not null default '{"primary":"#E4572E","secondary":"#F6F1E7","accent":"#F2B705","background":"#0F0D0B","text":"#F6F1E7"}'::jsonb,
  phone             text,
  whatsapp          text,
  address           text,
  is_open           boolean not null default false,
  is_active         boolean not null default true, -- el admin puede ocultar un negocio
  opening_hours     jsonb not null default '{}'::jsonb, -- {"mon":[["11:00","22:00"]], ...}
  avg_prep_minutes  int not null default 20 check (avg_prep_minutes between 1 and 240),
  min_order         numeric(10,2) not null default 0 check (min_order >= 0),
  payment_info      jsonb not null default '{}'::jsonb, -- datos de pago móvil / Zelle / Binance
  accepted_payment_methods public.payment_method[] not null
                      default array['efectivo_cop','pago_movil','zelle','binance','efectivo_usd','efectivo_bs']::public.payment_method[],
  commission_percent numeric(5,2) not null default 0 check (commission_percent between 0 and 100),
  monthly_fee       numeric(10,2) not null default 0,
  rating            numeric(3,2) not null default 0,
  rating_count      int not null default 0,
  sort_order        int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create trigger businesses_updated_at before update on public.businesses
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Perfiles (1:1 con auth.users)
-- -----------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  full_name    text,
  phone        text,
  role         public.user_role not null default 'customer',
  business_id  uuid references public.businesses (id) on delete set null,
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint business_roles_need_business check (
    (role in ('business_owner', 'business_staff')) = (business_id is not null)
  )
);
create index profiles_business_id_idx on public.profiles (business_id);
create index profiles_role_idx on public.profiles (role);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Menú
-- -----------------------------------------------------------------------------
create table public.categories (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses (id) on delete cascade,
  name         text not null,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);
create index categories_business_idx on public.categories (business_id, sort_order);

create table public.products (
  id                 uuid primary key default gen_random_uuid(),
  business_id        uuid not null references public.businesses (id) on delete cascade,
  category_id        uuid references public.categories (id) on delete set null,
  name               text not null,
  slug               text not null,
  description        text,
  product_type       text, -- "burger", "pizza", "shawarma"... (lo usa el generador de prompts)
  price              numeric(12,2) not null check (price >= 0),
  image_url          text,
  image_cutout_url   text,  -- PNG sin fondo para el hero
  floating_elements  jsonb not null default '[]'::jsonb, -- [{"key":"lettuce","label":"Lechuga","image_url":null}]
  bg_color           text not null default '#E4572E' check (bg_color ~ '^#[0-9A-Fa-f]{6}$'),
  is_featured        boolean not null default false,
  is_available       boolean not null default true,
  sort_order         int not null default 0,
  image_prompt       text,
  image_status       public.image_status not null default 'pending',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (business_id, slug)
);
create index products_business_idx on public.products (business_id, sort_order);
create index products_category_idx on public.products (category_id);
create index products_featured_idx on public.products (business_id) where is_featured;
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

create table public.product_options (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products (id) on delete cascade,
  group_name   text not null,                -- "Tamaño", "Extras", "Quitar"
  name         text not null,                -- "Doble carne", "Sin cebolla"
  extra_price  numeric(10,2) not null default 0 check (extra_price >= 0),
  is_required  boolean not null default false, -- el grupo es obligatorio
  max_select   int not null default 1 check (max_select >= 1), -- máx. opciones del grupo
  sort_order   int not null default 0
);
create index product_options_product_idx on public.product_options (product_id, sort_order);

-- -----------------------------------------------------------------------------
-- Zonas de envío (sectores de La Grita)
-- -----------------------------------------------------------------------------
create table public.zones (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,
  delivery_fee  numeric(10,2) not null check (delivery_fee >= 0),
  eta_minutes   int not null default 15,
  is_active     boolean not null default true,
  sort_order    int not null default 0
);

-- -----------------------------------------------------------------------------
-- Repartidores
-- -----------------------------------------------------------------------------
create table public.drivers (
  id            uuid primary key references public.profiles (id) on delete cascade,
  vehicle       text,
  plate         text,
  is_active     boolean not null default true, -- el admin puede suspender
  is_online     boolean not null default false,
  last_seen_at  timestamptz,
  current_lat   double precision,
  current_lng   double precision,
  created_at    timestamptz not null default now()
);
create index drivers_online_idx on public.drivers (is_online) where is_online;

-- -----------------------------------------------------------------------------
-- Pedidos
-- -----------------------------------------------------------------------------
create sequence public.order_code_seq start 1;

create table public.orders (
  id                 uuid primary key default gen_random_uuid(),
  code               text not null unique,  -- DAM-0427
  tracking_token     uuid not null default gen_random_uuid(), -- permite seguir el pedido sin cuenta
  business_id        uuid not null references public.businesses (id) on delete restrict,
  customer_id        uuid references public.profiles (id) on delete set null,
  customer_name      text not null,
  customer_phone     text not null,
  address            text not null,
  address_reference  text,
  zone_id            uuid references public.zones (id) on delete set null,
  lat                double precision,
  lng                double precision,
  status             public.order_status not null default 'pending',
  payment_method     public.payment_method not null,
  payment_proof_url  text,
  payment_verified   boolean not null default false,
  cash_change_for    numeric(10,2),  -- "¿con cuánto pagas?"
  subtotal           numeric(10,2) not null check (subtotal >= 0),
  delivery_fee       numeric(10,2) not null default 0 check (delivery_fee >= 0),
  total              numeric(10,2) not null check (total >= 0),
  notes              text,
  prep_eta_minutes   int,               -- tiempo estimado que indicó el negocio al aceptar
  driver_id          uuid references public.drivers (id) on delete set null,
  driver_earning     numeric(10,2),
  delivery_photo_url text,
  dispatch_attempts  int not null default 0,
  last_dispatched_at timestamptz,
  created_at         timestamptz not null default now(),
  accepted_at        timestamptz,
  preparing_at       timestamptz,
  ready_at           timestamptz,
  driver_assigned_at timestamptz,
  picked_up_at       timestamptz,
  delivered_at       timestamptz,
  rejected_at        timestamptz,
  cancelled_at       timestamptz,
  cancel_reason      text,
  updated_at         timestamptz not null default now()
);
create index orders_business_created_idx on public.orders (business_id, created_at desc);
create index orders_status_idx on public.orders (status);
create index orders_driver_idx on public.orders (driver_id, created_at desc);
create index orders_customer_idx on public.orders (customer_id, created_at desc);
create index orders_unassigned_idx on public.orders (status) where driver_id is null;

create table public.order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders (id) on delete cascade,
  product_id     uuid references public.products (id) on delete set null,
  name_snapshot  text not null,
  unit_price     numeric(10,2) not null check (unit_price >= 0), -- precio base + extras
  quantity       int not null check (quantity between 1 and 99),
  options        jsonb not null default '[]'::jsonb, -- [{"id":..,"group":"Extras","name":"Doble carne","extra_price":2.5}]
  notes          text
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);

create table public.order_events (
  id           bigint generated always as identity primary key,
  order_id     uuid not null references public.orders (id) on delete cascade,
  actor_id     uuid references auth.users (id) on delete set null,
  from_status  public.order_status,
  to_status    public.order_status not null,
  note         text,
  created_at   timestamptz not null default now()
);
create index order_events_order_idx on public.order_events (order_id, created_at);

-- -----------------------------------------------------------------------------
-- Push y reseñas
-- -----------------------------------------------------------------------------
create table public.push_subscriptions (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid references public.profiles (id) on delete cascade,
  order_id      uuid references public.orders (id) on delete cascade, -- clientes invitados
  endpoint      text not null unique,
  keys          jsonb not null, -- {"p256dh": "...", "auth": "..."}
  user_agent    text,
  created_at    timestamptz not null default now(),
  constraint push_owner check (profile_id is not null or order_id is not null)
);
create index push_subscriptions_profile_idx on public.push_subscriptions (profile_id);

create table public.reviews (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid not null unique references public.orders (id) on delete cascade,
  business_rating  int check (business_rating between 1 and 5),
  driver_rating    int check (driver_rating between 1 and 5),
  comment          text,
  created_at       timestamptz not null default now()
);


-- ===================== 20261211000002_functions.sql =====================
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


-- ===================== 20261211000003_rls.sql =====================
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


-- ===================== 20261211000004_storage.sql =====================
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


-- ===================== 20261212000001_staff_product_guard.sql =====================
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


-- ===================== 20261213000001_driver_panel.sql =====================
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


-- ===================== 20261214000001_push.sql =====================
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


-- ===================== 20261215000001_api_grants.sql =====================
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


-- ===================== 20261217000001_customer_accounts.sql =====================
-- =============================================================================
-- Fase 8 · Cuentas de clientes
--   · Para pedir hace falta sesión, cuenta no bloqueada y la foto de la cédula (KYC).
--   · La foto va a un bucket privado que solo lee el administrador.
--   · Una cédula = una cuenta.
--   · Direcciones guardadas por cliente.
--   · Admin: lista de clientes, revisar cédula, bloquear.
-- Se puede ejecutar más de una vez.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Perfil: KYC y bloqueo
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.kyc_status as enum ('none', 'pending', 'verified', 'rejected');
exception when duplicate_object then null; end $$;

alter table public.profiles
  add column if not exists kyc_status        public.kyc_status not null default 'none',
  add column if not exists id_number         text,
  add column if not exists kyc_document_path text,
  add column if not exists kyc_submitted_at  timestamptz,
  add column if not exists kyc_reviewed_at   timestamptz,
  add column if not exists kyc_reviewed_by   uuid references public.profiles (id) on delete set null,
  add column if not exists kyc_note          text,
  add column if not exists blocked_at        timestamptz,
  add column if not exists blocked_reason    text;

do $$ begin
  alter table public.profiles add constraint profiles_id_number_format check (id_number ~ '^[VE][0-9]{6,9}$');
exception when duplicate_object then null; end $$;
create unique index if not exists profiles_id_number_key on public.profiles (id_number) where id_number is not null;
create index if not exists profiles_kyc_status_idx on public.profiles (kyc_status) where role = 'customer';

-- Cuándo puede pedir un cliente:
--   'upload'   → apenas sube la foto (el admin la revisa después y puede rechazarla o bloquear)
--   'approved' → solo cuando el admin la aprueba
alter table public.app_settings
  add column if not exists kyc_mode text not null default 'upload';
do $$ begin
  alter table public.app_settings add constraint app_settings_kyc_mode check (kyc_mode in ('upload', 'approved'));
exception when duplicate_object then null; end $$;

-- Un usuario no-admin no puede cambiarse el rol, el negocio, el KYC ni el bloqueo.
-- (submit_kyc los cambia marcando dam.kyc_rpc durante su transacción.)
create or replace function public.guard_profile_update()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role or new.business_id is distinct from old.business_id then
      raise exception 'DAM_FORBIDDEN: No puedes cambiar tu rol ni tu negocio';
    end if;
    if coalesce(current_setting('dam.kyc_rpc', true), '') <> '1' and (
         new.kyc_status is distinct from old.kyc_status
      or new.id_number is distinct from old.id_number
      or new.kyc_document_path is distinct from old.kyc_document_path
      or new.kyc_submitted_at is distinct from old.kyc_submitted_at
      or new.kyc_reviewed_at is distinct from old.kyc_reviewed_at
      or new.kyc_reviewed_by is distinct from old.kyc_reviewed_by
      or new.kyc_note is distinct from old.kyc_note
      or new.blocked_at is distinct from old.blocked_at
      or new.blocked_reason is distinct from old.blocked_reason) then
      raise exception 'DAM_FORBIDDEN: Ese dato solo lo cambia la verificación o el administrador';
    end if;
  end if;
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Bucket privado de cédulas: <user_id>/<uuid>.<ext>
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kyc-documents', 'kyc-documents', false, 8388608, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "kyc_owner_upload" on storage.objects;
create policy "kyc_owner_upload" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'kyc-documents'
    and (storage.foldername(objects.name))[1] = auth.uid()::text
  );
drop policy if exists "kyc_admin_read" on storage.objects;
create policy "kyc_admin_read" on storage.objects for select
  using (bucket_id = 'kyc-documents' and public.is_admin());
drop policy if exists "kyc_admin_delete" on storage.objects;
create policy "kyc_admin_delete" on storage.objects for delete
  using (bucket_id = 'kyc-documents' and public.is_admin());

-- Comprobantes de pago: ahora solo con sesión
drop policy if exists "proofs_anyone_upload" on storage.objects;
drop policy if exists "proofs_customer_upload" on storage.objects;
create policy "proofs_customer_upload" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'payment-proofs'
    and exists (select 1 from public.businesses b where b.id = public.path_uuid(objects.name, 1) and b.is_active)
  );

-- -----------------------------------------------------------------------------
-- RPC: el cliente envía su cédula (número + foto ya subida)
-- -----------------------------------------------------------------------------
create or replace function public.normalize_id_number(p text)
returns text
language sql immutable
as $$
  select case
    when p is null then null
    when upper(regexp_replace(p, '[^0-9A-Za-z]', '', 'g')) ~ '^[VE][0-9]{6,9}$'
      then upper(regexp_replace(p, '[^0-9A-Za-z]', '', 'g'))
    when regexp_replace(p, '\D', '', 'g') ~ '^[0-9]{6,9}$'
      then 'V' || regexp_replace(p, '\D', '', 'g')
    else null
  end
$$;

create or replace function public.submit_kyc(p_id_number text, p_document_path text)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id  text := public.normalize_id_number(p_id_number);
  v_me  public.profiles%rowtype;
begin
  if v_uid is null then
    raise exception 'DAM_AUTH_REQUIRED: Inicia sesión para verificar tu cuenta';
  end if;
  select * into v_me from public.profiles where id = v_uid;
  if not found then
    raise exception 'DAM_AUTH_REQUIRED: Inicia sesión para verificar tu cuenta';
  end if;
  if v_me.blocked_at is not null then
    raise exception 'DAM_ACCOUNT_BLOCKED: Tu cuenta está bloqueada. Escríbenos por WhatsApp.';
  end if;
  if v_me.kyc_status = 'verified' then
    raise exception 'DAM_KYC_DONE: Tu cédula ya está verificada';
  end if;
  if v_id is null then
    raise exception 'DAM_INVALID_ID: Escribe tu cédula, por ejemplo V-12345678';
  end if;
  if p_document_path is null or p_document_path !~ ('^' || v_uid::text || '/[^/]+$') then
    raise exception 'DAM_INVALID_DOCUMENT: Sube la foto de tu cédula';
  end if;
  if not exists (select 1 from storage.objects where bucket_id = 'kyc-documents' and name = p_document_path) then
    raise exception 'DAM_INVALID_DOCUMENT: Sube la foto de tu cédula';
  end if;
  if exists (select 1 from public.profiles where id_number = v_id and id <> v_uid) then
    raise exception 'DAM_ID_TAKEN: Esa cédula ya está registrada en otra cuenta. Si es tuya, escríbenos por WhatsApp.';
  end if;

  perform set_config('dam.kyc_rpc', '1', true);
  update public.profiles
     set id_number = v_id,
         kyc_document_path = p_document_path,
         kyc_status = 'pending',
         kyc_submitted_at = now(),
         kyc_reviewed_at = null,
         kyc_reviewed_by = null,
         kyc_note = null
   where id = v_uid;
  perform set_config('dam.kyc_rpc', '', true);

  return jsonb_build_object('kyc_status', 'pending', 'id_number', v_id);
end;
$$;

-- -----------------------------------------------------------------------------
-- RPC admin: revisar cédula, bloquear, listar clientes
-- -----------------------------------------------------------------------------
create or replace function public.review_kyc(p_profile_id uuid, p_approve boolean, p_note text default null)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'DAM_FORBIDDEN: Solo el administrador';
  end if;
  update public.profiles
     set kyc_status = case when p_approve then 'verified'::public.kyc_status else 'rejected'::public.kyc_status end,
         kyc_reviewed_at = now(),
         kyc_reviewed_by = auth.uid(),
         kyc_note = left(nullif(trim(p_note), ''), 300)
   where id = p_profile_id and kyc_status <> 'none';
  if not found then
    raise exception 'DAM_NOT_FOUND: Ese cliente no ha enviado su cédula';
  end if;
end;
$$;

create or replace function public.set_customer_blocked(p_profile_id uuid, p_blocked boolean, p_reason text default null)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'DAM_FORBIDDEN: Solo el administrador';
  end if;
  if p_profile_id = auth.uid() then
    raise exception 'DAM_FORBIDDEN: No puedes bloquear tu propia cuenta';
  end if;
  update public.profiles
     set blocked_at = case when p_blocked then coalesce(blocked_at, now()) end,
         blocked_reason = case when p_blocked then left(nullif(trim(p_reason), ''), 300) end
   where id = p_profile_id and role = 'customer';
  if not found then
    raise exception 'DAM_NOT_FOUND: Cliente no encontrado';
  end if;
end;
$$;

create or replace function public.admin_list_customers(p_search text default null, p_kyc text default null)
returns table (
  id uuid, full_name text, phone text, email text, id_number text,
  kyc_status public.kyc_status, kyc_submitted_at timestamptz, kyc_document_path text, kyc_note text,
  blocked_at timestamptz, blocked_reason text, created_at timestamptz,
  orders_count bigint, orders_total numeric, last_order_at timestamptz
)
language plpgsql stable security definer set search_path = public
as $$
declare
  v_q text := nullif(trim(p_search), '');
begin
  if not public.is_admin() then
    raise exception 'DAM_FORBIDDEN: Solo el administrador';
  end if;
  return query
  select p.id, p.full_name, p.phone, u.email::text, p.id_number,
         p.kyc_status, p.kyc_submitted_at, p.kyc_document_path, p.kyc_note,
         p.blocked_at, p.blocked_reason, p.created_at,
         count(o.id), coalesce(sum(o.total) filter (where o.status = 'delivered'), 0), max(o.created_at)
    from public.profiles p
    join auth.users u on u.id = p.id
    left join public.orders o on o.customer_id = p.id
   where p.role = 'customer'
     and (p_kyc is null or p_kyc = '' or
          (p_kyc = 'blocked' and p.blocked_at is not null) or
          (p_kyc <> 'blocked' and p.kyc_status::text = p_kyc))
     and (v_q is null or
          p.full_name ilike '%' || v_q || '%' or p.phone ilike '%' || v_q || '%' or
          u.email ilike '%' || v_q || '%' or p.id_number ilike '%' || v_q || '%')
   group by p.id, u.email
   order by (p.kyc_status = 'pending') desc, p.kyc_submitted_at desc nulls last, p.created_at desc
   limit 300;
end;
$$;

-- -----------------------------------------------------------------------------
-- Direcciones guardadas
-- -----------------------------------------------------------------------------
create table if not exists public.customer_addresses (
  id                uuid primary key default gen_random_uuid(),
  profile_id        uuid not null references public.profiles (id) on delete cascade,
  label             text not null default 'Casa' check (length(label) between 1 and 40),
  address           text not null check (length(address) between 3 and 300),
  address_reference text check (length(address_reference) <= 300),
  zone_id           uuid references public.zones (id) on delete set null,
  lat               double precision,
  lng               double precision,
  created_at        timestamptz not null default now()
);
create index if not exists customer_addresses_profile_idx on public.customer_addresses (profile_id, created_at desc);
alter table public.customer_addresses enable row level security;

drop policy if exists "addresses_own" on public.customer_addresses;
create policy "addresses_own" on public.customer_addresses for all
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());
drop policy if exists "addresses_admin_read" on public.customer_addresses;
create policy "addresses_admin_read" on public.customer_addresses for select using (public.is_admin());

create or replace function public.limit_customer_addresses()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if (select count(*) from public.customer_addresses where profile_id = new.profile_id) >= 8 then
    raise exception 'DAM_TOO_MANY_ADDRESSES: Puedes guardar hasta 8 direcciones';
  end if;
  return new;
end;
$$;
drop trigger if exists customer_addresses_limit on public.customer_addresses;
create trigger customer_addresses_limit before insert on public.customer_addresses
  for each row execute function public.limit_customer_addresses();

grant select, insert, update, delete on public.customer_addresses to authenticated;
grant all on public.customer_addresses to service_role;

-- -----------------------------------------------------------------------------
-- Pasar a la cuenta los pedidos hechos antes en este teléfono (código + token)
-- -----------------------------------------------------------------------------
create or replace function public.claim_orders(p_orders jsonb)
returns int
language plpgsql security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_n   int;
begin
  if v_uid is null then
    raise exception 'DAM_AUTH_REQUIRED: Inicia sesión';
  end if;
  if p_orders is null or jsonb_typeof(p_orders) <> 'array' or jsonb_array_length(p_orders) > 50 then
    return 0;
  end if;
  update public.orders o
     set customer_id = v_uid
    from jsonb_array_elements(p_orders) x
   where o.customer_id is null
     and o.code = upper(trim(x ->> 'code'))
     and o.tracking_token::text = (x ->> 'token');
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

-- -----------------------------------------------------------------------------
-- place_order: ahora exige sesión, cuenta activa y cédula enviada (o aprobada).
-- La lógica de precios sigue en _place_order_core (la de 20261211000002).
-- -----------------------------------------------------------------------------
do $$ begin
  if exists (select 1 from pg_proc where proname = 'place_order' and pronamespace = 'public'::regnamespace)
     and not exists (select 1 from pg_proc where proname = '_place_order_core' and pronamespace = 'public'::regnamespace) then
    alter function public.place_order(uuid, jsonb, jsonb, jsonb, text) rename to _place_order_core;
  end if;
end $$;
revoke all on function public._place_order_core(uuid, jsonb, jsonb, jsonb, text) from public, anon, authenticated;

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
  v_uid  uuid := auth.uid();
  v_me   public.profiles%rowtype;
  v_mode text;
begin
  if v_uid is null then
    raise exception 'DAM_AUTH_REQUIRED: Inicia sesión o crea tu cuenta para pedir';
  end if;
  select * into v_me from public.profiles where id = v_uid;
  if not found then
    raise exception 'DAM_AUTH_REQUIRED: Inicia sesión o crea tu cuenta para pedir';
  end if;
  if v_me.blocked_at is not null then
    raise exception 'DAM_ACCOUNT_BLOCKED: Tu cuenta está bloqueada. Escríbenos por WhatsApp.';
  end if;

  if v_me.role <> 'admin' then
    select kyc_mode into v_mode from public.app_settings where id;
    if v_me.kyc_status in ('none', 'rejected') then
      raise exception 'DAM_KYC_REQUIRED: Sube la foto de tu cédula para poder pedir';
    end if;
    if coalesce(v_mode, 'upload') = 'approved' and v_me.kyc_status <> 'verified' then
      raise exception 'DAM_KYC_PENDING: Estamos revisando tu cédula. Te avisamos apenas esté lista.';
    end if;
  end if;

  -- Freno a pedidos en ráfaga (bots o errores): máx. 5 en 10 minutos
  if (select count(*) from public.orders
       where customer_id = v_uid and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'DAM_TOO_MANY_ORDERS: Hiciste muchos pedidos seguidos. Espera unos minutos.';
  end if;

  return public._place_order_core(p_business_id, p_customer, p_payment, p_items, p_notes);
end;
$$;

revoke all on function public.place_order(uuid, jsonb, jsonb, jsonb, text) from public, anon;
grant execute on function public.place_order(uuid, jsonb, jsonb, jsonb, text) to authenticated;
revoke all on function public.submit_kyc(text, text) from public, anon;
grant execute on function public.submit_kyc(text, text) to authenticated;
revoke all on function public.claim_orders(jsonb) from public, anon;
grant execute on function public.claim_orders(jsonb) to authenticated;
revoke all on function public.review_kyc(uuid, boolean, text) from public, anon;
grant execute on function public.review_kyc(uuid, boolean, text) to authenticated;
revoke all on function public.set_customer_blocked(uuid, boolean, text) from public, anon;
grant execute on function public.set_customer_blocked(uuid, boolean, text) to authenticated;
revoke all on function public.admin_list_customers(text, text) from public, anon;
grant execute on function public.admin_list_customers(text, text) to authenticated;
grant execute on function public.normalize_id_number(text) to anon, authenticated;


-- ===================== 20261221000001_image_cleanup.sql =====================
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
