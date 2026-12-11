# Prompts de imágenes — El Fogón Andino

> Generado desde `src/config/businesses.seed.ts` con `npm run prompts` (no lo edites a mano).

## Cómo usarlo

1. Abre **un solo chat nuevo** en ChatGPT para todo el negocio y pega el **prompt maestro** (paso 0).
2. Producto por producto: adjunta la foto original si dice 📷 y pega su bloque. Un producto por mensaje.
3. Descarga el PNG y guárdalo en `materiales/negocios/el-fogon-andino/productos/` con el **nombre exacto** (ej. `Pizca Andina.png`).
   Si salió con fondo azul #0033FF en vez de transparente, no pasa nada: `npm run images` lo recorta.
4. Si una imagen sale distinta al resto (otro ángulo, otra luz), responde: *"Same angle, light and scale as the previous ones."*

---

## 0. Prompt maestro (pegar primero)

```
You are my food photographer and retoucher for "El Fogón Andino". Its menu website shows every product huge, cut out and floating over a solid color background that changes between products, with its real ingredients flying around it (I will also ask you for those ingredients one by one). I will send you products one by one: sometimes a photo from the current menu, sometimes only a description.

FIDELITY (most important when I attach a photo): recreate the SAME product — same recipe, ingredients, quantities, layer order, bun type and color, cheese, sauces and proportions as the photo. Do not add or remove ingredients, do not invent garnish. If my text lists an ingredient that the photo hides, make it visible.
REMOVE from the photo: fries (unless I say they are part of the product), wooden board, plate, flames, smoke, price tags, packaging, text, logos and the whole background.

STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.

OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.

CONSISTENCY: every image in this chat must share the same camera angle, lens, lighting and scale, as if it were one single photo shoot.
Answer only with the image. Ready? I'll send the first product.
```

---

## 1. ⚡ Hero épico — Pizca Andina

Es el primer producto que se ve al entrar a El Fogón Andino. No hay foto: se crea desde la descripción.
Guárdala como `Pizca Andina - epico.png` (la versión normal también se hace en la sección 2).

```
[Attach the original photo if there is one] EPIC HERO VERSION of "Pizca Andina" — the signature product that opens the website. Same recipe as the photo/description: Caldo de papa, huevo, leche, cilantro y queso. Con arepa.
COMPOSITION — "ingredient burst": the product in the center while its ingredients (fresh cilantro sprig, fried egg, golden french fries, melted cheddar cheese slice) burst outward around it in slow motion, splashes and drops frozen mid-air (1/8000 s high-speed flash look).
LIGHT: cinematic. Warm orange-gold rim light from behind and below (a subtle nod to fire and the grill, but NO flames, NO smoke in the image), soft cool fill from the front, deep contrast, every surface glistening.
Ultra-realistic photography, medium format, f/11, everything tack sharp. Not illustrated, not 3D render, no text, no logos.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

---

## 2. Fotos de producto

### Desayunos

#### Pastelitos Andinos x3 ⭐ — ✨ crear desde cero

Fondo en la app: `#C8553D` · Ingredientes flotantes: Queso, Ají picante

```
Ultra-realistic commercial food photo of "Pastelitos Andinos x3", a andean fried pastries pastelitos: Masa de trigo crujiente rellena de carne, pollo o queso con arroz.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos. Not illustrated, not a 3D render.
```

#### Arepa de Trigo Rellena ⭐ — ✨ crear desde cero

Fondo en la app: `#DDA15E` · Ingredientes flotantes: Queso, Jamón

```
Ultra-realistic commercial food photo of "Arepa de Trigo Rellena", a andean wheat arepa sandwich: Arepa andina de trigo con queso, jamón y mantequilla.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos. Not illustrated, not a 3D render.
```

#### Pizca Andina ⭐ — ✨ crear desde cero

Fondo en la app: `#588157` · Ingredientes flotantes: Cilantro, Huevo, Papa, Queso

```
Ultra-realistic commercial food photo of "Pizca Andina", a andean potato soup with egg: Caldo de papa, huevo, leche, cilantro y queso. Con arepa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos. Not illustrated, not a 3D render.
```

### Almuerzos

#### Pabellón Criollo — ✨ crear desde cero

Fondo en la app: `#9C6644` · Ingredientes flotantes: Pimentón, Cebolla

```
Ultra-realistic commercial food photo of "Pabellón Criollo", a venezuelan pabellon criollo plate: Carne mechada, caraotas, arroz y tajadas.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos. Not illustrated, not a 3D render.
```

#### Mute Tachirense — ✨ crear desde cero

Fondo en la app: `#BC6C25` · Ingredientes flotantes: Maíz, Papa, Cilantro

```
Ultra-realistic commercial food photo of "Mute Tachirense", a hearty corn and meat soup: Sopa espesa de maíz pelado, carne y verduras.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos. Not illustrated, not a 3D render.
```

### Bebidas

#### Chicha Andina — ✨ crear desde cero

Fondo en la app: `#EDE0D4` · Ingredientes flotantes: Canela, Hielo

```
Ultra-realistic commercial food photo of "Chicha Andina", a chicha rice drink glass: Bebida tradicional de arroz fermentado, dulce y cremosa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos. Not illustrated, not a 3D render.
```

#### Café Negro — ✨ crear desde cero

Fondo en la app: `#3D2B1F` · Ingredientes flotantes: Café

```
Ultra-realistic commercial food photo of "Café Negro", a black coffee cup: Guayoyo o negrito, recién colado.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos. Not illustrated, not a 3D render.
```

---

## 3. Ingredientes flotantes (PNG individuales)

Guárdalos en `materiales/negocios/el-fogon-andino/productos/ingredientes/` con el nombre en español (ej. `Lechuga.png`).

#### Queso

```
Ultra-realistic photo of a single melted cheddar cheese slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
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

#### Cilantro

```
Ultra-realistic photo of a single fresh cilantro sprig, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Huevo

```
Ultra-realistic photo of a single fried egg, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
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

#### Cebolla

```
Ultra-realistic photo of a single red onion ring, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Maíz

```
Ultra-realistic photo of a single sweet corn kernels, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Canela

```
Ultra-realistic photo of a single cinnamon stick, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Hielo

```
Ultra-realistic photo of a single ice cube, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Café

```
Ultra-realistic photo of a single roasted coffee beans, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```
