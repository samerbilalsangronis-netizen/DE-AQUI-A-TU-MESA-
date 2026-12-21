-- PASO 0 · ¿Qué tiene ya tu base? Pega esto en SQL Editor → Run. No cambia nada.
select paso, hecho from (values
  (1, '20261211 esquema (tablas)',          to_regclass('public.orders') is not null),
  (2, '20261211 funciones (place_order…)',   exists (select 1 from pg_proc where proname = 'place_order')),
  (3, '20261211 seguridad RLS',              exists (select 1 from pg_policies where policyname = 'orders_read_business')),
  (4, '20261211 storage (buckets)',          exists (select 1 from storage.buckets where id = 'delivery-photos')),
  (5, '20261212 cocina solo marca agotado',  exists (select 1 from pg_trigger where tgname = 'products_staff_guard')),
  (6, '20261213 repartidor devuelve pedido', exists (select 1 from pg_proc where proname = 'release_order_as_driver')),
  (7, '20261214 avisos push',                to_regclass('public.push_outbox') is not null),
  (8, 'datos de los negocios (seed)',        case when to_regclass('public.businesses') is not null
                                               then (xpath('/row/c/text()', query_to_xml('select count(*) as c from public.businesses', false, true, '')))[1]::text::int > 0
                                               else false end),
  (9, '20261215 permisos de tablas (API)',   has_table_privilege('anon', 'public.businesses', 'select')),
  (10, '20261217 cuentas de clientes (KYC)', to_regclass('public.customer_addresses') is not null),
  (11, '20261221 limpieza semanal de imágenes', exists (select 1 from pg_proc where proname = 'image_cleanup_candidates'))
) as t(n, paso, hecho) order by n;
