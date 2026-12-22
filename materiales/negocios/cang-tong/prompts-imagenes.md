# Prompts de imágenes — Cang Tong

> Generado desde `src/config/businesses.seed.ts` con `npm run prompts` (no lo edites a mano).

## Cómo usarlo

1. Abre **un solo chat nuevo** en ChatGPT para todo el negocio y pega el **prompt maestro** (paso 0).
2. Producto por producto: adjunta la foto original si dice 📷 y pega su bloque. Un producto por mensaje.
3. Descarga el PNG y guárdalo en `materiales/negocios/cang-tong/productos/` con el **nombre exacto** (ej. `Arroz Cang Tong.png`).
   Si salió con fondo azul #0033FF en vez de transparente, no pasa nada: `npm run images` lo recorta.
4. Si una imagen sale distinta al resto (otro ángulo, otra luz), responde: *"Same angle, light and scale as the previous ones."*

---

## 0. Prompt maestro (pegar primero)

```
You are my food photographer and retoucher for "Cang Tong". Its menu website shows every product huge, cut out and floating over a solid color background that changes between products, with its real ingredients flying around it (I will also ask you for those ingredients one by one). I will send you products one by one: sometimes a photo from the current menu, sometimes only a description.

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

## 1. ⚡ Hero épico — Arroz Cang Tong

Es el primer producto que se ve al entrar a Cang Tong. No hay foto: se crea desde la descripción.
Guárdala como `Arroz Cang Tong - epico.png` (la versión normal también se hace en la sección 2).

```
[Attach the original photo if there is one] EPIC HERO VERSION of "Arroz Cang Tong" — the signature product that opens the website. Same recipe as the photo/description: Arroz frito de la casa con pollo, camarón y cerdo.
COMPOSITION — "ingredient burst": the product in the center while its ingredients (scoop of chinese fried rice, roasted chicken drumstick, cooked pink shrimp, glazed char siu pork slice, chopped green scallion) burst outward around it in slow motion, splashes and drops frozen mid-air (1/8000 s high-speed flash look).
LIGHT: cinematic. Warm orange-gold rim light from behind and below (a subtle nod to fire and the grill, but NO flames, NO smoke in the image), soft cool fill from the front, deep contrast, every surface glistening.
Ultra-realistic photography, medium format, f/11, everything tack sharp. Not illustrated, not 3D render, no text, no logos.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

---

## 2. Fotos de producto

### Arroz frito

#### Arroz Cang Tong ⭐ — ✨ crear desde cero

Fondo en la app: `#D62828` · Ingredientes flotantes: Arroz, Pollo, Camarón, Cerdo, Cebollín

```
Ultra-realistic commercial food photo of "Arroz Cang Tong", a chinese fried rice with chicken, shrimp and char siu pork: Arroz frito de la casa con pollo, camarón y cerdo.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz para Dos ⭐ — ✨ crear desde cero

Fondo en la app: `#E85D04` · Ingredientes flotantes: Arroz, Jamón, Pollo, Camarón, Cerdo

```
Ultra-realistic commercial food photo of "Arroz para Dos", a large plate of chinese special fried rice with ham, chicken, shrimp and pork for two: Arroz frito con jamón, pollo, camarón y cerdo, para dos personas.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz Familiar (4 personas) ⭐ — ✨ crear desde cero

Fondo en la app: `#9D0208` · Ingredientes flotantes: Arroz, Jamón, Pollo, Camarón, Cerdo, Papa

```
Ultra-realistic commercial food photo of "Arroz Familiar (4 personas)", a big family platter of chinese special fried rice with french fries on the side: Arroz frito con jamón, pollo, camarón y cerdo + servicio de papas. Para 4 personas.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz con Pollo y Camarones — ✨ crear desde cero

Fondo en la app: `#F48C06` · Ingredientes flotantes: Arroz, Pollo, Camarón, Cebollín

```
Ultra-realistic commercial food photo of "Arroz con Pollo y Camarones", a chinese fried rice with chicken and shrimp: Arroz frito con pollo y camarones.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz con Camarón y Cerdo — ✨ crear desde cero

Fondo en la app: `#DC2F02` · Ingredientes flotantes: Arroz, Camarón, Cerdo, Cebollín

```
Ultra-realistic commercial food photo of "Arroz con Camarón y Cerdo", a chinese fried rice with shrimp and char siu pork: Arroz frito con camarón y cerdo.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz con Cerdo y Pollo — ✨ crear desde cero

Fondo en la app: `#E76F51` · Ingredientes flotantes: Arroz, Cerdo, Pollo, Cebollín

```
Ultra-realistic commercial food photo of "Arroz con Cerdo y Pollo", a chinese fried rice with char siu pork and chicken: Arroz frito con cerdo y pollo.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz con Jamón, Pollo y Camarones — ✨ crear desde cero

Fondo en la app: `#F4A261` · Ingredientes flotantes: Arroz, Jamón, Pollo, Camarón

```
Ultra-realistic commercial food photo of "Arroz con Jamón, Pollo y Camarones", a chinese fried rice with ham, chicken and shrimp: Arroz frito con jamón, pollo y camarones.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz con Jamón, Pollo y Cerdo — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Arroz, Jamón, Pollo, Cerdo

```
Ultra-realistic commercial food photo of "Arroz con Jamón, Pollo y Cerdo", a chinese fried rice with ham, chicken and char siu pork: Arroz frito con jamón, pollo y cerdo.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz con Jamón y Camarones — ✨ crear desde cero

Fondo en la app: `#F28C6B` · Ingredientes flotantes: Arroz, Jamón, Camarón, Cebollín

```
Ultra-realistic commercial food photo of "Arroz con Jamón y Camarones", a chinese fried rice with ham and shrimp: Arroz frito con jamón y camarones.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz con Jamón y Cerdo — ✨ crear desde cero

Fondo en la app: `#C8553D` · Ingredientes flotantes: Arroz, Jamón, Cerdo, Cebollín

```
Ultra-realistic commercial food photo of "Arroz con Jamón y Cerdo", a chinese fried rice with ham and char siu pork: Arroz frito con jamón y cerdo.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz con Jamón y Pollo — ✨ crear desde cero

Fondo en la app: `#F2B33D` · Ingredientes flotantes: Arroz, Jamón, Pollo, Cebollín

```
Ultra-realistic commercial food photo of "Arroz con Jamón y Pollo", a chinese fried rice with ham and chicken: Arroz frito con jamón y pollo.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz con Jamón — ✨ crear desde cero

Fondo en la app: `#F4C430` · Ingredientes flotantes: Arroz, Jamón, Huevo, Cebollín

```
Ultra-realistic commercial food photo of "Arroz con Jamón", a chinese fried rice with diced ham: Arroz frito con jamón.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Arroz solo Vegetales — ✨ crear desde cero

Fondo en la app: `#6A994E` · Ingredientes flotantes: Arroz, Zanahoria, Germinado, Cebollín

```
Ultra-realistic commercial food photo of "Arroz solo Vegetales", a chinese vegetable fried rice: Arroz frito con vegetales.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Platos combinados

#### Rice Colling ⭐ — ✨ crear desde cero

Fondo en la app: `#D62828` · Ingredientes flotantes: Arroz, Germinado, Pollo, Jamón

```
Ultra-realistic commercial food photo of "Rice Colling", a chinese combination plate served together on one oval plate with special fried rice and chop suey: Arroz especial + chop suey especial.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Combinado 1 — ✨ crear desde cero

Fondo en la app: `#E85D04` · Ingredientes flotantes: Arroz, Germinado, Zanahoria

```
Ultra-realistic commercial food photo of "Combinado 1", a chinese combination plate served together on one oval plate with fried rice, chop suey and a spring roll: Arroz especial, chop suey y lumpia.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Combinado 2 — ✨ crear desde cero

Fondo en la app: `#DC2F02` · Ingredientes flotantes: Arroz, Germinado, Pollo

```
Ultra-realistic commercial food photo of "Combinado 2", a chinese combination plate served together on one oval plate with fried rice, chop suey and sweet and sour chicken: Arroz especial, chop suey y pollo agridulce.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Combinado 3 — ✨ crear desde cero

Fondo en la app: `#F48C06` · Ingredientes flotantes: Arroz, Germinado, Papa

```
Ultra-realistic commercial food photo of "Combinado 3", a chinese combination plate served together on one oval plate with fried rice, chop suey and french fries: Arroz especial, chop suey y papas fritas.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Combinado 4 — ✨ crear desde cero

Fondo en la app: `#9D0208` · Ingredientes flotantes: Arroz, Pollo, Zanahoria

```
Ultra-realistic commercial food photo of "Combinado 4", a chinese combination plate served together on one oval plate with fried rice, sweet and sour chicken and a spring roll: Arroz especial, pollo agridulce y lumpia.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Combinado 5 — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Arroz, Papa, Zanahoria

```
Ultra-realistic commercial food photo of "Combinado 5", a chinese combination plate served together on one oval plate with fried rice, a spring roll and french fries: Arroz especial, lumpia y papas fritas.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Combinado 6 — ✨ crear desde cero

Fondo en la app: `#C8553D` · Ingredientes flotantes: Arroz, Pollo, Papa

```
Ultra-realistic commercial food photo of "Combinado 6", a chinese combination plate served together on one oval plate with fried rice, sweet and sour chicken and french fries: Arroz especial, pollo agridulce y papas fritas.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Chop suey

#### Chop Suey Cang Tong ⭐ — ✨ crear desde cero

Fondo en la app: `#D62828` · Ingredientes flotantes: Germinado, Pollo, Camarón, Cerdo, Zanahoria

```
Ultra-realistic commercial food photo of "Chop Suey Cang Tong", a chinese chop suey stir fry with chicken, shrimp, pork and bean sprouts: Chop suey de la casa con pollo, camarón y cerdo.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Chop Suey Especial — ✨ crear desde cero

Fondo en la app: `#F48C06` · Ingredientes flotantes: Germinado, Jamón, Pollo, Zanahoria

```
Ultra-realistic commercial food photo of "Chop Suey Especial", a chinese chop suey stir fry with ham, chicken and bean sprouts: Chop suey con jamón y pollo.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Chop Suey solo Vegetales — ✨ crear desde cero

Fondo en la app: `#6A994E` · Ingredientes flotantes: Germinado, Zanahoria, Cebollín, Salsa de soya

```
Ultra-realistic commercial food photo of "Chop Suey solo Vegetales", a chinese vegetable chop suey stir fry with bean sprouts: Chop suey de vegetales salteados.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Entremeses

#### Lumpias de Vegetales — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Zanahoria, Germinado, Salsa de la casa

```
Ultra-realistic commercial food photo of "Lumpias de Vegetales", a crispy chinese vegetable spring rolls: Lumpia (rollito) crujiente rellena de vegetales.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Lumpias de Jamón y Queso — ✨ crear desde cero

Fondo en la app: `#F2B33D` · Ingredientes flotantes: Jamón, Queso, Salsa de la casa

```
Ultra-realistic commercial food photo of "Lumpias de Jamón y Queso", a crispy spring rolls filled with ham and cheese: Lumpia (rollito) crujiente rellena de jamón y queso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Papas Fritas — ✨ crear desde cero

Fondo en la app: `#F4C430` · Ingredientes flotantes: Papa

```
Ultra-realistic commercial food photo of "Papas Fritas", a golden french fries: Servicio de papas fritas.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Pollo con Salsa Agridulce ⭐ — ✨ crear desde cero

Fondo en la app: `#E85D04` · Ingredientes flotantes: Pollo, Piña, Pimentón, Salsa de la casa

```
Ultra-realistic commercial food photo of "Pollo con Salsa Agridulce", a chinese sweet and sour chicken with pineapple and bell pepper: Pollo crujiente bañado en salsa agridulce.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Costillas en Salsa Agridulce — ✨ crear desde cero

Fondo en la app: `#9D0208` · Ingredientes flotantes: Cerdo, Piña, Ajonjolí, Salsa de la casa

```
Ultra-realistic commercial food photo of "Costillas en Salsa Agridulce", a chinese sweet and sour pork ribs: Costillas de cerdo bañadas en salsa agridulce.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Costillas en Sal y Pimienta — ✨ crear desde cero

Fondo en la app: `#6B2A16` · Ingredientes flotantes: Cerdo, Ají picante, Ajo, Cebollín

```
Ultra-realistic commercial food photo of "Costillas en Sal y Pimienta", a chinese salt and pepper fried pork ribs with chili and scallion: Costillas de cerdo fritas en sal y pimienta.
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

Guárdalos en `materiales/negocios/cang-tong/productos/ingredientes/` con el nombre en español (ej. `Lechuga.png`).

#### Arroz

```
Ultra-realistic photo of a single scoop of chinese fried rice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pollo

```
Ultra-realistic photo of a single roasted chicken drumstick, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Camarón

```
Ultra-realistic photo of a single cooked pink shrimp, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Cerdo

```
Ultra-realistic photo of a single glazed char siu pork slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Cebollín

```
Ultra-realistic photo of a single chopped green scallion, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Jamón

```
Ultra-realistic photo of a single folded ham slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Papa

```
Ultra-realistic photo of a single golden french fries, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Huevo

```
Ultra-realistic photo of a single fried egg, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Zanahoria

```
Ultra-realistic photo of a single julienned carrot sticks, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Germinado

```
Ultra-realistic photo of a single fresh bean sprouts, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Salsa de soya

```
Ultra-realistic photo of a single splash of soy sauce, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Salsa de la casa

```
Ultra-realistic photo of a single drop of creamy white sauce, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Queso

```
Ultra-realistic photo of a single melted cheddar cheese slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Piña

```
Ultra-realistic photo of a single pineapple chunk, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pimentón

```
Ultra-realistic photo of a single red bell pepper slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Ajonjolí

```
Ultra-realistic photo of a single sesame seeds, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Ají picante

```
Ultra-realistic photo of a single red chili pepper, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Ajo

```
Ultra-realistic photo of a single garlic bulb, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```
