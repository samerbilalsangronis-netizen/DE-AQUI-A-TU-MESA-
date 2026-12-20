-- PASO 7 · Borrar los negocios de PRUEBA.
-- Quedan solo los clientes reales: Épico Burger, Fatness y Guerreros.
-- Borra de cada negocio de prueba: sus pedidos (con ítems, pagos, reseñas y avisos),
-- su menú (categorías, productos y opciones) y las cuentas de su dueño y cocina.
-- Se puede ejecutar más de una vez: si ya no existen, no hace nada.
-- Al final muestra la lista de negocios que quedan.

-- 1) Cuentas de dueño y cocina de esos negocios (nunca admin, repartidores ni clientes)
delete from auth.users
 where id in (
   select p.id
     from public.profiles p
     join public.businesses b on b.id = p.business_id
    where b.slug in ('nonna-pizza', 'al-medina', 'dulce-paramo', 'pollos-la-montana', 'fresca-vida', 'el-fogon-andino')
      and p.role in ('business_owner', 'business_staff')
 );

-- 2) Pedidos de esos negocios (los ítems, pagos y reseñas se borran con ellos)
delete from public.orders
 where business_id in (
   select id from public.businesses
    where slug in ('nonna-pizza', 'al-medina', 'dulce-paramo', 'pollos-la-montana', 'fresca-vida', 'el-fogon-andino')
 );

-- 3) Los negocios (su menú se borra con ellos)
delete from public.businesses
 where slug in ('nonna-pizza', 'al-medina', 'dulce-paramo', 'pollos-la-montana', 'fresca-vida', 'el-fogon-andino');

-- Negocios que quedan (deben ser 3: Épico Burger, Fatness y Guerreros)
select slug, name, is_active from public.businesses order by sort_order, name;
