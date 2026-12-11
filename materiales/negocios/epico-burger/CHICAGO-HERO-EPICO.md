# ⚡ Chicago: prompt épico para el hero principal

La Chicago ($40.000) es lo **primero que se ve** al entrar a Épico Burger, y también aparece en la portada de la app. Por eso lleva una sesión aparte, más ambiciosa que el resto del menú.

**Foto de referencia:** `productos/originales/Chicago.jpg` (adjúntala SIEMPRE).

**Capas reales, leídas de la foto del menú (de abajo hacia arriba):**

1. Pan inferior
2. Lechuga crespa
3. Salsa blanca
4. Rodaja de tomate
5. Aros de cebolla morada
6. Carne 1
7. Queso cheddar
8. Tocineta (lonjas anchas y caídas)
9. Carne 2
10. Queso cheddar
11. **Huevo frito** (la descripción lo trae pero en la foto no se ve, así que lo agregamos)
12. Pan brioche dorado y brillante

---

## Paso 0: abrir un chat NUEVO y pegar esto

```
You are a world-class food photographer and retoucher. We are creating the hero image of a burger brand's website: the product appears huge, cut out and floating over a solid yellow background (#F2B705), with its ingredients orbiting around it while the page animates. It must look like a multi-million-dollar fast-food campaign, but 100% faithful to the real burger I'll attach.

Rules for every image in this chat:
- Ultra-realistic photography (never illustration, never 3D render look). Medium-format camera, 100 mm macro, f/11, everything tack sharp, high-speed flash (1/8000 s) so anything in the air looks frozen.
- Same camera for all images: 3/4 front view, slightly from below (heroic angle), product tilted about 5°.
- Light: soft key light top-left, strong warm golden rim light from behind and below (a nod to the grill), soft cool fill from the front. Deep contrast, glistening surfaces, appetizing natural colors.
- OUTPUT: PNG with transparent background. If you can't do transparency: perfectly flat solid pure blue #0033FF (no gradient, no floor, no shadow, no vignette).
- Square 1:1, 2048×2048, product fully inside the frame with margin, crisp clean edges with no halo.
- No flames, no smoke, no board, no plate, no fries, no text, no price tags, no logos.
Answer only with images. Ready?
```

---

## Opción A ⭐ (recomendada para la transición): "La Torre" en explosión

Las capas quedan **separadas y levitando en un solo eje**. En la app, la hamburguesa entra así y las capas se "arman" con el gesto.

```
[Attach Chicago.jpg] This is the real "Chicago" burger. Recreate EXACTLY this burger (same bun, same two thick seared patties, same wide bacon slices, same orange cheddar, same lettuce, tomato and red onion), and ADD one fried egg with a glossy runny yolk, as the recipe says.

COMPOSITION — "levitating tower": the burger exploded vertically in slow motion, every layer floating 2–4 cm apart on ONE vertical axis, each layer rotated slightly (2–6°) in alternating directions for energy. Order from TOP to BOTTOM:
1. glossy golden toasted brioche top bun (with a light shine and subtle toasted marks)
2. fried egg, yolk intact and shiny, crispy lacy edges
3. melted cheddar slice draping and dripping
4. thick juicy seared beef patty with visible char and juices
5. two wide crispy-edged bacon slices, curling
6. melted cheddar slice with long stretchy cheese strings connecting to the patty above and below
7. second thick seared beef patty
8. red onion rings
9. thick fresh tomato slice with water droplets
10. creamy white sauce drops floating
11. crisp curly green lettuce leaf with water droplets
12. toasted bottom bun

Frozen in the air between the layers: a few sesame-free bun crumbs, little sauce and juice droplets, two or three tiny cheese strings. Nothing else.
The tower is taller than wide but must fit fully inside the square frame. Transparent background PNG (or flat #0033FF).
```

---

## Opción B: "El Monumento" armado, con ingredientes en el aire

La hamburguesa va completa y armada, más grande que la vida, y alrededor caen sus ingredientes. Sirve como foto principal del producto y en el carrito.

```
[Attach Chicago.jpg] Recreate EXACTLY this "Chicago" burger fully assembled, and add a fried egg with a glossy yolk peeking out between the top patty and the top bun. Make it look monumental: shot from slightly below, as if it were a skyscraper.
Melted cheddar flowing down the sides in thick glossy drips, bacon slices hanging out over the edge, the lettuce frills fresh and crisp, a single drop of sauce falling from the bottom.
Around the burger, frozen mid-air at different depths (some in front, slightly blurred by depth; some behind): two crispy bacon strips, a cheddar slice bending in the air, one tomato slice, two red onion rings, a lettuce leaf. They must NOT touch or cover the burger: keep the burger 100% visible.
Transparent background PNG (or flat #0033FF), square, all elements inside the frame.
```

---

## Ingredientes sueltos para que orbiten en el hero

Pégalos en **el mismo chat**, uno por mensaje, para que salgan con la misma luz. Guarda cada uno en `productos/ingredientes/` con el nombre exacto que va entre paréntesis:

```
Same light and camera as the burger. A single [INGREDIENT] floating in mid-air, slightly rotated, ultra-realistic, tack sharp, fresh and glossy. Transparent background PNG (or flat #0033FF). Square 1:1, ingredient centered filling 70% of the frame, no shadow, nothing else.
```

| Reemplaza `[INGREDIENT]` por | Guardar como |
|---|---|
| `crispy wavy bacon strip, deep red and golden` | `Tocineta.png` |
| `slice of orange cheddar cheese, slightly melted and bending` | `Queso.png` |
| `fried egg, sunny side up, glossy runny yolk, lacy crispy edges` | `Huevo.png` |
| `curly crisp green lettuce leaf with water droplets` | `Lechuga.png` |
| `thick fresh tomato slice with water droplets` | `Tomate.png` |
| `red onion ring, glossy, translucent layers` | `Cebolla.png` |
| `thick seared beef burger patty with char marks and juices` | `Carne.png` |

---

## Si algo sale mal, responde en el mismo chat:

| Problema | Respuesta |
|---|---|
| Inventó ingredientes o cambió el pan | `Keep it faithful to the attached photo: same bun, same patties, same bacon. Remove anything that isn't in the recipe.` |
| Salió con fondo, tabla o llamas | `Remove everything except the burger. Transparent background (or flat #0033FF).` |
| Se ve como dibujo o 3D | `More photographic: real food texture, real imperfections, macro detail. Not CGI.` |
| La torre se sale del cuadro | `Zoom out: the whole tower must fit inside the square with margin.` |
| No se ve el huevo | `Make the fried egg clearly visible, yolk facing the camera.` |

---

## Después de generar

1. Guarda la imagen como `materiales/negocios/epico-burger/productos/Chicago.png`. Esa reemplaza el recorte automático. Si haces la Opción A **y** la B, guarda la B también como `Chicago - monumento.png`.
2. Corre `npm run images` (o avísame): se optimiza a WebP y aparece en el hero con sus ingredientes flotando.
