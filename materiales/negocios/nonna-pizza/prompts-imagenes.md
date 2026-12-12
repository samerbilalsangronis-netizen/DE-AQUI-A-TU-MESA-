# Prompts de imágenes — Nonna Pizza

> Generado desde `src/config/businesses.seed.ts` con `npm run prompts` (no lo edites a mano).

## Cómo usarlo

1. Abre **un solo chat nuevo** en ChatGPT para todo el negocio y pega el **prompt maestro** (paso 0).
2. Producto por producto: adjunta la foto original si dice 📷 y pega su bloque. Un producto por mensaje.
3. Descarga el PNG y guárdalo en `materiales/negocios/nonna-pizza/productos/` con el **nombre exacto** (ej. `La Andina.png`).
   Si salió con fondo azul #0033FF en vez de transparente, no pasa nada: `npm run images` lo recorta.
4. Si una imagen sale distinta al resto (otro ángulo, otra luz), responde: *"Same angle, light and scale as the previous ones."*

---

## 0. Prompt maestro (pegar primero)

```
You are my food photographer and retoucher for "Nonna Pizza". Its menu website shows every product huge, cut out and floating over a solid color background that changes between products, with its real ingredients flying around it (I will also ask you for those ingredients one by one). I will send you products one by one: sometimes a photo from the current menu, sometimes only a description.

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

## 1. ⚡ Hero épico — La Andina

Es el primer producto que se ve al entrar a Nonna Pizza. No hay foto: se crea desde la descripción.
Guárdala como `La Andina - epico.png` (la versión normal también se hace en la sección 2).

```
[Attach the original photo if there is one] EPIC HERO VERSION of "La Andina" — the signature product that opens the website. Same recipe as the photo/description: Jamón, maíz tierno, queso ahumado y champiñones.
COMPOSITION — "ingredient burst": the product in the center while its ingredients (folded ham slice, sweet corn kernels, sliced mushroom, melted cheddar cheese slice) burst outward around it in slow motion, splashes and drops frozen mid-air (1/8000 s high-speed flash look).
LIGHT: cinematic. Warm orange-gold rim light from behind and below (a subtle nod to fire and the grill, but NO flames, NO smoke in the image), soft cool fill from the front, deep contrast, every surface glistening.
Ultra-realistic photography, medium format, f/11, everything tack sharp. Not illustrated, not 3D render, no text, no logos.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

---

## 2. Fotos de producto

### Pizzas

#### La Margarita ⭐ — ✨ crear desde cero

Fondo en la app: `#D7263D` · Ingredientes flotantes: Tomate, Albahaca, Queso

```
Ultra-realistic commercial food photo of "La Margarita", a margherita pizza: Salsa de tomate casera, mozzarella fresca y albahaca.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Pepperoni Lover ⭐ — ✨ crear desde cero

Fondo en la app: `#9E2A2B` · Ingredientes flotantes: Pepperoni, Queso, Ají picante

```
Ultra-realistic commercial food photo of "Pepperoni Lover", a pepperoni pizza: Doble pepperoni, mozzarella y orégano.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### La Andina ⭐ — ✨ crear desde cero

Fondo en la app: `#E09F3E` · Ingredientes flotantes: Jamón, Maíz, Champiñón, Queso

```
Ultra-realistic commercial food photo of "La Andina", a ham corn and mushroom pizza: Jamón, maíz tierno, queso ahumado y champiñones.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Cuatro Quesos — ✨ crear desde cero

Fondo en la app: `#F4D35E` · Ingredientes flotantes: Queso, Albahaca

```
Ultra-realistic commercial food photo of "Cuatro Quesos", a four cheese pizza: Mozzarella, queso de año, parmesano y queso azul.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Pastas

#### Lasaña de la Nonna — ✨ crear desde cero

Fondo en la app: `#BC4749` · Ingredientes flotantes: Tomate, Queso, Albahaca

```
Ultra-realistic commercial food photo of "Lasaña de la Nonna", a lasagna portion: Capas de pasta, boloñesa, bechamel y queso gratinado.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Spaghetti al Pesto — ✨ crear desde cero

Fondo en la app: `#386641` · Ingredientes flotantes: Albahaca, Ajo, Queso

```
Ultra-realistic commercial food photo of "Spaghetti al Pesto", a spaghetti with pesto: Pesto de albahaca fresca, parmesano y nueces.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Bebidas

#### Refresco 1,5 L — ✨ crear desde cero

Fondo en la app: `#9B2226` · Ingredientes flotantes: Hielo

```
Ultra-realistic commercial food photo of "Refresco 1,5 L", a soda bottle: Coca-Cola, Pepsi o Frescolita.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

---

## 3. Ingredientes flotantes (PNG individuales)

Guárdalos en `materiales/negocios/nonna-pizza/productos/ingredientes/` con el nombre en español (ej. `Lechuga.png`).

#### Tomate

```
Ultra-realistic photo of a single fresh tomato slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Albahaca

```
Ultra-realistic photo of a single fresh basil leaf, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Queso

```
Ultra-realistic photo of a single melted cheddar cheese slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pepperoni

```
Ultra-realistic photo of a single pepperoni slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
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

#### Maíz

```
Ultra-realistic photo of a single sweet corn kernels, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Champiñón

```
Ultra-realistic photo of a single sliced mushroom, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Ajo

```
Ultra-realistic photo of a single garlic bulb, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Hielo

```
Ultra-realistic photo of a single ice cube, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```
