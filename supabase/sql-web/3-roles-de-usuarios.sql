-- PASO 3 · Dar a cada cuenta su rol y su negocio.
-- 1) Crea cada cuenta en Authentication → Users → Add user → Create new user
--    (correo + contraseña, marca "Auto Confirm User").
-- 2) Cambia aquí los correos por los REALES de cada negocio/repartidor y borra las filas que no uses.
-- 3) Run. Se puede repetir: si agregas una cuenta nueva, vuelve a ejecutarlo.
-- Roles: admin | business_owner (dueño) | business_staff (cocina) | driver (repartidor)
with cuentas(email, rol, negocio, nombre, telefono, vehiculo, placa) as (values
    ('admin@deaquiatumesa.test', 'admin', null, 'Administrador', null, null, null),
    ('epico-burger@deaquiatumesa.test', 'business_owner', 'epico-burger', 'Dueño Épico Burger', '+58 414-000-0001', null, null),
    ('nonna-pizza@deaquiatumesa.test', 'business_owner', 'nonna-pizza', 'Dueño Nonna Pizza', '+58 414-000-0002', null, null),
    ('al-medina@deaquiatumesa.test', 'business_owner', 'al-medina', 'Dueño Al Medina', '+58 414-000-0003', null, null),
    ('dulce-paramo@deaquiatumesa.test', 'business_owner', 'dulce-paramo', 'Dueño Dulce Páramo', '+58 414-000-0004', null, null),
    ('fatness@deaquiatumesa.test', 'business_owner', 'fatness', 'Dueño Fatness', '+58 414-000-0005', null, null),
    ('pollos-la-montana@deaquiatumesa.test', 'business_owner', 'pollos-la-montana', 'Dueño Pollos La Montaña', '+58 414-000-0006', null, null),
    ('fresca-vida@deaquiatumesa.test', 'business_owner', 'fresca-vida', 'Dueño Fresca Vida', '+58 414-000-0007', null, null),
    ('guerreros@deaquiatumesa.test', 'business_owner', 'guerreros', 'Dueño Guerreros', '+58 414-000-0008', null, null),
    ('cocina.epico-burger@deaquiatumesa.test', 'business_staff', 'epico-burger', 'Cocina Épico Burger', null, null, null),
    ('repartidor1@deaquiatumesa.test', 'driver', null, 'Repartidor Uno', '+58 414-100-0001', 'Moto', 'AA0B01C'),
    ('repartidor2@deaquiatumesa.test', 'driver', null, 'Repartidor Dos', '+58 414-100-0002', 'Moto', 'AA0B02C'),
    ('repartidor3@deaquiatumesa.test', 'driver', null, 'Repartidor Tres', '+58 414-100-0003', 'Moto', 'AA0B03C')
),
listas as (
  select u.id, c.*, b.id as business_id
    from cuentas c
    join auth.users u on lower(u.email) = lower(c.email)
    left join public.businesses b on b.slug = c.negocio
),
perfiles as (
  update public.profiles p
     set role = l.rol::public.user_role,
         business_id = case when l.rol in ('business_owner', 'business_staff') then l.business_id end,
         full_name = coalesce(l.nombre, p.full_name),
         phone = coalesce(l.telefono, p.phone)
    from listas l
   where p.id = l.id
  returning p.id
),
repartidores as (
  insert into public.drivers (id, vehicle, plate)
  select id, vehiculo, placa from listas where rol = 'driver'
  on conflict (id) do update set vehicle = excluded.vehicle, plate = excluded.plate
  returning id
)
select c.email, c.rol, c.negocio,
       case when u.id is null then '✖ falta crear la cuenta en Authentication'
            when c.negocio is not null and not exists (select 1 from public.businesses b where b.slug = c.negocio) then '✖ el negocio no existe'
            else '✔ listo' end as estado
  from cuentas c left join auth.users u on lower(u.email) = lower(c.email)
 order by c.rol, c.email;
