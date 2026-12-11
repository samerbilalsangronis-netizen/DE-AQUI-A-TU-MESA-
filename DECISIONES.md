# Decisiones tomadas

Registro de decisiones ante ambigüedades del brief. Cada una se puede revertir.

## Fase 1

1. **Next.js 15.5 + Tailwind CSS v4.** `create-next-app@15` instala Tailwind v4: los tokens viven en `src/app/globals.css` (`@theme`), no en `tailwind.config`.
2. **Modo demo sin Supabase.** Si faltan `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY`, la tienda lee el seed (`src/config/businesses.seed.ts`) con los mismos ids que `supabase/seed.sql`. Los paneles piden configurar Supabase.
3. **Una sola fuente de verdad para el seed.** `businesses.seed.ts` genera `supabase/seed.sql` (`npm run db:seed:sql`) y los prompts de imágenes (`npm run prompts`). Los ids son determinísticos → el seed es idempotente.
4. ~~Precios en USD~~ → **Precios en pesos colombianos (COP)**, como el menú real de Épico (ver 22).
5. **Los pedidos solo se crean y modifican por RPC** (`place_order`, `set_order_status`, `set_payment_verified`, `accept_order_as_driver`). Ningún negocio ni repartidor tiene `UPDATE` directo sobre `orders`; solo el admin. Así el RLS no depende de restringir columnas.
6. **El total se calcula en el servidor** (`place_order`) a partir de precios y extras en la base de datos; el cliente solo envía ids y cantidades. Valida grupos obligatorios, máximos por grupo, negocio abierto, zona, pedido mínimo y comprobante.
7. **Seguimiento de invitados con token.** `/pedido/[code]` usará `?t=<tracking_token>` (guardado también en el teléfono). El código `DAM-0427` es secuencial y adivinable; sin el token no se ve nada. Un cliente registrado puede verlo sin token.
8. **`accept_order_as_driver` asigna el repartidor pero NO cambia el estado a `picked_up`.** El brief pedía ambas cosas (la RPC pone `picked_up` y luego el repartidor pulsa "Recogido"). Se dejó: aceptar = asignar (`driver_assigned_at`), "Recogido" = `picked_up`, "Entregado" = `delivered`. Así la columna "En camino" de la cocina es real.
9. **Despacho configurable** en `app_settings.dispatch_on` (`accepted` por defecto, o `ready_for_pickup`) y `dispatch_timeout_minutes` (3).
10. **Ganancia del repartidor** = `delivery_fee × app_settings.driver_fee_percent` (100% por defecto), guardada en `orders.driver_earning` al asignar. "Efectivo por rendir" = total cobrado en efectivo − su ganancia.
11. **Transiciones permitidas** — negocio: pending→accepted/rejected, accepted→preparing/ready, preparing→ready, y cancelar con motivo hasta "listo". Repartidor asignado: →picked_up, picked_up→delivered. Admin: cualquier cambio salvo desde estados finales.
12. **El rol nunca viene del registro.** El trigger `handle_new_user` crea siempre `customer`; el rol lo asigna el admin (o `npm run db:seed:users`). Un usuario no-admin no puede cambiarse rol ni negocio (trigger `guard_profile_update`).
13. **El dueño no puede cambiar** slug, activación, comisión, mensualidad ni rating de su negocio (trigger `guard_business_update`).
14. **Datos de pago públicos** en `businesses.payment_info`: el cliente los necesita en el checkout.
15. **Storage:** `media` (público, `businesses/<id>/…`), `payment-proofs` (privado; cualquiera puede subir a la carpeta de un negocio activo, solo ese negocio/admin puede leer), `delivery-photos` (privado).
16. **Control de rol en layouts de servidor** (`requireRole`), y el middleware solo refresca sesión y manda a `/login` a quien no tiene sesión. El staff (`business_staff`) que entra a `/panel` es redirigido a `/panel/cocina`.
17. **Negocios 2–7 inventados** (pizza, árabe, postres, criolla, pollo, jugos) con contenido coherente para La Grita, todos `PLACEHOLDER`. Zonas y repartidores también de ejemplo.
18. **Errores de BD con código** `DAM_<CODIGO>: mensaje` → `src/lib/errors.ts` los traduce para la UI.
19. **Pruebas de BD sin Docker:** `npm run db:test` levanta un Postgres temporal con stubs mínimos de Supabase (auth/storage/roles) y ejecuta 50+ asserts de RLS/RPC, incluida una prueba real de concurrencia con 3 repartidores.
20. **Formato de moneda manual** (`$40.000`) en lugar de `Intl` con `style: "currency"`, que según el dispositivo muestra "USD 6,50".
21. **Tipos de dominio escritos a mano** (`src/types/domain.ts`); cuando exista el proyecto Supabase se pueden generar con `npm run db:types`.
22. **Moneda COP.** El menú real de Épico viene en pesos colombianos (La Grita está en frontera). `app_settings.currency = 'COP'` y `exchange_rates` (jsonb) para mostrar equivalencias si hace falta. Nuevo método de pago `efectivo_cop`. Los 6 negocios de ejemplo se pasaron a COP a 4.000 por dólar, redondeado a 500.
23. **El hero de cada negocio abre con sus destacados ordenados por precio** (la más cara primero: en Épico, la Chicago). Si no hay destacados, los 5 primeros.
24. **Foto real oculta los ingredientes de caricatura.** Con foto real solo flotan los ingredientes que también tengan PNG real; mezclar foto y emoji se veía barato.
25. **Recortes automáticos provisionales.** Las fotos del PDF del menú se recortaron con IA (`scripts/cutout-menu-photos.mjs`) para tener la app con fotos reales ya; tienen papas, llamas y la muesca del precio. Se reemplazan con las versiones de ChatGPT (`productos/<Nombre>.png` tiene prioridad). 7 recortes salieron mal y no se usan (Manhattan, Mini Burger, Promo Mini Box, Roma, Papas Épico, Nuggets).
26. **Pipeline de imágenes:** `npm run images` lee `/materiales`, quita fondos sólidos (ChatGPT a veces no da transparencia, por eso se pide azul `#0033FF`), optimiza a WebP y genera `src/config/images.generated.ts`. Cuando exista el panel, esto se hará al subir la foto.
27. **Prompts para ChatGPT en un solo chat por negocio:** un prompt maestro fija ángulo, luz y escala; luego "mejorar foto" (con la foto original adjunta) o "crear desde cero". El producto que abre el hero tiene una versión épica (capas en explosión). Escritos en inglés porque el modelo de imagen sigue mejor las instrucciones técnicas.
28. **Checkout pendiente:** "Continuar" del carrito lleva a `/[slug]/pedido` (pantalla "en construcción") hasta la siguiente parte de la Fase 2.
29. **Hero del inicio = un plato estrella por negocio.** Cada slide es el primer destacado más caro de un negocio (Épico → Chicago), con su logo, y la transición pasa de negocio en negocio.
30. **Tema "brasas" (`theme.hero_effect = "embers"`).** Épico usa fondo negro con resplandor de brasas, contraluz y chispas animadas en canvas (menos chispas en teléfonos lentos, nada con "reducir movimiento"). En ese modo, el `bg_color` de cada producto deja de ser el fondo y pasa a ser el tono del fuego.
31. **Logos en el tema:** `logo_url` es el ícono cuadrado; `theme.wordmark` y `theme.wordmark_on_light` son el logo horizontal para fondos oscuros y claros. El de Épico se recortó del PDF del menú.
32. **Paquete para ChatGPT por negocio** (`materiales/negocios/<slug>/chatgpt/`, generado por `npm run prompts`): foto recortada + prompt exacto con las capas reales (`src/config/imageNotes.ts`), numerados con el plato estrella primero, más un prompt por ingrediente. Las fotos del paquete no van a git (son copias de `productos/originales/`).
33. **Productos con marcas de terceros** (cajita de jugo, huevo sorpresa, Nestea): el prompt pide quitarlas o no dibujar logos.
34. **Fotos finales en `materiales/` como WebP calidad 92** (las de ChatGPT venían en PNG, 105 MB → 22 MB, sin diferencia visible). `npm run images` las optimiza para la web (productos 1400 px, ingredientes 700 px). Se borraron los recortes automáticos.
35. **Ingredientes compartidos entre negocios** (`public/products/ingredientes/<clave>.webp`): la tocineta de Épico sirve para cualquier negocio que use la clave `bacon`. Si un negocio quiere los suyos, se agregará por negocio.
36. **Vista previa compartible** (`npm run preview:build`): los mismos componentes de la tienda empaquetados en un solo JS con navegación por `#slug` y rutas relativas, porque la página de vista previa se sirve dentro de una subcarpeta y no admite las rutas absolutas de Next. Solo tienda (sin paneles ni login); el checkout muestra "En construcción".
