-- =============================================================================
-- Pruebas de RLS y RPC (se ejecutan con run.sh sobre un Postgres temporal)
-- =============================================================================
\set ON_ERROR_STOP 1

create or replace function public.t_assert(cond boolean, msg text) returns void language plpgsql as $$
begin
  if cond is distinct from true then raise exception 'FALLO: %', msg; end if;
  raise notice 'ok  %', msg;
end $$;

create or replace function public.t_expect_error(stmt text, pattern text, msg text) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    if sqlerrm ~ pattern then
      raise notice 'ok  % (%)', msg, sqlerrm;
      return;
    end if;
    raise exception 'FALLO: % — error inesperado: %', msg, sqlerrm;
  end;
  raise exception 'FALLO: % — se esperaba un error', msg;
end $$;
grant execute on function public.t_assert(boolean, text), public.t_expect_error(text, text, text) to anon, authenticated;

-- Tabla scratch para pasar valores entre roles
create table public.t_vars (k text primary key, v text);
grant select, insert, update on public.t_vars to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Usuarios de prueba
-- -----------------------------------------------------------------------------
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-000000000001', 'admin@t', '{}'),
  ('00000000-0000-4000-8000-0000000000a1', 'ownerA@t', '{"full_name":"Dueño Épico"}'),
  ('00000000-0000-4000-8000-0000000000a2', 'staffA@t', '{}'),
  ('00000000-0000-4000-8000-0000000000b1', 'ownerB@t', '{}'),
  ('00000000-0000-4000-8000-0000000000d1', 'd1@t', '{"full_name":"Repartidor 1","phone":"04140000001"}'),
  ('00000000-0000-4000-8000-0000000000d2', 'd2@t', '{}'),
  ('00000000-0000-4000-8000-0000000000d3', 'd3@t', '{}'),
  ('00000000-0000-4000-8000-0000000000c1', 'c1@t', '{}'),
  ('00000000-0000-4000-8000-0000000000c2', 'c2@t', '{"full_name":"Cliente Verificado","phone":"04147654321"}'),
  ('00000000-0000-4000-8000-0000000000c3', 'c3@t', '{"full_name":"Cliente Nuevo","phone":"04141110000"}'),
  ('00000000-0000-4000-8000-0000000000e1', 'evil@t', '{"role":"admin"}');

update public.profiles set role = 'admin' where id = '00000000-0000-4000-8000-000000000001';
update public.profiles set role = 'business_owner', business_id = (select id from businesses where slug = 'epico-burger') where id = '00000000-0000-4000-8000-0000000000a1';
update public.profiles set role = 'business_staff', business_id = (select id from businesses where slug = 'epico-burger') where id = '00000000-0000-4000-8000-0000000000a2';
update public.profiles set role = 'business_owner', business_id = (select id from businesses where slug = 'fatness') where id = '00000000-0000-4000-8000-0000000000b1';
-- Guerreros cerrado para probar DAM_BUSINESS_CLOSED
update public.businesses set is_open = false where slug = 'guerreros';
update public.profiles set kyc_status = 'verified', id_number = 'V20111222' where id = '00000000-0000-4000-8000-0000000000c2';
update public.profiles set role = 'driver' where id in ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000d3');
insert into public.drivers (id, vehicle, is_online) values
  ('00000000-0000-4000-8000-0000000000d1', 'Moto', true),
  ('00000000-0000-4000-8000-0000000000d2', 'Moto', true),
  ('00000000-0000-4000-8000-0000000000d3', 'Moto', true);

select t_assert((select count(*) from businesses) = 4, 'seed: 4 negocios reales');
select t_assert((select count(*) from products) > 40, 'seed: productos cargados');
select t_assert((select role from profiles where id = '00000000-0000-4000-8000-0000000000e1') = 'customer',
                'alta: el rol en metadata se ignora (sigue siendo customer)');

-- Datos para las pruebas
insert into t_vars values
  ('epico', (select id::text from businesses where slug = 'epico-burger')),
  ('zone_centro', (select id::text from zones where name = 'Centro')),
  ('p_epica', (select id::text from products where slug = 'nueva-york')),
  ('o_doble', (select o.id::text from product_options o join products p on p.id = o.product_id where p.slug = 'nueva-york' and o.name = 'Tocineta')),
  ('p_crujiente', (select id::text from products where slug = 'chicago'));

-- -----------------------------------------------------------------------------
-- 1. Cuentas de clientes: sin sesión no se pide; con sesión hace falta la cédula
-- -----------------------------------------------------------------------------
set role anon;
select set_config('request.jwt.claim.sub', '', false);

select t_assert((select count(*) from businesses) = 4, 'anon: ve el catálogo');
select t_assert((select count(*) from orders) = 0, 'anon: no ve pedidos');
select t_expect_error($$
  select place_order((select v::uuid from t_vars where k = 'epico'),
    jsonb_build_object('name','A','phone','04141234567','address','x','zone_id',(select v from t_vars where k='zone_centro')),
    '{"method":"efectivo_usd"}',
    jsonb_build_array(jsonb_build_object('product_id',(select v from t_vars where k='p_epica'),'quantity',1)))
$$, 'permission denied', 'cuentas: sin sesión no se puede pedir');
select t_expect_error($$ insert into storage.objects (bucket_id, name) values ('payment-proofs', (select v from t_vars where k='epico') || '/x.jpg') $$,
  'row-level security', 'cuentas: sin sesión no se suben comprobantes');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000c3', false); -- cliente nuevo
select t_expect_error($$
  select place_order((select v::uuid from t_vars where k = 'epico'),
    jsonb_build_object('name','A','phone','04141234567','address','x','zone_id',(select v from t_vars where k='zone_centro')),
    '{"method":"efectivo_usd"}',
    jsonb_build_array(jsonb_build_object('product_id',(select v from t_vars where k='p_epica'),'quantity',1)))
$$, 'DAM_KYC_REQUIRED', 'cuentas: sin cédula no se puede pedir');
select t_expect_error($$ update profiles set kyc_status = 'verified' where id = auth.uid() $$, 'DAM_FORBIDDEN', 'kyc: el cliente no se autoverifica');
select t_expect_error($$ update profiles set blocked_at = null, id_number = 'V1234567' where id = auth.uid() $$, 'DAM_FORBIDDEN', 'kyc: el cliente no toca su cédula ni su bloqueo a mano');
select t_expect_error($$ insert into storage.objects (bucket_id, name) values ('kyc-documents', '00000000-0000-4000-8000-0000000000c2/x.jpg') $$,
  'row-level security', 'kyc: no se sube una cédula a la carpeta de otro');
insert into storage.objects (bucket_id, name) values ('kyc-documents', '00000000-0000-4000-8000-0000000000c3/cedula.jpg');
select t_assert((select count(*) from storage.objects where bucket_id = 'kyc-documents') = 0, 'kyc: el cliente no puede listar cédulas');
select t_expect_error($$ select submit_kyc('V-20.111.222', '00000000-0000-4000-8000-0000000000c3/cedula.jpg') $$, 'DAM_ID_TAKEN', 'kyc: una cédula = una cuenta');
select t_expect_error($$ select submit_kyc('abc', '00000000-0000-4000-8000-0000000000c3/cedula.jpg') $$, 'DAM_INVALID_ID', 'kyc: cédula con formato inválido');
select t_expect_error($$ select submit_kyc('V-15.000.111', '00000000-0000-4000-8000-0000000000c3/no-existe.jpg') $$, 'DAM_INVALID_DOCUMENT', 'kyc: la foto tiene que existir');
select t_assert(submit_kyc('15.000.111', '00000000-0000-4000-8000-0000000000c3/cedula.jpg') ->> 'id_number' = 'V15000111', 'kyc: envía cédula (se normaliza a V15000111)');
select t_assert((select kyc_status from profiles where id = auth.uid()) = 'pending', 'kyc: queda pendiente de revisión');
select t_expect_error($$ select review_kyc(auth.uid(), true) $$, 'DAM_FORBIDDEN', 'kyc: el cliente no se aprueba solo');
select t_expect_error($$ select * from admin_list_customers() $$, 'DAM_FORBIDDEN', 'kyc: el cliente no ve la lista de clientes');
insert into customer_addresses (profile_id, label, address) values (auth.uid(), 'Casa', 'Calle 3 con carrera 5');
select t_assert((select count(*) from customer_addresses) = 1, 'direcciones: guarda la suya');
select t_expect_error($$ insert into customer_addresses (profile_id, address) values ('00000000-0000-4000-8000-0000000000c2', 'Calle falsa') $$,
  'row-level security', 'direcciones: no guarda en la cuenta de otro');
reset role;
update app_settings set kyc_mode = 'approved';
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000c3', false);
select t_expect_error($$
  select place_order((select v::uuid from t_vars where k = 'epico'),
    jsonb_build_object('name','A','phone','04141234567','address','x','zone_id',(select v from t_vars where k='zone_centro')),
    '{"method":"efectivo_usd"}',
    jsonb_build_array(jsonb_build_object('product_id',(select v from t_vars where k='p_epica'),'quantity',1)))
$$, 'DAM_KYC_PENDING', 'kyc modo "aprobada": pendiente no puede pedir');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false); -- admin
select t_assert((select count(*) from admin_list_customers(null, 'pending')) = 1, 'admin: ve la cédula pendiente');
select t_assert((select email from admin_list_customers('15000111')) = 'c3@t', 'admin: busca por cédula y ve el correo');
select review_kyc('00000000-0000-4000-8000-0000000000c3', true);
select t_assert((select kyc_status from profiles where id = '00000000-0000-4000-8000-0000000000c3') = 'verified', 'admin: aprueba la cédula');
select set_customer_blocked('00000000-0000-4000-8000-0000000000c3', true, 'Pedidos falsos');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000c3', false);
select t_expect_error($$
  select place_order((select v::uuid from t_vars where k = 'epico'),
    jsonb_build_object('name','A','phone','04141234567','address','x','zone_id',(select v from t_vars where k='zone_centro')),
    '{"method":"efectivo_usd"}',
    jsonb_build_array(jsonb_build_object('product_id',(select v from t_vars where k='p_epica'),'quantity',1)))
$$, 'DAM_ACCOUNT_BLOCKED', 'bloqueo: cliente bloqueado no puede pedir');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select set_customer_blocked('00000000-0000-4000-8000-0000000000c3', false);
reset role;
update app_settings set kyc_mode = 'upload';

-- Cliente verificado crea un pedido
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000c2', false);
insert into t_vars
select 'order1', (place_order(
  (select v::uuid from t_vars where k = 'epico'),
  jsonb_build_object('name', 'María', 'phone', '0414-1234567', 'address', 'Calle 1 #2', 'zone_id', (select v from t_vars where k = 'zone_centro')),
  '{"method":"efectivo_cop","cash_change_for":100000}',
  jsonb_build_array(jsonb_build_object('product_id', (select v from t_vars where k = 'p_epica'), 'quantity', 2,
                                       'option_ids', jsonb_build_array((select v from t_vars where k = 'o_doble'))))
))::text;

select t_assert(((select v::jsonb from t_vars where k = 'order1') ->> 'total')::numeric = 89000,
                'place_order: total calculado en servidor (2 × (38.000 + 5.000 tocineta) + 3.000 envío = 89.000)');
select t_assert(((select v::jsonb from t_vars where k = 'order1') ->> 'code') ~ '^DAM-\d{4,}$', 'place_order: código DAM-XXXX');

select t_expect_error($$
  select place_order((select v::uuid from t_vars where k = 'epico'),
    jsonb_build_object('name','A','phone','04141234567','address','x','zone_id',(select v from t_vars where k='zone_centro')),
    '{"method":"efectivo_usd"}',
    jsonb_build_array(jsonb_build_object('product_id',(select v from t_vars where k='p_crujiente'),'quantity',1)))
$$, 'DAM_INVALID_OPTION', 'place_order: grupo obligatorio sin elegir');

select t_expect_error($$
  select place_order((select id from businesses where slug='guerreros'),
    jsonb_build_object('name','A','phone','04141234567','address','x','zone_id',(select v from t_vars where k='zone_centro')),
    '{"method":"efectivo_usd"}',
    jsonb_build_array(jsonb_build_object('product_id',(select id from products where slug='clasica' and business_id=(select id from businesses where slug='guerreros')),'quantity',1)))
$$, 'DAM_BUSINESS_CLOSED', 'place_order: negocio cerrado');

select t_expect_error($$
  select place_order((select v::uuid from t_vars where k = 'epico'),
    jsonb_build_object('name','A','phone','04141234567','address','x','zone_id',(select v from t_vars where k='zone_centro')),
    '{"method":"pago_movil"}',
    jsonb_build_array(jsonb_build_object('product_id',(select v from t_vars where k='p_epica'),'quantity',1)))
$$, 'DAM_PROOF_REQUIRED', 'place_order: pago móvil exige comprobante');

select t_expect_error($$
  select place_order((select v::uuid from t_vars where k = 'epico'),
    jsonb_build_object('name','A','phone','04141234567','address','x','zone_id',(select v from t_vars where k='zone_centro')),
    '{"method":"pago_movil","proof_url":"otro-negocio/x.jpg"}',
    jsonb_build_array(jsonb_build_object('product_id',(select v from t_vars where k='p_epica'),'quantity',1)))
$$, 'DAM_INVALID_PROOF', 'place_order: comprobante fuera de la carpeta del negocio');

select t_expect_error($$
  select place_order((select v::uuid from t_vars where k = 'epico'),
    jsonb_build_object('name','A','phone','04141234567','address','x','zone_id',(select v from t_vars where k='zone_centro')),
    '{"method":"efectivo_usd"}',
    jsonb_build_array(jsonb_build_object('product_id',(select id from products where slug='clasica' and business_id=(select id from businesses where slug='guerreros')),'quantity',1)))
$$, 'DAM_INVALID_PRODUCT', 'place_order: producto de otro negocio');

select t_expect_error($$ insert into orders (business_id, customer_name, customer_phone, address, payment_method, subtotal, total)
  values ((select v::uuid from t_vars where k='epico'), 'x', 'x', 'x', 'efectivo_usd', 0, 0) $$,
  'row-level security', 'anon: no puede insertar pedidos directamente');

-- Seguimiento
select t_assert(get_order_tracking((select v::jsonb ->> 'code' from t_vars where k = 'order1'),
                                   (select (v::jsonb ->> 'tracking_token')::uuid from t_vars where k = 'order1')) ->> 'status' = 'pending',
                'tracking: con token correcto ve el pedido');
select t_assert(get_order_tracking((select v::jsonb ->> 'code' from t_vars where k = 'order1')) ->> 'status' = 'pending',
                'tracking: el dueño de la cuenta ve su pedido sin token');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000c3', false);
select t_assert(get_order_tracking((select v::jsonb ->> 'code' from t_vars where k = 'order1'), gen_random_uuid()) is null,
                'tracking: otra cuenta con token incorrecto no ve nada');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000c2', false);

select t_assert((select customer_id from orders where id = (select (v::jsonb ->> 'id')::uuid from t_vars where k = 'order1')) = auth.uid(),
                'place_order: el pedido queda en la cuenta del cliente');

-- Storage: comprobantes
insert into storage.objects (bucket_id, name) values ('payment-proofs', (select v from t_vars where k='epico') || '/comprobante.jpg');
select t_assert(true, 'storage: el cliente sube comprobante a la carpeta del negocio');
select t_assert((select count(*) from storage.objects where bucket_id = 'payment-proofs') = 0, 'storage: el cliente no puede listar comprobantes');
select t_expect_error($$ insert into storage.objects (bucket_id, name) values ('payment-proofs', 'no-es-uuid/x.jpg') $$,
  'row-level security', 'storage: comprobante en carpeta inválida');
reset role;

-- -----------------------------------------------------------------------------
-- 2. Aislamiento entre negocios
-- -----------------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000b1', false); -- dueño Fatness
select t_assert((select count(*) from orders) = 0, 'RLS: Fatness NO ve pedidos de Épico');
select t_assert((select count(*) from order_items) = 0, 'RLS: Fatness NO ve ítems de Épico');
select t_assert((select count(*) from storage.objects where bucket_id = 'payment-proofs') = 0, 'RLS: Fatness NO ve comprobantes de Épico');
select t_expect_error($$ select set_order_status((select (v::jsonb->>'id')::uuid from t_vars where k='order1'), 'accepted') $$,
  'DAM_FORBIDDEN', 'RPC: Fatness no puede aceptar pedidos de Épico');
select t_expect_error($$ select business_metrics((select v::uuid from t_vars where k='epico'), now() - interval '1 day', now() + interval '1 day') $$,
  'DAM_FORBIDDEN', 'RPC: Fatness no ve métricas de Épico');
update businesses set is_open = false where slug = 'epico-burger';
select t_assert((select is_open from businesses where slug = 'epico-burger'), 'RLS: Fatness no puede cerrar Épico (update sin efecto)');
select t_expect_error($$ insert into products (business_id, name, slug, price) values ((select v::uuid from t_vars where k='epico'), 'X', 'x', 1) $$,
  'row-level security', 'RLS: Fatness no puede crear productos en Épico');

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', false); -- dueño Épico
select t_assert((select count(*) from orders) = 1, 'RLS: Épico ve su pedido');
select t_assert((select count(*) from storage.objects where bucket_id = 'payment-proofs') = 1, 'RLS: Épico ve sus comprobantes');
update businesses set is_open = true, avg_prep_minutes = 17 where slug = 'epico-burger';
select t_assert((select avg_prep_minutes from businesses where slug = 'epico-burger') = 17, 'dueño: edita ajustes de su negocio');
select t_expect_error($$ update businesses set slug = 'hack' where slug = 'epico-burger' $$, 'DAM_FORBIDDEN', 'dueño: no puede cambiar el slug');
select t_expect_error($$ update profiles set role = 'admin' where id = auth.uid() $$, 'DAM_FORBIDDEN', 'dueño: no puede subirse a admin');
update orders set total = 0;
select t_assert((select total from orders limit 1) = 89000, 'dueño: no puede actualizar pedidos directamente (solo vía RPC)');
reset role;

-- -----------------------------------------------------------------------------
-- 3. Flujo de cocina (staff) y transiciones
-- -----------------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a2', false); -- staff Épico
select t_expect_error($$ select set_order_status((select (v::jsonb->>'id')::uuid from t_vars where k='order1'), 'delivered') $$,
  'DAM_INVALID_TRANSITION', 'cocina: no puede saltar de pending a delivered');
select t_expect_error($$ select set_order_status((select (v::jsonb->>'id')::uuid from t_vars where k='order1'), 'rejected') $$,
  'DAM_REASON_REQUIRED', 'cocina: rechazar exige motivo');
select t_assert((set_order_status((select (v::jsonb->>'id')::uuid from t_vars where k='order1'), 'accepted', null, 15)).status = 'accepted',
  'cocina: acepta el pedido con 15 min');
select t_assert((select prep_eta_minutes = 15 and accepted_at is not null from orders), 'cocina: guarda ETA y accepted_at');
select t_assert((set_payment_verified((select (v::jsonb->>'id')::uuid from t_vars where k='order1'))).payment_verified, 'cocina: marca pago verificado');
reset role;

-- -----------------------------------------------------------------------------
-- 4. Repartidores: "el primero que acepta, se lo lleva"
-- -----------------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d2', false);
select t_assert((select count(*) from orders) = 1, 'repartidor 2: ve el pedido disponible');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d1', false);
select t_assert((accept_order_as_driver((select (v::jsonb->>'id')::uuid from t_vars where k='order1'))).driver_id = auth.uid(),
  'repartidor 1: toma el pedido');
select t_assert((select driver_earning from orders) = 3000, 'repartidor 1: gana la tarifa de envío (100%)');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d2', false);
select t_expect_error($$ select accept_order_as_driver((select (v::jsonb->>'id')::uuid from t_vars where k='order1')) $$,
  'DAM_ORDER_TAKEN', 'repartidor 2: "Este pedido ya fue tomado"');
select t_assert((select count(*) from orders) = 0, 'repartidor 2: ya no ve el pedido tomado');
select t_expect_error($$ select set_order_status((select (v::jsonb->>'id')::uuid from t_vars where k='order1'), 'picked_up') $$,
  'DAM_FORBIDDEN', 'repartidor 2: no puede mover un pedido ajeno');

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', false);
select t_assert((select full_name from profiles where role = 'driver') = 'Repartidor 1', 'negocio: ve el nombre del repartidor asignado');
select t_assert((select count(*) from profiles where role = 'driver') = 1, 'negocio: no ve a los demás repartidores');

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d1', false);
select t_assert((set_order_status((select (v::jsonb->>'id')::uuid from t_vars where k='order1'), 'picked_up')).status = 'picked_up', 'repartidor 1: recogido');
select t_assert((set_order_status((select (v::jsonb->>'id')::uuid from t_vars where k='order1'), 'delivered')).status = 'delivered', 'repartidor 1: entregado');
select t_assert((driver_earnings(auth.uid(), now() - interval '1 day', now() + interval '1 day') ->> 'deliveries')::int = 1, 'repartidor 1: ve sus ganancias');
select t_assert((driver_earnings(auth.uid(), now() - interval '1 day', now() + interval '1 day') ->> 'cash_to_remit')::numeric = 86000, 'repartidor 1: efectivo por rendir = total − su tarifa');
select t_expect_error($$ select driver_earnings('00000000-0000-4000-8000-0000000000d2', now() - interval '1 day', now()) $$,
  'DAM_FORBIDDEN', 'repartidor 1: no ve ganancias de otro');
reset role;

-- -----------------------------------------------------------------------------
-- 5. Auditoría, reseña y métricas
-- -----------------------------------------------------------------------------
select t_assert((select array_agg(to_status::text order by id) from order_events)
                = array['pending','accepted','accepted','picked_up','delivered'], 'auditoría: eventos en orden');

set role anon;
select set_config('request.jwt.claim.sub', '', false);
select submit_review((select v::jsonb ->> 'code' from t_vars where k = 'order1'),
                     (select (v::jsonb ->> 'tracking_token')::uuid from t_vars where k = 'order1'), 5, 4, '¡Brutal!');
select t_expect_error($$ select submit_review((select v::jsonb ->> 'code' from t_vars where k = 'order1'),
                     (select (v::jsonb ->> 'tracking_token')::uuid from t_vars where k = 'order1'), 1) $$,
  'DAM_ALREADY_REVIEWED', 'reseña: solo una por pedido');
reset role;
select t_assert((select rating = 5 and rating_count = 1 from businesses where slug = 'epico-burger'), 'reseña: actualiza el rating del negocio');

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', false);
select t_assert((business_metrics((select v::uuid from t_vars where k='epico'), now() - interval '1 day', now() + interval '1 day') ->> 'sales')::numeric = 86000,
  'métricas: ventas del negocio = subtotal entregado');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select t_assert((select count(*) from orders) = 1, 'admin: ve todos los pedidos');
reset role;

-- Menú: la cocina solo marca agotado; el dueño edita; otro negocio no toca nada
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a2', false); -- staff Épico
update products set is_available = false where id = (select v::uuid from t_vars where k = 'p_epica');
select t_assert((select not is_available from products where id = (select v::uuid from t_vars where k = 'p_epica')), 'menú: la cocina marca agotado');
select t_expect_error($$ update products set price = 1 where id = (select v::uuid from t_vars where k = 'p_epica') $$,
  'DAM_FORBIDDEN', 'menú: la cocina no puede cambiar precios');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', false); -- dueño Épico
update products set price = price + 1000, is_available = true where id = (select v::uuid from t_vars where k = 'p_epica');
select t_assert((select is_available from products where id = (select v::uuid from t_vars where k = 'p_epica')), 'menú: el dueño edita su producto');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000b1', false); -- dueño Fatness
update products set price = 1 where id = (select v::uuid from t_vars where k = 'p_epica');
select t_assert((select price <> 1 from products where id = (select v::uuid from t_vars where k = 'p_epica')), 'menú: otro negocio no puede editar productos ajenos');
reset role;

-- Pedidos del cliente verificado para las pruebas siguientes
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000c2', false);
-- Pedido para la prueba de concurrencia (aceptado y sin repartidor)
insert into t_vars
select 'order2', (place_order(
  (select v::uuid from t_vars where k = 'epico'),
  jsonb_build_object('name', 'José', 'phone', '0414-7654321', 'address', 'Calle 9', 'zone_id', (select v from t_vars where k = 'zone_centro')),
  '{"method":"efectivo_bs"}',
  jsonb_build_array(jsonb_build_object('product_id', (select v from t_vars where k = 'p_epica'), 'quantity', 1))
) ->> 'id');
update orders set status = 'accepted' where id = (select v::uuid from t_vars where k = 'order2');

-- Repartidor devuelve un pedido que tomó y no ha recogido
insert into t_vars
select 'order3', (place_order(
  (select v::uuid from t_vars where k = 'epico'),
  jsonb_build_object('name', 'Ana', 'phone', '0414-1112233', 'address', 'Carrera 4', 'zone_id', (select v from t_vars where k = 'zone_centro')),
  '{"method":"efectivo_cop"}',
  jsonb_build_array(jsonb_build_object('product_id', (select v from t_vars where k = 'p_epica'), 'quantity', 1))
) ->> 'id');
update orders set status = 'accepted' where id = (select v::uuid from t_vars where k = 'order3');
select set_config('request.jwt.claim.sub', '', false);
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d3', false);
select t_assert((accept_order_as_driver((select v::uuid from t_vars where k='order3'))).driver_id = auth.uid(), 'repartidor 3: toma el pedido 3');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d2', false);
select t_expect_error($$ select release_order_as_driver((select v::uuid from t_vars where k='order3'), 'no') $$,
  'DAM_INVALID_TRANSITION', 'repartidor 2: no puede devolver un pedido ajeno');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d3', false);
select t_expect_error($$ select release_order_as_driver((select v::uuid from t_vars where k='order3'), '  ') $$,
  'DAM_REASON_REQUIRED', 'repartidor 3: devolver exige motivo');
select t_assert((release_order_as_driver((select v::uuid from t_vars where k='order3'), 'Se me espichó un caucho')).driver_id is null,
  'repartidor 3: devuelve el pedido');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d2', false);
select t_assert((select count(*) from orders where id = (select v::uuid from t_vars where k='order3')) = 1, 'repartidor 2: el pedido devuelto vuelve a estar disponible');
select t_assert((accept_order_as_driver((select v::uuid from t_vars where k='order3'))).driver_id = auth.uid(), 'repartidor 2: lo toma');
select t_assert((set_order_status((select v::uuid from t_vars where k='order3'), 'picked_up')).status = 'picked_up', 'repartidor 2: recogido');
select t_expect_error($$ select release_order_as_driver((select v::uuid from t_vars where k='order3'), 'ya no') $$,
  'DAM_INVALID_TRANSITION', 'repartidor 2: no puede devolver un pedido ya recogido');
reset role;
select t_assert((select count(*) from order_events where order_id = (select v::uuid from t_vars where k='order3') and note like 'driver_released:%') = 1,
  'auditoría: queda registrado quién devolvió el pedido');

-- -----------------------------------------------------------------------------
-- 6. Web Push: qué se avisa y a quién
-- -----------------------------------------------------------------------------
delete from push_outbox;
update drivers set is_online = true, last_seen_at = now() where id in ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000d2');
update drivers set is_online = false where id = '00000000-0000-4000-8000-0000000000d3';
insert into push_subscriptions (profile_id, endpoint, keys) values
  ('00000000-0000-4000-8000-0000000000a1', 'https://push.test/epico-owner', '{"p256dh":"x","auth":"y"}'),
  ('00000000-0000-4000-8000-0000000000a2', 'https://push.test/epico-staff', '{"p256dh":"x","auth":"y"}'),
  ('00000000-0000-4000-8000-0000000000b1', 'https://push.test/fatness-owner', '{"p256dh":"x","auth":"y"}'),
  ('00000000-0000-4000-8000-0000000000d1', 'https://push.test/driver1', '{"p256dh":"x","auth":"y"}'),
  ('00000000-0000-4000-8000-0000000000d3', 'https://push.test/driver3', '{"p256dh":"x","auth":"y"}'),
  ('00000000-0000-4000-8000-000000000001', 'https://push.test/admin', '{"p256dh":"x","auth":"y"}');

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000c2', false);
insert into t_vars
select 'order4', (place_order(
  (select v::uuid from t_vars where k = 'epico'),
  jsonb_build_object('name', 'Pedro', 'phone', '0414-9998877', 'address', 'Calle 5', 'zone_id', (select v from t_vars where k = 'zone_centro')),
  '{"method":"efectivo_cop"}',
  jsonb_build_array(jsonb_build_object('product_id', (select v from t_vars where k = 'p_epica'), 'quantity', 2))
))::text;
reset role;
select t_assert((select count(*) = 1 and bool_and(title like '🔔 Nuevo pedido DAM-%' and body like '2 productos · $%' and require_interaction)
                   from push_outbox where audience = 'business'), 'push: pedido nuevo avisa al negocio (con productos y total)');
select t_assert((select array_agg(endpoint order by endpoint) from push_targets((select id from push_outbox where audience = 'business')))
                = array['https://push.test/epico-owner', 'https://push.test/epico-staff'], 'push: solo le llega al dueño y a la cocina de ESE negocio');

-- Cliente invitado se suscribe con su código y token
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select t_expect_error($$ select save_push_subscription('https://push.test/cliente', '{"p256dh":"x","auth":"y"}', null,
  (select v::jsonb ->> 'code' from t_vars where k = 'order4'), gen_random_uuid()) $$, 'DAM_ORDER_NOT_FOUND', 'push: invitado con token falso no se suscribe');
select t_expect_error($$ select save_push_subscription('https://push.test/x', '{"p256dh":"x","auth":"y"}') $$, 'DAM_FORBIDDEN', 'push: sin sesión ni pedido no se suscribe');
select t_expect_error($$ select save_push_subscription('http://inseguro', '{"p256dh":"x","auth":"y"}') $$, 'DAM_INVALID_SUBSCRIPTION', 'push: rechaza endpoints no https');
select save_push_subscription('https://push.test/cliente', '{"p256dh":"x","auth":"y"}', 'test',
  (select v::jsonb ->> 'code' from t_vars where k = 'order4'), (select (v::jsonb ->> 'tracking_token')::uuid from t_vars where k = 'order4'));
select t_assert((select count(*) from push_outbox) = 0, 'push: anon no lee la bandeja');
select t_expect_error($$ select * from push_targets(1) $$, 'permission denied', 'push: anon no puede consultar destinatarios');
reset role;
select t_assert((select count(*) from push_subscriptions where endpoint = 'https://push.test/cliente') = 1, 'push: invitado suscrito a su pedido');

-- La cocina acepta → cliente + repartidores disponibles
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', false);
select t_assert((select count(*) from push_outbox) = 0, 'push: el negocio no lee la bandeja');
select set_order_status((select (v::jsonb->>'id')::uuid from t_vars where k='order4'), 'accepted', null, 20);
reset role;
select t_assert((select title like '✅ Épico Burger aceptó tu pedido' and body like '%20 min%' from push_outbox where audience = 'customer'),
  'push: el cliente sabe que lo aceptaron y en cuánto');
select t_assert((select array_agg(endpoint) from push_targets((select id from push_outbox where audience = 'customer'))) = array['https://push.test/cliente'],
  'push: el aviso del cliente solo le llega a él');
select t_assert((select title like '🛵 Pedido disponible en Épico Burger' and body like '→ Centro · Ganas $3.000 · Cobras $%' from push_outbox where audience = 'drivers'),
  'push: repartidores reciben negocio, zona, ganancia y efectivo');
select t_assert((select array_agg(endpoint) from push_targets((select id from push_outbox where audience = 'drivers'))) = array['https://push.test/driver1'],
  'push: solo a repartidores disponibles (no al que está en pausa)');

-- Repartidor toma → negocio; negocio cancela → repartidor y cliente
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d1', false);
select accept_order_as_driver((select (v::jsonb->>'id')::uuid from t_vars where k='order4'));
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', false);
select set_order_status((select (v::jsonb->>'id')::uuid from t_vars where k='order4'), 'cancelled', 'Se fue la luz');
reset role;
select t_assert((select count(*) from push_outbox where audience = 'business' and title like '🛵 Repartidor 1 va por DAM-%') = 1, 'push: el negocio sabe qué repartidor viene');
select t_assert((select array_agg(endpoint) from push_targets((select id from push_outbox where audience = 'driver'))) = array['https://push.test/driver1'],
  'push: el repartidor asignado se entera de la cancelación');
select t_assert((select count(*) from push_outbox where audience = 'customer' and body = 'Se fue la luz') = 1, 'push: el cliente ve el motivo de la cancelación');

-- Un teléfono que cambia de usuario deja de recibir los avisos del anterior
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d2', false);
select save_push_subscription('https://push.test/driver1', '{"p256dh":"x","auth":"y"}');
reset role;
select t_assert((select array_agg(profile_id::text) from push_subscriptions where endpoint = 'https://push.test/driver1') = array['00000000-0000-4000-8000-0000000000d2'],
  'push: el teléfono pasa al nuevo usuario');

-- Pedido que nadie toma: se reenvía y se avisa al admin
delete from push_outbox;
update orders set accepted_at = now() - interval '10 minutes', last_dispatched_at = null, dispatch_attempts = 0
 where id = (select v::uuid from t_vars where k = 'order2');
select t_assert(redispatch_stale_orders() >= 1, 'push: detecta pedidos sin repartidor pasado el tiempo');
select t_assert((select count(*) from push_outbox where audience = 'drivers' and title like '🔁 Sigue disponible%' and order_id = (select v::uuid from t_vars where k = 'order2')) = 1,
  'push: reenvía la alerta a los repartidores');
select t_assert((select array_agg(endpoint) from push_targets((select id from push_outbox where audience = 'admin' and order_id = (select v::uuid from t_vars where k = 'order2'))))
                = array['https://push.test/admin'], 'push: avisa al admin');
select t_assert(redispatch_stale_orders() = 0, 'push: no repite el aviso en la misma pasada');
select t_assert((select count(*) from claim_push_outbox(100)) >= 2, 'push: la función reclama los avisos pendientes');
select t_assert((select count(*) from claim_push_outbox(100)) = 0, 'push: un aviso reclamado no se envía dos veces');

-- -----------------------------------------------------------------------------
-- Fase 6: administración y métricas
-- -----------------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false); -- admin
insert into businesses (slug, name, category, commission_percent, monthly_fee)
values ('negocio-nuevo', 'Negocio Nuevo', 'pizza', 12, 50000);
select t_assert((select commission_percent from businesses where slug = 'negocio-nuevo') = 12, 'admin: crea un negocio con su comisión');
update profiles set role = 'business_owner', business_id = (select id from businesses where slug = 'negocio-nuevo')
 where id = '00000000-0000-4000-8000-0000000000c1';
select t_assert((select role from profiles where id = '00000000-0000-4000-8000-0000000000c1') = 'business_owner', 'admin: asigna el dueño del negocio nuevo');
insert into zones (name, delivery_fee, eta_minutes) values ('Zona Admin', 4500, 25);
update app_settings set driver_fee_percent = 80, dispatch_timeout_minutes = 5;
select t_assert((select driver_fee_percent from app_settings) = 80, 'admin: cambia los ajustes de la plataforma');
update drivers set is_active = false where id = '00000000-0000-4000-8000-0000000000d3';
select t_assert((select count(*) from orders) > 0, 'admin: ve los pedidos de todos los negocios');

-- el dueño nuevo solo ve su negocio y no puede tocar su comisión ni los ajustes
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000c1', false);
select t_assert((select count(*) from orders) = 0, 'dueño nuevo: no ve pedidos de otros negocios');
select t_expect_error($$update businesses set commission_percent = 0 where slug = 'negocio-nuevo'$$, 'DAM_FORBIDDEN', 'dueño: no puede bajarse la comisión');
select t_expect_error($$update businesses set monthly_fee = 0 where slug = 'negocio-nuevo'$$, 'DAM_FORBIDDEN', 'dueño: no puede quitarse la mensualidad');
update app_settings set driver_fee_percent = 1;
update zones set delivery_fee = 1 where name = 'Zona Admin';
select t_expect_error($$update profiles set role = 'admin' where id = '00000000-0000-4000-8000-0000000000c1'$$, 'DAM_FORBIDDEN', 'dueño: no puede hacerse admin');
reset role;
select t_assert((select driver_fee_percent from app_settings) = 80, 'dueño: no puede cambiar los ajustes de la plataforma (RLS)');
select t_assert((select delivery_fee from zones where name = 'Zona Admin') = 4500, 'dueño: no puede cambiar las tarifas de las zonas (RLS)');

-- un repartidor suspendido no puede tomar pedidos ni recibe avisos
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d3', false);
select t_assert((select count(*) from drivers where id = '00000000-0000-4000-8000-0000000000d3' and not is_active) = 1, 'repartidor suspendido: ve que está suspendido');
reset role;
update app_settings set driver_fee_percent = 100, dispatch_timeout_minutes = 3;
update drivers set is_active = true where id = '00000000-0000-4000-8000-0000000000d3';

-- -----------------------------------------------------------------------------
-- Cuentas: pasar a la cuenta un pedido hecho antes sin cuenta (código + token)
-- -----------------------------------------------------------------------------
reset role;
update orders set customer_id = null where id = (select (v::jsonb ->> 'id')::uuid from t_vars where k = 'order4');
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000c3', false);
select t_assert(claim_orders(jsonb_build_array(jsonb_build_object('code', (select v::jsonb ->> 'code' from t_vars where k = 'order4'),
                                                                  'token', gen_random_uuid()))) = 0, 'reclamar: con token falso no pasa nada');
select t_assert(claim_orders(jsonb_build_array(jsonb_build_object('code', (select v::jsonb ->> 'code' from t_vars where k = 'order4'),
                                                                  'token', (select v::jsonb ->> 'tracking_token' from t_vars where k = 'order4')))) = 1,
                'reclamar: con código y token el pedido pasa a la cuenta');
select t_assert(claim_orders(jsonb_build_array(jsonb_build_object('code', (select v::jsonb ->> 'code' from t_vars where k = 'order1'),
                                                                  'token', (select v::jsonb ->> 'tracking_token' from t_vars where k = 'order1')))) = 0,
                'reclamar: un pedido que ya es de otra cuenta no se roba');
reset role;

-- -----------------------------------------------------------------------------
-- Limpieza semanal de imágenes (comprobantes y cédulas revisadas)
-- -----------------------------------------------------------------------------
reset role;
select set_config('request.jwt.claim.sub', '', false);
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-0000000000f1', 'f1@t', '{}'),
  ('00000000-0000-4000-8000-0000000000f2', 'f2@t', '{}');
insert into storage.objects (bucket_id, name, created_at) values
  ('payment-proofs', 'limpieza/viejo.jpg', now() - interval '10 days'),
  ('payment-proofs', 'limpieza/nuevo.jpg', now()),
  ('kyc-documents', '00000000-0000-4000-8000-0000000000f1/aprobada.jpg', now() - interval '10 days'),
  ('kyc-documents', '00000000-0000-4000-8000-0000000000f1/reciente.jpg', now()),
  ('kyc-documents', '00000000-0000-4000-8000-0000000000f2/pendiente.jpg', now() - interval '10 days'),
  ('kyc-documents', '00000000-0000-4000-8000-0000000000f2/anterior.jpg', now() - interval '10 days');
update profiles set kyc_status = 'verified', kyc_reviewed_at = now() - interval '9 days',
       kyc_document_path = '00000000-0000-4000-8000-0000000000f1/aprobada.jpg'
 where id = '00000000-0000-4000-8000-0000000000f1';
update profiles set kyc_status = 'pending', kyc_document_path = '00000000-0000-4000-8000-0000000000f2/pendiente.jpg'
 where id = '00000000-0000-4000-8000-0000000000f2';
update orders set payment_proof_url = 'limpieza/viejo.jpg' where id = (select (v::jsonb ->> 'id')::uuid from t_vars where k = 'order1');

create temp table t_cand as select * from image_cleanup_candidates(7);
select t_assert((select count(*) from t_cand where path = 'limpieza/viejo.jpg') = 1, 'limpieza: borra comprobantes de más de 7 días');
select t_assert((select count(*) from t_cand where path = 'limpieza/nuevo.jpg') = 0, 'limpieza: no toca comprobantes recientes');
select t_assert((select count(*) from t_cand where path like '%f1/aprobada.jpg') = 1, 'limpieza: borra la cédula ya revisada');
select t_assert((select count(*) from t_cand where path like '%f2/pendiente.jpg') = 0, 'limpieza: NO borra la cédula que espera revisión');
select t_assert((select count(*) from t_cand where path like '%f2/anterior.jpg') = 1, 'limpieza: borra fotos viejas sobrantes de una cuenta pendiente');

set role authenticated;
select t_expect_error($$ select * from image_cleanup_candidates(7) $$, 'permission denied', 'limpieza: un usuario no puede listar archivos');
select t_expect_error($$ select image_cleanup_finish() $$, 'permission denied', 'limpieza: un usuario no puede ejecutarla');
reset role;

delete from storage.objects o using t_cand c where o.bucket_id = c.bucket and o.name = c.path;
select image_cleanup_finish();
select t_assert((select payment_proof_url is null from orders where id = (select (v::jsonb ->> 'id')::uuid from t_vars where k = 'order1')), 'limpieza: el pedido queda sin comprobante');
select t_assert((select kyc_document_path is null and kyc_status = 'verified' from profiles where id = '00000000-0000-4000-8000-0000000000f1'), 'limpieza: la cuenta verificada sigue verificada sin foto');
select t_assert((select kyc_document_path like '%pendiente.jpg' from profiles where id = '00000000-0000-4000-8000-0000000000f2'), 'limpieza: la cédula pendiente sigue disponible');
