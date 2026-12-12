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
  ('00000000-0000-4000-8000-0000000000e1', 'evil@t', '{"role":"admin"}');

update public.profiles set role = 'admin' where id = '00000000-0000-4000-8000-000000000001';
update public.profiles set role = 'business_owner', business_id = (select id from businesses where slug = 'epico-burger') where id = '00000000-0000-4000-8000-0000000000a1';
update public.profiles set role = 'business_staff', business_id = (select id from businesses where slug = 'epico-burger') where id = '00000000-0000-4000-8000-0000000000a2';
update public.profiles set role = 'business_owner', business_id = (select id from businesses where slug = 'nonna-pizza') where id = '00000000-0000-4000-8000-0000000000b1';
update public.profiles set role = 'driver' where id in ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000d3');
insert into public.drivers (id, vehicle, is_online) values
  ('00000000-0000-4000-8000-0000000000d1', 'Moto', true),
  ('00000000-0000-4000-8000-0000000000d2', 'Moto', true),
  ('00000000-0000-4000-8000-0000000000d3', 'Moto', true);

select t_assert((select count(*) from businesses) = 7, 'seed: 7 negocios');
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
-- 1. Cliente invitado (anon) crea un pedido
-- -----------------------------------------------------------------------------
set role anon;
select set_config('request.jwt.claim.sub', '', false);

select t_assert((select count(*) from businesses) = 7, 'anon: ve el catálogo');
select t_assert((select count(*) from orders) = 0, 'anon: no ve pedidos');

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
  select place_order((select id from businesses where slug='pollos-la-montana'),
    jsonb_build_object('name','A','phone','04141234567','address','x','zone_id',(select v from t_vars where k='zone_centro')),
    '{"method":"efectivo_usd"}',
    jsonb_build_array(jsonb_build_object('product_id',(select id from products where slug='cuarto-de-pollo'),'quantity',1)))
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
    jsonb_build_array(jsonb_build_object('product_id',(select id from products where slug='la-margarita'),'quantity',1)))
$$, 'DAM_INVALID_PRODUCT', 'place_order: producto de otro negocio');

select t_expect_error($$ insert into orders (business_id, customer_name, customer_phone, address, payment_method, subtotal, total)
  values ((select v::uuid from t_vars where k='epico'), 'x', 'x', 'x', 'efectivo_usd', 0, 0) $$,
  'row-level security', 'anon: no puede insertar pedidos directamente');

-- Seguimiento
select t_assert(get_order_tracking((select v::jsonb ->> 'code' from t_vars where k = 'order1'),
                                   (select (v::jsonb ->> 'tracking_token')::uuid from t_vars where k = 'order1')) ->> 'status' = 'pending',
                'tracking: con token correcto ve el pedido');
select t_assert(get_order_tracking((select v::jsonb ->> 'code' from t_vars where k = 'order1'), gen_random_uuid()) is null,
                'tracking: con token incorrecto no ve nada');

-- Storage: comprobantes
insert into storage.objects (bucket_id, name) values ('payment-proofs', (select v from t_vars where k='epico') || '/comprobante.jpg');
select t_assert(true, 'storage: anon sube comprobante a la carpeta del negocio');
select t_assert((select count(*) from storage.objects where bucket_id = 'payment-proofs') = 0, 'storage: anon no puede listar comprobantes');
select t_expect_error($$ insert into storage.objects (bucket_id, name) values ('payment-proofs', 'no-es-uuid/x.jpg') $$,
  'row-level security', 'storage: comprobante en carpeta inválida');
reset role;

-- -----------------------------------------------------------------------------
-- 2. Aislamiento entre negocios
-- -----------------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000b1', false); -- dueño Nonna
select t_assert((select count(*) from orders) = 0, 'RLS: Nonna NO ve pedidos de Épico');
select t_assert((select count(*) from order_items) = 0, 'RLS: Nonna NO ve ítems de Épico');
select t_assert((select count(*) from storage.objects where bucket_id = 'payment-proofs') = 0, 'RLS: Nonna NO ve comprobantes de Épico');
select t_expect_error($$ select set_order_status((select (v::jsonb->>'id')::uuid from t_vars where k='order1'), 'accepted') $$,
  'DAM_FORBIDDEN', 'RPC: Nonna no puede aceptar pedidos de Épico');
select t_expect_error($$ select business_metrics((select v::uuid from t_vars where k='epico'), now() - interval '1 day', now() + interval '1 day') $$,
  'DAM_FORBIDDEN', 'RPC: Nonna no ve métricas de Épico');
update businesses set is_open = false where slug = 'epico-burger';
select t_assert((select is_open from businesses where slug = 'epico-burger'), 'RLS: Nonna no puede cerrar Épico (update sin efecto)');
select t_expect_error($$ insert into products (business_id, name, slug, price) values ((select v::uuid from t_vars where k='epico'), 'X', 'x', 1) $$,
  'row-level security', 'RLS: Nonna no puede crear productos en Épico');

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
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000b1', false); -- dueño Nonna
update products set price = 1 where id = (select v::uuid from t_vars where k = 'p_epica');
select t_assert((select price <> 1 from products where id = (select v::uuid from t_vars where k = 'p_epica')), 'menú: otro negocio no puede editar productos ajenos');
reset role;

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
