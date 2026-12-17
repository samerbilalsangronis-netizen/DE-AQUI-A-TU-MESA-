# Materiales pendientes

> Revisión: **Fase 2, Épico** (11/12/2026). Antes: Fase 1. La carpeta `/materiales` no existía: se creó con plantillas
> (`info.md` por negocio, `zonas.md`, `repartidores.md`). Todo lo que falta está marcado con
> `// PLACEHOLDER` en `src/config/businesses.seed.ts`.

## Plataforma

| Material | Estado |
|---|---|
| Logo "De Aquí a Tu Mesa" (`plataforma/logo.png` / SVG) | ❌ (se usa un logo SVG provisional) |
| Ícono cuadrado de la app (`plataforma/logo-icono.png`) | ❌ (ícono SVG provisional) |
| Referencias visuales | ✅ video de transiciones (`plataforma/referencias/`) |
| Zonas y tarifas (`zonas.md`) | ❌ (7 zonas de ejemplo) |
| Repartidores (`repartidores.md`) | ❌ (3 de ejemplo; ahora se pueden crear desde `/admin/repartidores`) |
| Comisión o mensualidad de cada negocio | ❌ (se carga en `/admin/negocios`; hoy todos en 0) |
| `SUPABASE_SERVICE_ROLE_KEY` en Vercel | ❓ necesaria para crear cuentas desde `/admin` |

## Por negocio

| Negocio | Nombre | Colores | Frase | Logo | Menú | Precios | Datos de pago | Fotos | Teléfono / dirección / horario |
|---|---|---|---|---|---|---|---|---|---|
| Épico Burger | ✅ | ✅ (negro + brasas) | ✅ | ✅ recortado del menú | ✅ del PDF (30 productos) | ✅ COP, salvo Refresco y Nestea | ❌ | ✅ 30 productos + 30 ingredientes (ChatGPT) | ❌ |
| Nonna Pizza *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Al Medina *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Dulce Páramo *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Fatness | ✅ | ✅ (beige + negro del menú) | ❌ (provisional) | ✅ recortado del menú | ✅ del PDF (56 productos) | ❌ el menú no trae precios (hay estimados) | ❌ | ✅ 56 productos + 7 ingredientes (ChatGPT) | ❌ |
| Pollos La Montaña *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Fresca Vida *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Guerreros | ✅ | ✅ (rojo + amarillo del menú) | ❌ (provisional) | ✅ (logo claro, oscuro e ícono G; falta versión en alta) | ✅ de la foto del menú (33 productos) | ✅ COP; faltan Entradas y Adicionales; confirmar hamburguesas | ❌ | ✅ 32 de 33 (falta Empanada Mexicana) | ❌ |

Nonna Pizza, Al Medina, Dulce Páramo, Pollos La Montaña y Fresca Vida siguen siendo **inventados** (la tabla del brief venía vacía). Si tus negocios reales son
otros, basta con reemplazar las entradas en `src/config/businesses.seed.ts` (o dejar su material
en `/materiales/negocios/<slug>/` y lo cargo yo).

## Prompts de imágenes

✅ Épico: prompt maestro + "mejorar foto" para los 19 productos con foto + "crear desde cero" para bebidas, cócteles y papas, y **`epico-burger/CHICAGO-HERO-EPICO.md`** para el hero.
✅ Fatness: paquete completo en **`fatness/chatgpt/`** (prompt maestro, versión épica del Perro Fatness, 56 productos y 7 ingredientes nuevos; los demás ingredientes se reutilizan de Épico).
✅ Generados para los 8 negocios en `materiales/negocios/<slug>/prompts-imagenes.md`
(se regeneran con `npm run prompts` cada vez que cambie el menú).

## Próximo paso sugerido

1. Épico: completa en `info.md` teléfono, dirección, horario, datos de pago y precios de Refresco/Nestea. Fotos ✅.
2. Fatness: precios de todo el menú (y de adicionales/salchichas extra), teléfono, dirección, horario, datos de pago y frase de marca. Fotos ✅ (la ½ Papas Fatness usa la foto de la grande).
3. Repite con los otros negocios reales.
4. Carga la comisión de cada negocio en `/admin/negocios` y las zonas reales en `/admin/zonas`.
5. Completa `zonas.md` con los sectores reales de La Grita y sus tarifas.
