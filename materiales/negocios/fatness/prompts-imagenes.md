# Prompts de imágenes — Fatness

> Generado desde `src/config/businesses.seed.ts` con `npm run prompts` (no lo edites a mano).

## Cómo usarlo

1. Abre **un solo chat nuevo** en ChatGPT para todo el negocio y pega el **prompt maestro** (paso 0).
2. Producto por producto: adjunta la foto original si dice 📷 y pega su bloque. Un producto por mensaje.
3. Descarga el PNG y guárdalo en `materiales/negocios/fatness/productos/` con el **nombre exacto** (ej. `Perro Fatness.png`).
   Si salió con fondo azul #0033FF en vez de transparente, no pasa nada: `npm run images` lo recorta.
4. Si una imagen sale distinta al resto (otro ángulo, otra luz), responde: *"Same angle, light and scale as the previous ones."*

---

## 0. Prompt maestro (pegar primero)

```
You are my food photographer and retoucher for "Fatness". Its menu website shows every product huge, cut out and floating over a solid color background that changes between products, with its real ingredients flying around it (I will also ask you for those ingredients one by one). I will send you products one by one: sometimes a photo from the current menu, sometimes only a description.

FIDELITY (most important when I attach a photo): recreate the SAME product — same recipe, ingredients, quantities, layer order, bun type and color, cheese, sauces and proportions as the photo. Do not add or remove ingredients, do not invent garnish. If my text lists an ingredient that the photo hides, make it visible.
REMOVE from the photo: fries (unless I say they are part of the product), wooden board, plate, flames, smoke, price tags, packaging, text, logos and the whole background.

STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.

OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.

CONSISTENCY: every image in this chat must share the same camera angle, lens, lighting and scale, as if it were one single photo shoot.
Some messages bring their own camera or styling notes (drinks, hot dogs, fries): follow those over the general ones, keeping the same light and scale.
Answer only with the image. Ready? I'll send the first product.
```

---

## 1. ⚡ Hero épico — Perro Fatness

Es el primer producto que se ve al entrar a Fatness. No hay foto: se crea desde la descripción.
Guárdala como `Perro Fatness - epico.png` (la versión normal también se hace en la sección 2).

```
[Attach the original photo if there is one] EPIC HERO VERSION of "Perro Fatness" — the signature product that opens the website. Same recipe as the photo/description: Perro caliente con salchicha polaca, chorifrito y huevo. Pan brioche, cebolla, maíz, papitas cabello de ángel, salsas y queso.
COMPOSITION — "ingredient burst": the product in the center while its ingredients (grilled chorizo sausage, fried egg, sweet corn kernels, melted cheddar cheese slice, red onion ring, golden french fries) burst outward around it in slow motion, splashes and drops frozen mid-air (1/8000 s high-speed flash look).
LIGHT: cinematic. Warm orange-gold rim light from behind and below (a subtle nod to fire and the grill, but NO flames, NO smoke in the image), soft cool fill from the front, deep contrast, every surface glistening.
Ultra-realistic photography, medium format, f/11, everything tack sharp. Not illustrated, not 3D render, no text, no logos.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

---

## 2. Fotos de producto

### Entradas

#### Tequeños — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Queso, Salsa de la casa

```
Ultra-realistic commercial food photo of "Tequeños", a venezuelan tequenos cheese sticks with dipping sauce: Servicio de tequeños de queso acompañados de salsa Big Mac.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Perros calientes

#### Perro Fatness ⭐ — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Chorizo, Huevo, Maíz, Queso, Cebolla, Papa

```
Ultra-realistic commercial food photo of "Perro Fatness", a loaded gourmet hot dog with two sausages and fried egg: Perro caliente con salchicha polaca, chorifrito y huevo. Pan brioche, cebolla, maíz, papitas cabello de ángel, salsas y queso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.
Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Viena — ✨ crear desde cero

Fondo en la app: `#F2B33D` · Ingredientes flotantes: Chorizo, Maíz, Cebolla, Queso

```
Ultra-realistic commercial food photo of "Viena", a classic beef hot dog: Salchicha de carne de res. Pan brioche, cebolla, maíz, papitas cabello de ángel, salsas y queso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.
Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Chorifrito — ✨ crear desde cero

Fondo en la app: `#C8553D` · Ingredientes flotantes: Chorizo, Maíz, Cebolla, Queso

```
Ultra-realistic commercial food photo of "Chorifrito", a smoked chorizo hot dog: Chorizo ahumado de carne de cerdo y res. Pan brioche, cebolla, maíz, papitas cabello de ángel, salsas y queso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.
Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Alemana — ✨ crear desde cero

Fondo en la app: `#D98E32` · Ingredientes flotantes: Chorizo, Maíz, Cebolla, Queso

```
Ultra-realistic commercial food photo of "Alemana", a smoked german pork sausage hot dog: Salchicha de carne de cerdo, ahumada. Pan brioche, cebolla, maíz, papitas cabello de ángel, salsas y queso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.
Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Antioqueño ⭐ — ✨ crear desde cero

Fondo en la app: `#B23A2A` · Ingredientes flotantes: Chorizo, Pimentón, Ají picante, Maíz, Queso

```
Ultra-realistic commercial food photo of "Antioqueño", a spiced colombian chorizo hot dog: Chorizo de cerdo y res con especias naturales (pimentón, ají…). Pan brioche, cebolla, maíz, papitas cabello de ángel, salsas y queso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.
Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Kosaca — ✨ crear desde cero

Fondo en la app: `#D00000` · Ingredientes flotantes: Chorizo, Ají picante, Maíz, Queso

```
Ultra-realistic commercial food photo of "Kosaca", a spicy sausage hot dog: Salchicha picante. Pan brioche, cebolla, maíz, papitas cabello de ángel, salsas y queso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.
Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Selva Negra — ✨ crear desde cero

Fondo en la app: `#6B3A22` · Ingredientes flotantes: Chorizo, Jamón, Maíz, Queso

```
Ultra-realistic commercial food photo of "Selva Negra", a ham chorizo hot dog: Chorizo jamonado. Pan brioche, cebolla, maíz, papitas cabello de ángel, salsas y queso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.
Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Polaca — ✨ crear desde cero

Fondo en la app: `#C98B2B` · Ingredientes flotantes: Chorizo, Chimichurri, Maíz, Queso

```
Ultra-realistic commercial food photo of "Polaca", a polish kielbasa hot dog with mustard seeds: Salchicha de cerdo con hierbas frescas, especias y semillas de mostaza. Pan brioche, cebolla, maíz, papitas cabello de ángel, salsas y queso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.
Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Bavaria — ✨ crear desde cero

Fondo en la app: `#A86A2C` · Ingredientes flotantes: Chorizo, Maíz, Cebolla, Queso

```
Ultra-realistic commercial food photo of "Bavaria", a bavarian sausage hot dog: Salchicha de carne y finas especias. Pan brioche, cebolla, maíz, papitas cabello de ángel, salsas y queso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.
Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Hamburguesas

#### Chesse Burger — ✨ crear desde cero

Fondo en la app: `#F2B33D` · Ingredientes flotantes: Carne, Tocineta, Queso, Tomate, Lechuga

```
Ultra-realistic commercial food photo of "Chesse Burger", a classic bacon cheeseburger: 180 gr de croqueta de res, tocineta, queso amarillo, cebolla morada o caramelizada, tomate, lechuga y salsas. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Pig Burger — ✨ crear desde cero

Fondo en la app: `#E07A5F` · Ingredientes flotantes: Jamón, Tocineta, Queso, Cebolla, Lechuga

```
Ultra-realistic commercial food photo of "Pig Burger", a smoked pork chop burger with bacon and cheese: 200 gr de chuleta de cerdo ahumada, tocineta, queso amarillo, cebolla morada o caramelizada, tomate, lechuga y salsas. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Chicken Burger — ✨ crear desde cero

Fondo en la app: `#E9C46A` · Ingredientes flotantes: Pollo, Champiñón, Tocineta, Queso, Tomate

```
Ultra-realistic commercial food photo of "Chicken Burger", a grilled chicken burger with creamy mushrooms: 180 gr de pechuga asada, champiñones en crema de leche, tocineta, queso amarillo, cebolla morada o caramelizada, tomate, lechuga y salsas. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Mommy Burger ⭐ — ✨ crear desde cero

Fondo en la app: `#D98E32` · Ingredientes flotantes: Queso, Tocineta, Cebolla, Carne

```
Ultra-realistic commercial food photo of "Mommy Burger", a cheese and bacon stuffed beef burger with caramelized onion: 180 gr de croqueta de res rellena de queso amarillo y tocineta, con cebolla caramelizada y salsa americana. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Ranchera ⭐ — ✨ crear desde cero

Fondo en la app: `#D00000` · Ingredientes flotantes: Jalapeño, Chorizo, Maíz, Cebolla, Tomate

```
Ultra-realistic commercial food photo of "Ranchera", a spicy ranch burger with sausage and jalapenos: Picante. 180 gr de croqueta de res, salchicha kosaca, jalapeños, salsa agria, queso blanco, maíz, cebolla morada, tomate y lechuga. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Mechada Burger — ✨ crear desde cero

Fondo en la app: `#9C6644` · Ingredientes flotantes: Carne, Huevo, Tocineta, Queso, Lechuga

```
Ultra-realistic commercial food photo of "Mechada Burger", a shredded beef burger with fried egg and bacon: 150 gr de carne mechada, huevo, tocineta, queso, cebolla morada o caramelizada, tomate, lechuga y salsas. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Bye Gym ⭐ — ✨ crear desde cero

Fondo en la app: `#B23A2A` · Ingredientes flotantes: Carne, Pollo, Jamón, Champiñón, Tomate, Lechuga

```
Ultra-realistic commercial food photo of "Bye Gym", a towering triple protein burger with beef pork chop and chicken: 180 gr de croqueta de res, 200 gr de chuleta de cerdo ahumada, 150 gr de pechuga asada, champiñones en crema de leche, cebolla morada o caramelizada, tomate, lechuga y salsas. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Fitness Burger — ✨ crear desde cero

Fondo en la app: `#6A994E` · Ingredientes flotantes: Lechuga, Carne, Champiñón, Pepinillo, Tomate

```
Ultra-realistic commercial food photo of "Fitness Burger", a bunless lettuce wrapped double beef burger: 360 gr de croqueta de res, tocineta, queso amarillo, champiñones, pepinillos, cebolla morada, tomate y lechuga. Sin pan y sin salsas. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Crispy Burger ⭐ — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Pollo, Pepinillo, Salsa de la casa, Lechuga

```
Ultra-realistic commercial food photo of "Crispy Burger", a crispy fried chicken burger: 200 gr de pollo crispy, salsa de pepinillos y queso crema con cebollín. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Smash Burger ⭐ — ✨ crear desde cero

Fondo en la app: `#F2B33D` · Ingredientes flotantes: Carne, Queso, Pepinillo, Tocineta

```
Ultra-realistic commercial food photo of "Smash Burger", a double smash burger with melted cheese: Doble o triple croqueta de res smash, queso amarillo, pepinillos, tocineta y salsa americana. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Papas a la francesa

#### Papas Clásicas — ✨ crear desde cero

Fondo en la app: `#F2B33D` · Ingredientes flotantes: Papa

```
Ultra-realistic commercial food photo of "Papas Clásicas", a golden french fries: Papas a la francesa con sal.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Papas Cheddar — ✨ crear desde cero

Fondo en la app: `#F4A100` · Ingredientes flotantes: Papa, Queso

```
Ultra-realistic commercial food photo of "Papas Cheddar", a cheddar cheese fries: Papas a la francesa bañadas en queso cheddar.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Papas con Salchicha — ✨ crear desde cero

Fondo en la app: `#D98E32` · Ingredientes flotantes: Papa, Chorizo

```
Ultra-realistic commercial food photo of "Papas con Salchicha", a fries topped with sliced sausage: Papas a la francesa con salchicha viena, alemana o chorifrito.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Papas Salchicha y Cheddar — ✨ crear desde cero

Fondo en la app: `#E07A1F` · Ingredientes flotantes: Papa, Chorizo, Queso

```
Ultra-realistic commercial food photo of "Papas Salchicha y Cheddar", a cheddar fries topped with sliced sausage: Papas a la francesa con salchicha (viena, alemana o chorifrito) y queso cheddar.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Papas Gringas — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Papa, Queso, Tocineta, Maíz

```
Ultra-realistic commercial food photo of "Papas Gringas", a loaded fries with cheddar bacon and corn: Papas a la francesa con cheddar, tocineta y maíz.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Papas Pollo y Cheddar — ✨ crear desde cero

Fondo en la app: `#E9C46A` · Ingredientes flotantes: Papa, Pollo, Queso

```
Ultra-realistic commercial food photo of "Papas Pollo y Cheddar", a loaded fries with grilled chicken and cheddar: Papas a la francesa con trozos de pechuga asada y queso cheddar.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Papas Fatness ⭐ — ✨ crear desde cero

Fondo en la app: `#B8561B` · Ingredientes flotantes: Papa, Carne, Chorizo, Pollo, Queso, Tocineta

```
Ultra-realistic commercial food photo of "Papas Fatness", a huge loaded fries platter with mixed meats cheddar and bacon: Para 3-4 personas: croqueta de res o mechada (180 gr), chuleta ahumada (200 gr), pechuga (200 gr), salchicha polaca, chorizo antioqueño, cheddar, maíz y tocineta sobre papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### ½ Papas Fatness — ✨ crear desde cero

Fondo en la app: `#C8682A` · Ingredientes flotantes: Papa, Chorizo, Queso, Tocineta

```
Ultra-realistic commercial food photo of "½ Papas Fatness", a loaded fries with mixed meats cheddar and bacon: Para 1-2 personas: la misma montaña de carnes, cheddar, maíz y tocineta sobre papas a la francesa, en tamaño personal.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Otros platos

#### Piggy — ✨ crear desde cero

Fondo en la app: `#9C4A1A` · Ingredientes flotantes: Jamón, Salsa de la casa, Lechuga, Papa

```
Ultra-realistic commercial food photo of "Piggy", a smoked pork chop plate with bbq sauce salad and fries: Chuleta de cerdo ahumada con salsa BBQ, acompañada de ensalada (lechuga, tomate y cebolla) y papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Suculento — ✨ crear desde cero

Fondo en la app: `#E9C46A` · Ingredientes flotantes: Pollo, Champiñón, Maíz, Papa

```
Ultra-realistic commercial food photo of "Suculento", a grilled chicken breast plate in creamy mushroom corn sauce with fries: Pechuga a la plancha bañada en crema de leche, champiñones y maíz, acompañada de ensalada y papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Kids

#### Tenders de Pollo — ✨ crear desde cero

Fondo en la app: `#F2B33D` · Ingredientes flotantes: Pollo, Papa

```
Ultra-realistic commercial food photo of "Tenders de Pollo", a crispy chicken tenders with fries: Tenders de pollo con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Mini Burger — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Carne, Queso, Papa

```
Ultra-realistic commercial food photo of "Mini Burger", a kids mini burger: Hamburguesa mini con papas.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Mini Hot Dog — ✨ crear desde cero

Fondo en la app: `#D98E32` · Ingredientes flotantes: Chorizo, Papa

```
Ultra-realistic commercial food photo of "Mini Hot Dog", a kids mini hot dog: Perro caliente mini con papas.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.
Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Cócteles

#### Gin Tonic Frutos Rojos ⭐ — ✨ crear desde cero

Fondo en la app: `#9B2242` · Ingredientes flotantes: Fresa, Mora, Limón, Hielo

```
Ultra-realistic commercial food photo of "Gin Tonic Frutos Rojos", a gin tonic balloon glass with red berries: Ginebra, soda, limón y frutos rojos.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Mojito — ✨ crear desde cero

Fondo en la app: `#52B788` · Ingredientes flotantes: Limón, Hierbabuena, Hielo

```
Ultra-realistic commercial food photo of "Mojito", a mojito cocktail glass with lime and mint: Mojito preparado al momento.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Daiquirí — ✨ crear desde cero

Fondo en la app: `#F28C28` · Ingredientes flotantes: Mango, Fresa, Hielo

```
Ultra-realistic commercial food photo of "Daiquirí", a frozen fruit daiquiri cocktail glass: Daiquirí frapé de fruta.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Piña Colada — ✨ crear desde cero

Fondo en la app: `#FFD60A` · Ingredientes flotantes: Piña, Coco, Hielo

```
Ultra-realistic commercial food photo of "Piña Colada", a pina colada cocktail glass with pineapple wedge: Piña, coco y frapé cremoso.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Blue Margarita — ✨ crear desde cero

Fondo en la app: `#0077B6` · Ingredientes flotantes: Limón, Hielo

```
Ultra-realistic commercial food photo of "Blue Margarita", a blue margarita glass with salted rim: Tequila, blue curaçao, triple sec, limón y azúcar.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Sangría con Frutas — ✨ crear desde cero

Fondo en la app: `#9B2226` · Ingredientes flotantes: Fresa, Piña, Mango, Naranja

```
Ultra-realistic commercial food photo of "Sangría con Frutas", a red sangria pitcher glass with fruit: Sangría con fresa, piña, mango y manzana.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Polvo de Medianoche — ✨ crear desde cero

Fondo en la app: `#3D2B1F` · Ingredientes flotantes: Café, Canela, Hielo

```
Ultra-realistic commercial food photo of "Polvo de Medianoche", a dark coffee liqueur cocktail glass with cinnamon: Licor de café, tequila, vodka y canela.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Chelada Maracuyá — ✨ crear desde cero

Fondo en la app: `#F4A100` · Ingredientes flotantes: Parchita, Limón, Hielo

```
Ultra-realistic commercial food photo of "Chelada Maracuyá", a passion fruit michelada beer glass with salted rim: Cerveza, limón, parchita y sal.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Cuba Libre — ✨ crear desde cero

Fondo en la app: `#6F2C14` · Ingredientes flotantes: Limón, Hielo

```
Ultra-realistic commercial food photo of "Cuba Libre", a cuba libre highball glass with lime: Ron, cola y limón.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Sneyk Pen — ✨ crear desde cero

Fondo en la app: `#C9A27E` · Ingredientes flotantes: Café, Coco, Crema

```
Ultra-realistic commercial food photo of "Sneyk Pen", a creamy whisky coffee cocktail glass: Whisky, licor de café y crema de coco o de leche.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Delta Sunset — ✨ crear desde cero

Fondo en la app: `#F3722C` · Ingredientes flotantes: Limón, Naranja, Hielo

```
Ultra-realistic commercial food photo of "Delta Sunset", a sunset orange cocktail glass: Sambuca, triple sec y limón.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Shots

#### Shot de Tequila — ✨ crear desde cero

Fondo en la app: `#E9C46A` · Ingredientes flotantes: Limón

```
Ultra-realistic commercial food photo of "Shot de Tequila", a tequila shot glass with lime and salt: Tequila con limón y sal.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Submarino — ✨ crear desde cero

Fondo en la app: `#F2B33D` · Ingredientes flotantes: Limón, Hielo

```
Ultra-realistic commercial food photo of "Submarino", a submarino tequila shot inside beer glass: Tequila y cerveza.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Layers — ✨ crear desde cero

Fondo en la app: `#3A86FF` · Ingredientes flotantes: Cereza

```
Ultra-realistic commercial food photo of "Layers", a layered tequila shot glass: Tequila, blue curaçao y granadina en capas.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Bebidas

#### Breeze Ice — ✨ crear desde cero

Fondo en la app: `#48CAE4` · Ingredientes flotantes: Hielo

```
Ultra-realistic commercial food photo of "Breeze Ice", a chilled flavored drink bottle: Bebida Breeze Ice bien fría.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Refresco — ✨ crear desde cero

Fondo en la app: `#C1121F` · Ingredientes flotantes: Hielo

```
Ultra-realistic commercial food photo of "Refresco", a soda glass with ice: Refresco bien frío.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Nestea — ✨ crear desde cero

Fondo en la app: `#BC6C25` · Ingredientes flotantes: Limón, Hielo

```
Ultra-realistic commercial food photo of "Nestea", a iced tea glass with lemon: Té frío, normal o con frutas.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Jugo Natural — ✨ crear desde cero

Fondo en la app: `#FFB703` · Ingredientes flotantes: Piña, Mango, Fresa

```
Ultra-realistic commercial food photo of "Jugo Natural", a fresh fruit juice glass: Jugo de fruta natural.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Merengada — ✨ crear desde cero

Fondo en la app: `#F28482` · Ingredientes flotantes: Fresa, Crema, Mango

```
Ultra-realistic commercial food photo of "Merengada", a fruit milkshake glass: Fruta, leche y helado.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Frappé — ✨ crear desde cero

Fondo en la app: `#FFD166` · Ingredientes flotantes: Mango, Limón, Hielo

```
Ultra-realistic commercial food photo of "Frappé", a frozen fruit frappe glass: Fruta frapé con hielo.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Limonada de Coco — ✨ crear desde cero

Fondo en la app: `#F5EBE0` · Ingredientes flotantes: Coco, Limón, Hielo

```
Ultra-realistic commercial food photo of "Limonada de Coco", a creamy coconut lemonade glass: Limonada cremosa de coco.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Toddy — ✨ crear desde cero

Fondo en la app: `#5E3023` · Ingredientes flotantes: Chocolate, Hielo

```
Ultra-realistic commercial food photo of "Toddy", a chocolate milk glass: Toddy frío.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Cerveza — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Hielo, Limón

```
Ultra-realistic commercial food photo of "Cerveza", a cold beer bottle: Cerveza nacional bien fría.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Postres

#### Brownie con Helado — ✨ crear desde cero

Fondo en la app: `#5E3023` · Ingredientes flotantes: Chocolate, Crema

```
Ultra-realistic commercial food photo of "Brownie con Helado", a warm chocolate brownie with ice cream scoop: Brownie de chocolate con helado.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

---

## 3. Ingredientes flotantes (PNG individuales)

Guárdalos en `materiales/negocios/fatness/productos/ingredientes/` con el nombre en español (ej. `Lechuga.png`).

#### Queso

```
Ultra-realistic photo of a single melted cheddar cheese slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Salsa de la casa

```
Ultra-realistic photo of a single drop of creamy white sauce, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Chorizo

```
Ultra-realistic photo of a single grilled chorizo sausage, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Huevo

```
Ultra-realistic photo of a single fried egg, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Maíz

```
Ultra-realistic photo of a single sweet corn kernels, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Cebolla

```
Ultra-realistic photo of a single red onion ring, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Papa

```
Ultra-realistic photo of a single golden french fries, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pimentón

```
Ultra-realistic photo of a single red bell pepper slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Ají picante

```
Ultra-realistic photo of a single red chili pepper, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Jamón

```
Ultra-realistic photo of a single folded ham slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Chimichurri

```
Ultra-realistic photo of a single fresh parsley and chimichurri sprig, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Carne

```
Ultra-realistic photo of a single juicy grilled beef patty, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Tocineta

```
Ultra-realistic photo of a single crispy bacon strip, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Tomate

```
Ultra-realistic photo of a single fresh tomato slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Lechuga

```
Ultra-realistic photo of a single fresh green lettuce leaf, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pollo

```
Ultra-realistic photo of a single roasted chicken drumstick, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Champiñón

```
Ultra-realistic photo of a single sliced mushroom, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Jalapeño

```
Ultra-realistic photo of a single sliced green jalapeño pepper rings, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pepinillo

```
Ultra-realistic photo of a single pickle slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Fresa

```
Ultra-realistic photo of a single fresh strawberry, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Mora

```
Ultra-realistic photo of a single fresh blackberry, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Limón

```
Ultra-realistic photo of a single lemon slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Hielo

```
Ultra-realistic photo of a single ice cube, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Hierbabuena

```
Ultra-realistic photo of a single fresh mint leaves, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Mango

```
Ultra-realistic photo of a single ripe mango cube, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Piña

```
Ultra-realistic photo of a single pineapple chunk, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Coco

```
Ultra-realistic photo of a single half coconut, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Naranja

```
Ultra-realistic photo of a single orange slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Café

```
Ultra-realistic photo of a single roasted coffee beans, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Canela

```
Ultra-realistic photo of a single cinnamon stick, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Parchita

```
Ultra-realistic photo of a single halved passion fruit, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Crema

```
Ultra-realistic photo of a single dollop of whipped cream, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Cereza

```
Ultra-realistic photo of a single pair of red cherries, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Chocolate

```
Ultra-realistic photo of a single chocolate chunk, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```
