-- PASO 6 · Cuentas de clientes (Fase 8): para pedir hace falta cuenta + foto de la cédula.
-- Se puede ejecutar varias veces. (Si usas 1-esquema-completo.sql en una base nueva ya viene incluido.)
-- ⚠ Desde que lo ejecutes, nadie puede pedir sin cuenta: publica antes la versión nueva de la web.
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

-- Comprobación: las 4 deben salir true
select to_regclass('public.customer_addresses') is not null as direcciones,
       exists (select 1 from storage.buckets where id = 'kyc-documents' and not public) as bucket_cedulas_privado,
       not has_function_privilege('anon', 'public.place_order(uuid, jsonb, jsonb, jsonb, text)', 'execute') as sin_sesion_no_pide,
       exists (select 1 from pg_proc where proname = '_place_order_core') as precios_en_servidor;
