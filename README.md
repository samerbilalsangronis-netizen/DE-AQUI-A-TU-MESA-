# De Aquí a Tu Mesa

Web app (PWA) de delivery local para **La Grita, Táchira**: tienda pública para clientes (mirar es libre; para pedir hace falta cuenta y foto de la cédula),
panel por negocio, panel de repartidores con despacho "el primero que acepta, se lo lleva" y panel de administración.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Supabase (Postgres, Auth, Realtime, Storage) · Zod · Zustand · TanStack Query · Vercel.

## Estado

| Fase | Contenido | Estado |
|---|---|---|
| 1 | Base: proyecto, migraciones, RLS, auth con roles, seed de negocios, layout y tokens | ✅ |
| 2 | Tienda pública (hero animado, carrito, checkout, seguimiento, buscador, mis pedidos) | ✅ (falta cargar menús y datos reales) |
| 3 | Panel del negocio (cocina en tiempo real, menú, ajustes) | ✅ |
| 4 | Panel del repartidor (disponibilidad, despacho "el primero que acepta", entrega, ganancias) | ✅ |
| 5 | PWA instalable + Web Push (negocio, repartidores, cliente y admin) | ✅ |
| 6 | Métricas, reportes y admin | ✅ |
| 7 | Fotos y menús (subir fotos con fondo quitado, importar menú en texto) | ✅ |
| 8 | Cuentas de clientes: registro, inicio de sesión, recuperar contraseña, cédula (KYC con foto); obligatorio para pedir | ✅ (falta el captcha: se configura después de la Fase 9) |
| 9 | Negocios reales: menús, precios, datos, logos e imágenes de todos los negocios | ⏳ siguiente |
| 10 | Pagos automáticos con APIs de pago | ⏳ |
| 11 | Términos y condiciones, política de privacidad | ⏳ |
| 12 | Pulido y rendimiento | ⏳ |
| 13 | Seguridad: auditoría, endurecimiento y pruebas de estrés (cierre) | ⏳ |
| 14 | Migración a AWS Amplify (opcional, cuando haga falta) | ⏳ |

### Plan de las fases siguientes

**Fase 9 · Negocios reales.** Por cada negocio: menú y precios reales, teléfono, dirección, horario, datos de pago, logo
(claro, oscuro e ícono) y fotos de todos los productos con fondo quitado. Se cierra cuando ningún negocio tiene placeholders.

- ✅ Borrados los negocios de prueba (Nonna Pizza, Al Medina, Dulce Páramo, Pollos La Montaña, Fresca Vida). Quedan los clientes reales:
  Épico Burger, Fatness y Guerreros. En la base de datos real se borran con **`supabase/sql-web/7-borrar-negocios-prueba.sql`**
  (borra sus pedidos, su menú y las cuentas de su dueño; se puede repetir).
- ✅ **Cang Tong** (comida china) cargado con su menú real: `supabase/sql-web/negocios/cang-tong.sql`. Pendiente: dirección, horario,
  datos de pago, precio de bebidas, logo remasterizado y fotos (`materiales/negocios/cang-tong/PROMPTS-CHATGPT.md`).
- Por cargar: Euro Café, Pa Q' Junior, Apamate.
- Captcha (Turnstile) de la Fase 8: se configura al terminar esta fase.

Pendiente de **Guerreros** (detalle en `materiales/negocios/guerreros/info.md`):
- Teléfono/WhatsApp, dirección, horario (¿desde qué hora los desayunos?), tiempo de preparación, pedido mínimo, frase de marca.
- Datos de pago (Pago Móvil, Zelle, Binance).
- Precios de Entradas (Nachos, Tequeños, Tostones con queso frito) y Adicionales; lista de postres.
- Confirmar precios de hamburguesas (en el menú quedan desalineados) y tamaños de pizza P / M / G.
- Foto de la Empanada Mexicana; logo en mayor resolución.
- Correr `supabase/sql-web/negocios/guerreros.sql` en Supabase y crear la cuenta del dueño.

**Fase 10 · Pagos automáticos.** El pedido se confirma solo cuando el pago se verifica, sin revisar capturas.
- Binance: verificación con una clave de solo lectura de cada negocio (el dinero va directo al negocio).
- Pago Móvil / transferencia: verificación por API del banco o de una pasarela venezolana (requiere contrato del negocio).
- Lo que no tenga API (Zelle, efectivo) sigue manual.
- Claves de cada negocio cifradas en el servidor; nunca en el navegador. Pruebas con montos pequeños antes de activarlo.

**Fase 11 · Legal.** Páginas de Términos y condiciones y Política de privacidad (incluye el uso de cédula y selfie para el KYC), aceptación al crear cuenta,
borrar cuenta y datos a pedido del cliente. Borrador hecho aquí; conviene que lo revise un abogado.

**Fase 12 · Pulido.** Rendimiento en teléfonos de gama media, accesibilidad, estados vacíos y de error,
vista previa al compartir (Open Graph) por negocio.
- **Entrar con huella o rostro (passkeys):** botón "Entrar con huella o rostro" en el acceso de clientes y de aliados, y
  "Activar entrada con huella" / "Quitar este dispositivo" en el perfil. Correo y contraseña quedan siempre como respaldo.
  Se activa en Supabase → Authentication y se revisa la documentación vigente de Supabase antes de programarlo (función reciente).

**Fase 13 · Seguridad (cierre).**
- Revisión de todas las reglas de acceso (RLS) y funciones de la base de datos, con pruebas de que nadie ve ni cambia datos ajenos.
- Límite de intentos en inicio de sesión, registro, pedidos y recuperación de contraseña; protección contra bots.
- Cabeceras de seguridad (CSP, HSTS, etc.), validación de todo lo que entra, revisión de dependencias y secretos.
- Doble verificación (2FA) para cuentas de admin y negocios.
- Pruebas de ataque (tipo pentest) y **pruebas de estrés** en un proyecto de Supabase aparte, no en producción.
- Copias de seguridad y plan de qué hacer si algo falla.
- Captcha (Turnstile) activo en registro, inicio de sesión y recuperación, si no quedó listo al cerrar la Fase 9.
- **Activar la limpieza semanal de imágenes** (el código ya está listo, ver "Limpieza semanal de imágenes"):
  1. Pegar `supabase/sql-web/8-limpieza-imagenes.sql` en el SQL Editor → Run (debe salir `true`).
  2. Crear `CRON_SECRET` en Vercel → Settings → Environment Variables (texto largo y aleatorio) y hacer Redeploy.
  3. Probarla en Vercel → Settings → Cron Jobs → Run (debe responder `"ok": true`).

**Fase 14 · Migración a AWS Amplify (opcional).** Mudar la web de Vercel a AWS Amplify Hosting cuando el plan gratis de Vercel
no alcance (uso comercial o tráfico) o salga más barato. El código no cambia.
- Cuenta de AWS con **alerta de presupuesto** (ej. aviso si pasa de 10 $/mes) antes de desplegar nada.
- Amplify Hosting conectado al repositorio de GitHub (despliegue en cada push), mismas variables de entorno que en Vercel
  (Supabase, VAPID, secreto del webhook de avisos, Turnstile), sin pegar secretos en el código.
- Probar todo en la URL de Amplify: tienda, pedidos, paneles, avisos push, subida de fotos y cuentas de clientes.
- Cambiar el dominio para que apunte a Amplify y actualizar en Supabase la Site URL y las Redirect URLs (y el dominio de Turnstile).
- Dejar Vercel encendido unos días como respaldo y apagarlo cuando todo esté estable.
- **Supabase se queda igual** (base de datos, cuentas, fotos y tiempo real). Migrar también eso a servicios de AWS
  (RDS, Cognito, S3) sería reescribir gran parte del sistema; solo se evalúa si Supabase dejara de servir.

## Limpieza semanal de imágenes

> ⏳ **Pendiente de activar en la Fase 13.** Mientras no se active, no se borra nada.

Cada **lunes a las 4:00 a. m. (hora de Venezuela)** Vercel llama a `/api/cron/limpiar-imagenes` (ver `vercel.json`), que borra:
- **Comprobantes de pago** con más de 7 días (el pedido queda registrado, solo sin la captura).
- **Fotos de cédula ya revisadas** (aprobadas o rechazadas) con más de 7 días. La cuenta sigue verificada.
- **No** se tocan las cédulas que esperan revisión.

Además, los comprobantes se **comprimen** en el teléfono antes de subirlos (máx. 1600 px, ~150 KB en vez de 1–3 MB).

Para activarla:
1. Pega **`supabase/sql-web/8-limpieza-imagenes.sql`** en el SQL Editor → Run (debe salir `true`).
2. En Vercel → Settings → Environment Variables crea **`CRON_SECRET`** con un texto largo y aleatorio
   (por ejemplo, una contraseña generada de 40+ caracteres). No se escribe en el código ni en el chat.
3. Redeploy. En Vercel → Settings → Cron Jobs aparece la tarea; con **Run** se puede probar al momento.

Sin `CRON_SECRET` la ruta responde 401 y no borra nada.

## Correr en local

Requisitos: Node 20+ y npm.

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:3000. **Sin variables de entorno funciona en modo demo**: la tienda muestra los
negocios del seed (`src/config/businesses.seed.ts`) y los paneles piden configurar Supabase.
En modo demo también se puede **hacer un pedido completo**: queda guardado en el teléfono y su estado
avanza solo (aceptado a los 15 s, en camino a los 2 min, entregado a los 3 min) para probar el seguimiento
y la calificación.

### Panel del negocio

| Ruta | Quién | Pantalla |
|---|---|---|
| `/panel` | Dueño | Inicio con accesos |
| `/panel/cocina` | Dueño y cocina | Pedidos en vivo (KDS): Nuevos · En preparación · Listos · En camino, alarma repetida, comprobantes, pago verificado, pantalla encendida |
| `/panel/menu` | Dueño | Categorías, productos y extras; arrastrar para ordenar; agotado con un toque; fotos |
| `/panel/ajustes` | Dueño | Abierto/cerrado, horarios, preparación, pedido mínimo, contacto, pagos y usuarios de cocina |

**Acceso:** el cliente nunca ve el botón del panel. Los negocios entran por el enlace discreto al pie de la
portada ("Acceso para negocios aliados") o directo por `/aliados` (o `/login`), con su correo y contraseña.
Cada cuenta solo abre el panel de SU negocio.

**Sin Supabase (modo demo):** entra con `<slug>@deaquiatumesa.test` y la clave `DeAqui2026!`
(ej. `fatness@deaquiatumesa.test`). Abre la tienda en otra
pestaña y haz un pedido: llega a la cocina con alarma, y lo que hagas (aceptar, listo…) se ve en el
seguimiento del cliente. Los cambios del menú y los ajustes se ven en la tienda de ese mismo navegador.

La cocina necesita que alguien toque la pantalla una vez para poder sonar (regla de los navegadores).

### Panel del repartidor (`/delivery`)

- Interruptor grande **Estoy disponible / No disponible** (latido `last_seen_at` cada 60 s).
- **Disponibles:** tarjeta con negocio, zona de destino, lo que gana, si cobra en efectivo y cuánto, y el estado
  de la cocina. Alerta sonora propia (distinta a la de la cocina) que se repite hasta que mira la lista y
  vuelve a sonar si nadie lo toma en `dispatch_timeout_minutes` (3 por defecto).
- **Aceptar** llama a `accept_order_as_driver` (un solo `UPDATE … WHERE driver_id IS NULL`): el primero
  gana y a los demás la tarjeta se les tapa con "Lo tomó otro repartidor" y desaparece.
- **En curso:** 1) retirar (Cómo llegar en Google Maps, llamar al negocio, "Ya lo recogí") y 2) entregar
  (mapa, llamar y WhatsApp con `tel:`/`wa.me`, cuánto cobrar y vuelto, "Entregado" con foto opcional).
  "No puedo llevarlo" lo devuelve con motivo y vuelve a quedar disponible.
- **Ganancias:** hoy / esta semana, entregas, efectivo por entregar a los negocios y gráfico por día.

**Modo demo:** entra con `repartidor1@deaquiatumesa.test` (1 a 3) y `DeAqui2026!`, ponte disponible y haz un
pedido en otra pestaña. Si ningún repartidor de prueba está disponible, el pedido lo lleva el repartidor simulado
como antes. Para ver la carrera de dos repartidores usa la vista previa (cada pestaña es una sesión).

### App instalable y notificaciones (Fase 5)

- **PWA:** `public/sw.js` (caché de archivos y fotos, pantalla `offline.html` sin señal), manifiesto con íconos PNG
  (`npm run icons:pwa`) y guía para instalar (botón en Android; pasos de Safari en iPhone) en **Perfil** y en los paneles.
- **Quién recibe qué:**

| Evento | Aviso |
|---|---|
| Pedido nuevo | Negocio (dueño y cocina): "🔔 Nuevo pedido DAM-0427 · 2 productos · $30.000" |
| Pedido aceptado (o "Listo", según `app_settings.dispatch_on`) | Repartidores disponibles: "🛵 Pedido disponible en Épico Burger → Centro · Ganas $3.000" |
| Nadie lo toma en `dispatch_timeout_minutes` | Se reenvía a los repartidores y se avisa al admin |
| Repartidor lo toma / lo devuelve | Negocio / se reenvía a los repartidores |
| Aceptado, en camino, entregado, rechazado, cancelado | Cliente (si tocó "Avísame" en su seguimiento, sin cuenta) |
| El negocio cancela uno ya asignado | Ese repartidor |

- **Cómo funciona:** un trigger en `orders` escribe en `push_outbox`; `pg_net` despierta la Edge Function
  `send-push`, que pide los destinatarios a `push_targets()` (la base decide, con las mismas reglas de aislamiento
  que el RLS), cifra con VAPID y envía. Las suscripciones muertas (410) se borran. `pg_cron` corre `push_tick()`
  cada minuto: pedidos sin repartidor y reintentos.
- **Sin Supabase/VAPID (demo):** los avisos se muestran mientras la app está abierta o en otra pestaña.

**Sin CLI (todo desde supabase.com):** los SQL para pegar en el SQL Editor están en `supabase/sql-web/`
(0 revisar · 1 esquema · 2 datos, solo la primera vez · 3 roles de usuarios · 4 activar avisos · 5 permisos de tablas; se regeneran con `npm run sql:web`),
la función en un archivo en `supabase/functions/send-push-web.ts` (`npm run push:bundle`) y las claves se pueden
generar en el navegador con `tools/claves-avisos.html`.

**Activarlo en producción (una vez):**

1. Claves: `npx web-push generate-vapid-keys`. La pública va en `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (Vercel y `.env.local`).
2. Secretos y despliegue de la función:
   ```bash
   supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:tu@correo.com PUSH_WEBHOOK_SECRET=$(openssl rand -hex 24)
   supabase functions deploy send-push
   ```
3. En Supabase → Database → Extensions activa **pg_net** y **pg_cron**, y en el SQL Editor:
   ```sql
   select vault.create_secret('https://<proyecto>.supabase.co/functions/v1/send-push', 'push_function_url');
   select vault.create_secret('<el mismo PUSH_WEBHOOK_SECRET>', 'push_webhook_secret');
   -- si las extensiones no estaban activas cuando corrió la migración:
   select cron.schedule('dam-push-tick', '* * * * *', 'select public.push_tick()');
   ```
4. Prueba: activa los avisos en la cocina, haz un pedido y cierra la app.

En iPhone los avisos solo llegan con la app **instalada** desde Safari (iOS 16.4+); la app lo explica en pantalla.

### Métricas, reportes y administración (Fase 6)

- **`/panel` (dueño):** ventas de hoy, semana y mes, pedidos, ticket promedio, tiempo de preparación, tasa de
  rechazo; gráficos de ventas por día, horas pico, productos más vendidos y métodos de pago (cada gráfico con
  "Ver tabla"). En demo hay un botón para cargar pedidos de muestra de 30 días (y otro para borrarlos).
- **`/panel/reportes`:** rango de fechas (Hoy, Ayer, 7 días, Este mes o fechas a mano), tabla de pedidos con filtro,
  **CSV** (abre en Excel, separador `;`), **PDF/Imprimir** (hoja blanca) y **cierre de caja** (por método de pago,
  pagos sin verificar, efectivo que deben entregar los repartidores, pedidos perdidos).
- **`/admin`:** pedidos en vivo de todos los negocios con alerta de atascados (pendiente > 5 min, sin repartidor
  pasado el tiempo de despacho, listo > 15 min, en camino > 45 min); ventas y **"A cobrar"** por negocio
  (comisión % sobre ventas entregadas sin delivery + mensualidad en "Este mes"); tabla por repartidor.
- **`/admin/negocios`:** crear/editar negocios con editor de colores y vista previa en vivo, comisión, mensualidad,
  visible/oculto; crear cuentas de dueño o cocina, cambiar contraseñas y quitar accesos.
- **`/admin/repartidores`, `/admin/zonas`, `/admin/ajustes`:** alta y suspensión de repartidores, zonas con tarifas,
  despacho, % del repartidor, teléfono de soporte, tasas de cambio y administradores.
- Crear cuentas desde la web necesita `SUPABASE_SERVICE_ROLE_KEY` en Vercel (solo se usa en el servidor, después de
  comprobar que quien pide es admin). Sin ella, el resto del admin funciona.
- **Demo:** `admin@deaquiatumesa.test` / `DeAqui2026!`. En demo el admin se puede ver pero no guarda cambios.

### Fotos y menús (Fase 7)

- **`/admin/imagenes`:** cuántos productos tienen foto en cada negocio. Dentro de cada negocio:
  - **Fotos:** cuadrícula de productos; se toca el cuadro del producto para subir su foto.
  - **Menú completo:** el mismo editor del dueño, para cargar o corregir el menú de cualquier negocio.
  - **Pegar menú:** se pega el menú como texto (una línea por producto con su precio al final; títulos en MAYÚSCULAS
    o con ":" son categorías). Muestra una vista previa y no duplica lo que ya existe.
- **Al subir una foto** (admin o dueño en `/panel/menu`), el navegador: respeta la transparencia si la trae, quita el
  fondo si es un color liso (azul `#0033FF` o blanco), recorta los bordes, la limita a 1400 px y la guarda en WebP.
  Si la foto tiene un fondo real, avisa.
- **Los prompts de ChatGPT no están en la web:** el equipo los prepara fuera (`npm run prompts`, carpeta
  `materiales/negocios/<slug>/`) junto con el menú y las fotos de cada negocio nuevo.

### Cuentas de clientes (Fase 8)

- **Mirar es libre** (inicio, negocios, menús, buscar, carrito). **Para pedir:** cuenta + correo confirmado + foto de la cédula.
  Al tocar *Hacer pedido* sin cuenta, el checkout muestra *Crear cuenta / Entrar* y vuelve al pedido con el carrito intacto.
- **Registro** (`/registro`): nombre, teléfono (WhatsApp), correo y contraseña (mín. 8, con letras y números, sin las
  más comunes). Se confirma el correo y luego **`/cuenta/verificar`**: número de cédula + foto (obligatoria). La foto se
  reduce en el teléfono (máx. 1600 px, sin datos de ubicación) y va a un bucket **privado** que solo lee el admin.
  **Una cédula = una cuenta.**
- **Entrar** (`/entrar`), **recuperar contraseña** (`/recuperar` → enlace por correo → `/nueva-clave`). El enlace no
  revela si el correo existe.
- **Perfil:** datos, estado de la cédula, direcciones guardadas, cambiar contraseña y salir (al salir se borran del
  teléfono los pedidos y datos de esa cuenta). **Mis pedidos** trae los pedidos de la cuenta hechos en cualquier
  teléfono; los pedidos hechos antes sin cuenta pasan a la cuenta al entrar (con su código y token).
- **Checkout:** nombre y teléfono de la cuenta, direcciones guardadas en un toque (máx. 8) y opción de guardar la nueva.
- **Admin → Clientes:** cédulas por revisar con su foto, aprobar o rechazar (con motivo que ve el cliente), bloquear
  (no puede pedir), clave temporal para quien la pida por WhatsApp, y el interruptor **¿cuándo puede pedir un cliente
  nuevo?**: *apenas sube su cédula* (por defecto) o *cuando el admin la aprueba*.
- **En la base de datos** (`20261217000001_customer_accounts.sql`): `place_order` exige sesión, cuenta no bloqueada y
  cédula enviada/aprobada, y frena más de 5 pedidos en 10 minutos por cuenta; sin sesión no se suben comprobantes.
  Probado en `npm run db:test`.
- **Modo demo:** las cuentas de prueba se guardan solo en el navegador (contraseña con hash), sin correos: *recuperar*
  lleva directo a poner la nueva clave.

#### Configurar en Supabase (una vez)

1. **Publica primero la web nueva** y después pega **`supabase/sql-web/6-cuentas-clientes.sql`** en el SQL Editor
   (desde ese momento nadie pide sin cuenta). La última consulta debe dar `true` en las 4 columnas.
2. **Authentication → Sign In / Providers → Email:** *Confirm email* activado; *Minimum password length* 8.
3. **Authentication → URL Configuration:** *Site URL* = la dirección de la web (hoy `https://de-aqui-a-tu-mesa-zexl.vercel.app`).
   En *Redirect URLs* agrega `https://de-aqui-a-tu-mesa-zexl.vercel.app/**` (y `http://localhost:3000/**` para pruebas).
4. **Authentication → Emails → Templates** (así el enlace funciona aunque se abra en otro navegador):
   - *Confirm signup* — asunto `Confirma tu cuenta en De Aquí a Tu Mesa`, enlace:
     `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/cuenta/verificar`
   - *Reset password* — asunto `Cambia tu contraseña`, enlace:
     `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/nueva-clave`
5. **Correos con Gmail (gratis, sin dominio):** crea un Gmail para la app, actívale la verificación en dos pasos y crea
   una *contraseña de aplicación* (Cuenta de Google → Seguridad → Contraseñas de aplicaciones). En **Authentication →
   Emails → SMTP Settings**: host `smtp.gmail.com`, puerto `465`, usuario = el Gmail, contraseña = la de aplicación
   (pégala solo ahí), remitente = el mismo Gmail, nombre `De Aquí a Tu Mesa`. En **Authentication → Rate Limits** sube
   *emails per hour* (p. ej. 60). Cuando haya dominio propio, se cambian solo estos datos (p. ej. a Resend); el código no cambia.
6. **Captcha (Cloudflare Turnstile, gratis):** crea el widget en Cloudflare con la dirección de la web. La clave **pública**
   va en Vercel como `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (redeploy). **Después**, la clave **secreta** se pega en
   **Authentication → Attack Protection → Captcha** (proveedor Turnstile). En ese orden: si se activa primero en
   Supabase, nadie puede entrar hasta que la web tenga la clave pública.

### Rutas de la tienda

| Ruta | Pantalla |
|---|---|
| `/` | Inicio (hero de platos estrella + negocios) |
| `/<negocio>` | Perfil del negocio, menú y carrito (`?p=<producto>` abre ese producto) |
| `/<negocio>/pedido` | Checkout: datos, zona, pago y comprobante |
| `/pedido/<código>?t=<token>` | Seguimiento en vivo y calificación |
| `/pedidos` | Mis pedidos (los de la cuenta y los hechos en este teléfono) |
| `/entrar` · `/registro` · `/recuperar` · `/nueva-clave` | Cuenta del cliente |
| `/cuenta/verificar` | Foto y número de la cédula (obligatorio para pedir) |
| `/perfil` | Datos, cédula, direcciones, contraseña, salir |
| `/buscar?q=` | Buscador global de negocios y productos |

## Conectar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com) (región más cercana: `us-east-1`).
2. Copia `.env.example` a `.env.local` y rellena `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`.
3. Aplica las migraciones y el seed. Con la [CLI de Supabase](https://supabase.com/docs/guides/cli):

   ```bash
   npx supabase link --project-ref <tu-ref>
   ```

   ```bash
   npx supabase db push --include-seed
   ```

   Sin CLI: pega en el SQL Editor, en orden, los archivos de `supabase/migrations/` y luego `supabase/seed.sql`.
4. Crea los usuarios de prueba (admin, un dueño por negocio, cocina de Épico Burger y 3 repartidores):

   ```bash
   npm run db:seed:users
   ```

   | Rol | Correo | Entra a |
   |---|---|---|
   | Admin | `admin@deaquiatumesa.test` | `/admin` |
   | Dueño | `<slug>@deaquiatumesa.test` (ej. `epico-burger@…`) | `/panel` |
   | Cocina | `cocina.epico-burger@deaquiatumesa.test` | `/panel/cocina` |
   | Repartidor | `repartidor1@…` a `repartidor3@…` | `/delivery` |

   Contraseña: `SEED_USERS_PASSWORD` (por defecto `DeAqui2026!`). **Cámbiala antes de producción.**

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` · `npm run typecheck` | ESLint y TypeScript |
| `npm run db:test` | Postgres temporal + migraciones + seed + 127 pruebas de RLS/RPC + prueba de concurrencia (necesita binarios de PostgreSQL 15+, no Docker) |
| `npm run db:seed:sql` | Regenera `supabase/seed.sql` desde `src/config/businesses.seed.ts` |
| `npm run db:seed:users` | Crea los usuarios de prueba en Supabase Auth |
| `npm run prompts` | Regenera `materiales/negocios/<slug>/prompts-imagenes.md` (prompts para ChatGPT) |
| `npm run images` | Copia las fotos de `/materiales/negocios/<slug>/productos/` a `public/products` (recorte de fondo + WebP) |
| `npm run preview:build` | Vista previa estática de la tienda en `preview/site/` (para compartir como página; correr después de `npm run build`) |
| `npm run placeholders` | Copia los emojis Twemoji usados como imagen provisional |
| `npm run db:types` | Genera tipos de Supabase (`supabase link` antes) |

## Estructura

```
src/
  app/
    (store)/           tienda pública: /, /[slug], /buscar, /pedidos, /perfil
    login/             acceso de aliados (negocio, repartidor, admin)
    panel/             panel del negocio (dueño y cocina)
    delivery/          panel del repartidor
    admin/             administración
  components/          UI (marca, layout, tema por negocio, producto, paneles)
  config/              businesses.seed.ts (fuente de verdad del seed), ingredients.ts
  lib/
    supabase/          clientes browser/server/admin + middleware de sesión
    data/              catálogo (Supabase o modo demo) y adaptador del seed
    auth.ts            sesión, requireRole, inicio por rol
    imagePrompt.ts     plantillas de prompts para ChatGPT
supabase/
  migrations/          esquema, funciones/RPC, RLS, storage
  seed.sql             generado
  tests/local/         pruebas de RLS sin Docker
materiales/            material real de los negocios (ver MATERIALES_PENDIENTES.md)
```

## Seguridad (resumen)

- RLS en todas las tablas. Un negocio solo ve sus pedidos, ítems, comprobantes y métricas.
- Los pedidos se crean y cambian **solo por RPC**; el total se calcula en el servidor.
- El rol nunca viene del registro: lo asigna el admin.
- Para pedir: sesión + cédula (foto en bucket privado, solo la lee el admin) + cuenta no bloqueada, comprobado en `place_order`.
- Una cédula por cuenta; máx. 5 pedidos en 10 min por cuenta; captcha opcional (Turnstile) en registro, entrada y recuperación.
- Seguimiento con `tracking_token` además del código (o la sesión del dueño del pedido).
- `SUPABASE_SERVICE_ROLE_KEY` solo se usa en servidor y scripts.

Detalles y razones: [`DECISIONES.md`](./DECISIONES.md).

## Despliegue (Vercel)

1. Importa el repo en Vercel (framework: Next.js).
2. Define las variables de `.env.example` en *Project Settings → Environment Variables*.
3. En Supabase → *Authentication → URL Configuration*, añade el dominio de Vercel a *Site URL* y *Redirect URLs*.

## Cuando haya dominio propio

Se **agrega** el dominio nuevo (no se borra el de Vercel hasta que todo funcione):

1. **Vercel → Settings → Domains:** agrega el dominio y configura el DNS que indica. Deja el `*.vercel.app` redirigiendo al dominio nuevo.
2. **Vercel → Environment Variables:** `NEXT_PUBLIC_SITE_URL` = `https://tudominio.com` → Redeploy.
3. **Supabase → Authentication → URL Configuration:** *Site URL* = el dominio nuevo (los enlaces de los correos lo usan)
   y en *Redirect URLs* agrega `https://tudominio.com/**`.
4. **Cloudflare → Turnstile → el widget → Hostnames:** agrega el dominio nuevo. Las claves no cambian.
5. **Correos (opcional):** cambiar el SMTP de Gmail a Resend con `no-responder@tudominio.com` (SPF, DKIM y DMARC en el DNS).
6. **Avisos:** quien instaló la app o activó avisos en la dirección vieja debe abrir la nueva y volver a activarlos
   (el navegador los guarda por dirección). Los pedidos y datos de la cuenta no se pierden: están en la cuenta.

## Agregar un negocio nuevo

1. El material (menú con precios, logo, fotos, nombre y estilo) va a `materiales/negocios/<slug>/`.
2. Se agrega el negocio a `src/config/businesses.seed.ts`, se generan los prompts de fotos (`npm run prompts`),
   y con las fotos ya hechas se conectan con `npm run images` (WebP optimizado en `public/products/<slug>/`).
3. `npm run sql:negocio -- <slug>` → `supabase/sql-web/negocios/<slug>.sql`. Se pega en el SQL Editor:
   - si el negocio no existe, lo crea con su menú completo;
   - si ya existe, solo actualiza marca, colores y fotos. No toca precios, horarios, datos de pago
     ni productos que el dueño haya cambiado o borrado.
4. Se crea la cuenta del dueño (Authentication + SQL de roles) y él completa **Ajustes** desde su panel.

No vuelvas a ejecutar `2-datos-negocios.sql` cuando ya haya negocios trabajando: pisa sus cambios.
