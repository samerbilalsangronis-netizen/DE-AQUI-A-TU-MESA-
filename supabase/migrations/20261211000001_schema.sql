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
