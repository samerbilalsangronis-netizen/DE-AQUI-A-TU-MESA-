# Materiales pendientes

> Revisión: **Fase 1** (11/12/2026). La carpeta `/materiales` no existía: se creó con plantillas
> (`info.md` por negocio, `zonas.md`, `repartidores.md`). Todo lo que falta está marcado con
> `// PLACEHOLDER` en `src/config/businesses.seed.ts`.

## Plataforma

| Material | Estado |
|---|---|
| Logo "De Aquí a Tu Mesa" (`plataforma/logo.png` / SVG) | ❌ (se usa un logo SVG provisional) |
| Ícono cuadrado de la app (`plataforma/logo-icono.png`) | ❌ (ícono SVG provisional) |
| Referencias visuales | ❌ (se siguió la descripción del brief) |
| Zonas y tarifas (`zonas.md`) | ❌ (7 zonas de ejemplo) |
| Repartidores (`repartidores.md`) | ❌ (3 de ejemplo) |

## Por negocio

| Negocio | Nombre | Colores | Frase | Logo | Menú | Precios | Datos de pago | Fotos | Teléfono / dirección / horario |
|---|---|---|---|---|---|---|---|---|---|
| Épico Burger | ✅ | ✅ (principal) | ✅ | ❌ | ⚠️ 2 productos del brief, resto inventado | ❌ | ❌ | ❌ | ❌ |
| Nonna Pizza *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Al Medina *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Dulce Páramo *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| El Fogón Andino *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Pollos La Montaña *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Fresca Vida *(ejemplo)* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

Los negocios 2–7 son **inventados** (la tabla del brief venía vacía). Si tus negocios reales son
otros, basta con reemplazar las entradas en `src/config/businesses.seed.ts` (o dejar su material
en `/materiales/negocios/<slug>/` y lo cargo yo).

## Prompts de imágenes

✅ Generados para los 7 negocios en `materiales/negocios/<slug>/prompts-imagenes.md`
(se regeneran con `npm run prompts` cada vez que cambie el menú).

## Próximo paso sugerido

1. Completa `materiales/negocios/epico-burger/info.md` y deja su menú (`menu.jpg`/`pdf`/`txt`).
2. Repite con los otros negocios reales.
3. Completa `zonas.md` con los sectores reales de La Grita y sus tarifas.
