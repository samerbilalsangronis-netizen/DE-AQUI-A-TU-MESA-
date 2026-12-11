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
| Repartidores (`repartidores.md`) | ❌ (3 de ejemplo) |

## Por negocio

| Negocio | Nombre | Colores | Frase | Logo | Menú | Precios | Datos de pago | Fotos | Teléfono / dirección / horario |
|---|---|---|---|---|---|---|---|---|---|
| Épico Burger | ✅ | ✅ (negro + brasas) | ✅ | ✅ recortado del menú | ✅ del PDF (30 productos) | ✅ COP, salvo Refresco y Nestea | ❌ | ⚠️ 12 recortes automáticos; faltan las de ChatGPT | ❌ |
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

✅ Épico: prompt maestro + "mejorar foto" para los 19 productos con foto + "crear desde cero" para bebidas, cócteles y papas, y **`epico-burger/CHICAGO-HERO-EPICO.md`** para el hero.
✅ Generados para los 7 negocios en `materiales/negocios/<slug>/prompts-imagenes.md`
(se regeneran con `npm run prompts` cada vez que cambie el menú).

## Próximo paso sugerido

1. Épico: genera las fotos con ChatGPT siguiendo `epico-burger/chatgpt/LEEME.md` (empieza por la 01 Chicago y sus ingredientes), y completa en `info.md` teléfono, dirección, horario, datos de pago y precios de Refresco/Nestea.
2. Repite con los otros negocios reales.
3. Completa `zonas.md` con los sectores reales de La Grita y sus tarifas.
