# Prompts de imágenes — Guerreros

> Generado desde `src/config/businesses.seed.ts` con `npm run prompts` (no lo edites a mano).

## Cómo usarlo

1. Abre **un solo chat nuevo** en ChatGPT para todo el negocio y pega el **prompt maestro** (paso 0).
2. Producto por producto: adjunta la foto original si dice 📷 y pega su bloque. Un producto por mensaje.
3. Descarga el PNG y guárdalo en `materiales/negocios/guerreros/productos/` con el **nombre exacto** (ej. `Guerrera.png`).
   Si salió con fondo azul #0033FF en vez de transparente, no pasa nada: `npm run images` lo recorta.
4. Si una imagen sale distinta al resto (otro ángulo, otra luz), responde: *"Same angle, light and scale as the previous ones."*

---

## 0. Prompt maestro (pegar primero)

```
You are my food photographer and retoucher for "Guerreros". Its menu website shows every product huge, cut out and floating over a solid color background that changes between products, with its real ingredients flying around it (I will also ask you for those ingredients one by one). I will send you products one by one: sometimes a photo from the current menu, sometimes only a description.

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

## 1. ⚡ Hero épico — Guerrera

Es el primer producto que se ve al entrar a Guerreros. No hay foto: se crea desde la descripción.
Guárdala como `Guerrera - epico.png` (la versión normal también se hace en la sección 2).

```
[Attach the original photo if there is one] EPIC HERO VERSION of "Guerrera" — the signature product that opens the website. Same recipe as the photo/description: 300 g de croqueta de carne y 100 g de pechuga a la plancha o a la broaster, tocineta, queso americano, vegetales frescos y salsas de la casa. Con papas a la francesa.
COMPOSITION — "levitating stack": the same huge stacked beef and chicken burger exploded vertically in slow motion. Every layer floats separated by a few centimeters, all aligned on one vertical axis, each layer slightly rotated (2–6°) for energy:
top bun (glossy toasted brioche) at the top → then every filling layer in the real order of the recipe → bottom bun at the bottom.
Melted cheese stretches in thin strings between layers, a few crumbs, sauce drops and tiny bits of juicy grilled beef patty, roasted chicken drumstick, crispy bacon strip, melted cheddar cheese slice, fresh tomato slice, fresh green lettuce leaf frozen mid-air (1/8000 s high-speed flash look).
The stack is taller than wide: it must still fit entirely inside the square frame with margin.
LIGHT: cinematic. Warm orange-gold rim light from behind and below (a subtle nod to fire and the grill, but NO flames, NO smoke in the image), soft cool fill from the front, deep contrast, every surface glistening.
Ultra-realistic photography, medium format, f/11, everything tack sharp. Not illustrated, not 3D render, no text, no logos.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

---

## 2. Fotos de producto

### Hamburguesas

#### Clásica — ✨ crear desde cero

Fondo en la app: `#F2B705` · Ingredientes flotantes: Carne, Queso, Tocineta, Lechuga, Tomate

```
Ultra-realistic commercial food photo of "Clásica", a classic bacon cheeseburger: 150 g de croqueta de carne, queso americano, tocineta, vegetales frescos y salsas de la casa. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Burger Broaster — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Pollo, Queso, Lechuga, Tomate

```
Ultra-realistic commercial food photo of "Burger Broaster", a crispy fried chicken burger: 200 g de pechuga a la broaster, queso americano, vegetales frescos y salsas de la casa. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Burger-Tin — ✨ crear desde cero

Fondo en la app: `#9C4A1A` · Ingredientes flotantes: Carne, Queso, Tocineta, Cebolla, Pepinillo

```
Ultra-realistic commercial food photo of "Burger-Tin", a double cheese bbq bacon burger with pickles: 150 g de croqueta de carne, doble queso americano, tocineta y cebolla en salsa BBQ, pepinillos y salsa tasty. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Cheese-Burger — ✨ crear desde cero

Fondo en la app: `#FFB703` · Ingredientes flotantes: Queso, Cebolla, Tocineta, Carne, Pepinillo

```
Ultra-realistic commercial food photo of "Cheese-Burger", a cheeseburger with fried cheese and caramelized onion: 140 g de croqueta de carne, queso americano, cebolla caramelizada, queso frito, tocineta, vegetales frescos y salsa a base de pepinillos. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Mixta — ✨ crear desde cero

Fondo en la app: `#E76F51` · Ingredientes flotantes: Carne, Pollo, Tocineta, Queso, Lechuga

```
Ultra-realistic commercial food photo of "Mixta", a beef and chicken double burger: 150 g de croqueta de carne y 100 g de pechuga a la plancha o a la broaster, tocineta, queso americano, vegetales frescos y salsas de la casa. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Doble Carne ⭐ — ✨ crear desde cero

Fondo en la app: `#C1121F` · Ingredientes flotantes: Carne, Queso, Tocineta, Tomate, Lechuga

```
Ultra-realistic commercial food photo of "Doble Carne", a double beef bacon cheeseburger: Doble croqueta de carne, queso americano, tocineta, vegetales frescos y salsas de la casa. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Guerrera ⭐ — ✨ crear desde cero

Fondo en la app: `#E11D24` · Ingredientes flotantes: Carne, Pollo, Tocineta, Queso, Tomate, Lechuga

```
Ultra-realistic commercial food photo of "Guerrera", a huge stacked beef and chicken burger: 300 g de croqueta de carne y 100 g de pechuga a la plancha o a la broaster, tocineta, queso americano, vegetales frescos y salsas de la casa. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Ranchera ⭐ — ✨ crear desde cero

Fondo en la app: `#8D3B1F` · Ingredientes flotantes: Jamón, Huevo, Chorizo, Carne, Queso

```
Ultra-realistic commercial food photo of "Ranchera", a ranch burger with smoked pork chop, fried egg and chorizo: Chuleta ahumada, huevo, chorizo, 150 g de croqueta de carne, queso americano, vegetales frescos y salsas de la casa. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Mexicana-Ranch — ✨ crear desde cero

Fondo en la app: `#2A9D8F` · Ingredientes flotantes: Jalapeño, Huevo, Jamón, Carne, Queso

```
Ultra-realistic commercial food photo of "Mexicana-Ranch", a spicy mexican burger with jalapenos, fried egg and smoked pork chop: Chuleta ahumada, huevo, croqueta de carne de 150 g, jalapeños, queso americano, vegetales frescos y salsas de la casa. Con papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Pollo broaster

#### Pollo Entero ⭐ — ✨ crear desde cero

Fondo en la app: `#F4A100` · Ingredientes flotantes: Pollo, Papa, Lechuga

```
Ultra-realistic commercial food photo of "Pollo Entero", a bucket of crispy broasted fried chicken with fries: 8 presas de pollo broaster, papas a la francesa, arepitas, ensalada y refresco.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Medio Pollo — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Pollo, Papa, Lechuga

```
Ultra-realistic commercial food photo of "Medio Pollo", a crispy broasted fried chicken pieces with fries: 4 presas de pollo broaster, papas a la francesa, arepitas, ensalada y refresco.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Cuarto de Pollo — ✨ crear desde cero

Fondo en la app: `#F2B33D` · Ingredientes flotantes: Pollo, Papa

```
Ultra-realistic commercial food photo of "Cuarto de Pollo", a two pieces of crispy broasted fried chicken with fries: 1/4 de pollo: 2 presas de pollo broaster, papas a la francesa, arepitas y ensalada.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Pizzas

#### Pizza Ideal — ✨ crear desde cero

Fondo en la app: `#F2B705` · Ingredientes flotantes: Jamón, Maíz, Queso

```
Ultra-realistic commercial food photo of "Pizza Ideal", a ham and corn pizza: Salsa napolitana, jamón ahumado, maíz y mozzarella.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Pizza Pepperoni 2.0 — ✨ crear desde cero

Fondo en la app: `#B5171E` · Ingredientes flotantes: Pepperoni, Queso

```
Ultra-realistic commercial food photo of "Pizza Pepperoni 2.0", a pepperoni pizza: Salsa napolitana, full pepperoni y mozzarella.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Pizza Primavera — ✨ crear desde cero

Fondo en la app: `#2E9E5B` · Ingredientes flotantes: Pollo, Jamón, Maíz, Pimentón, Queso

```
Ultra-realistic commercial food photo of "Pizza Primavera", a chicken ham corn and bell pepper pizza: Salsa napolitana, jamón ahumado, pollo, maíz, pimentón y mozzarella.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Pizza Formaggi — ✨ crear desde cero

Fondo en la app: `#E9C46A` · Ingredientes flotantes: Queso

```
Ultra-realistic commercial food photo of "Pizza Formaggi", a four cheese pizza: Salsa napolitana, queso ahumado, queso cheddar, queso parmesano y mozzarella.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Pizza Parrillera ⭐ — ✨ crear desde cero

Fondo en la app: `#8D1B1B` · Ingredientes flotantes: Chorizo, Carne, Pollo, Pimentón, Maíz, Queso

```
Ultra-realistic commercial food photo of "Pizza Parrillera", a loaded meat lovers pizza with chorizo, beef and chicken: Salsa napolitana, jamón ahumado, chorizo, carne, pollo, maíz, pimentón, queso parmesano y mozzarella.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Platos especiales

#### Picada Guerrera ⭐ — ✨ crear desde cero

Fondo en la app: `#6B2A16` · Ingredientes flotantes: Carne, Pollo, Chorizo, Yuca, Papa, Queso

```
Ultra-realistic commercial food photo of "Picada Guerrera", a big mixed grill platter to share: 300 g de solomo de cuerito, 400 g de pechuga a la plancha, 150 g de panceta, chorizo, salchicha polaca, trozo de queso, yuca frita, papas a la francesa y ensalada.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Club-House — ✨ crear desde cero

Fondo en la app: `#F4A261` · Ingredientes flotantes: Pollo, Jamón, Huevo, Queso, Papa

```
Ultra-realistic commercial food photo of "Club-House", a chicken club house sandwich with fries: 200 g de pollo, queso americano, jamón ahumado, queso paisa, huevo, 200 g de papas a la francesa, vegetales y salsas de la casa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Club House Mixto — ✨ crear desde cero

Fondo en la app: `#D9822B` · Ingredientes flotantes: Pollo, Carne, Tocineta, Huevo, Papa

```
Ultra-realistic commercial food photo of "Club House Mixto", a mixed chicken and beef club house sandwich with fries: 200 g de pollo a la plancha, 100 g de carne, jamón ahumado, queso americano, huevo, tocineta, 200 g de papas a la francesa, vegetales frescos y salsa de la casa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Guerrero-Snacks — ✨ crear desde cero

Fondo en la app: `#F2B33D` · Ingredientes flotantes: Pollo, Papa, Salsa de la casa

```
Ultra-realistic commercial food photo of "Guerrero-Snacks", a breaded chicken tenders with fries: Snacks de pollo apanados, papas a la francesa y salsas de la casa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Choripapa — ✨ crear desde cero

Fondo en la app: `#C8553D` · Ingredientes flotantes: Chorizo, Papa, Salsa de la casa

```
Ultra-realistic commercial food photo of "Choripapa", a sliced chorizo over french fries: Chorizo Ricci, papas a la francesa y salsa de la casa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Sopa Guerrera — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Maíz, Cilantro

```
Ultra-realistic commercial food photo of "Sopa Guerrera", a hearty venezuelan soup bowl: Solo los domingos.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Ensalada César — ✨ crear desde cero

Fondo en la app: `#90BE6D` · Ingredientes flotantes: Lechuga, Queso, Pan

```
Ultra-realistic commercial food photo of "Ensalada César", a caesar salad bowl: Ensalada César.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Desayunos

#### Empanada 3 Quesos — ✨ crear desde cero

Fondo en la app: `#F2B705` · Ingredientes flotantes: Queso

```
Ultra-realistic commercial food photo of "Empanada 3 Quesos", a venezuelan fried corn empanada: Queso blanco, queso amarillo y queso ahumado.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Empanada Broaster — ✨ crear desde cero

Fondo en la app: `#E9A23B` · Ingredientes flotantes: Pollo, Tocineta, Queso

```
Ultra-realistic commercial food photo of "Empanada Broaster", a venezuelan fried corn empanada: Pechuga a la broaster, tocineta y queso amarillo.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Empanada Rústica — ✨ crear desde cero

Fondo en la app: `#D98E32` · Ingredientes flotantes: Carne, Tocineta, Queso

```
Ultra-realistic commercial food photo of "Empanada Rústica", a venezuelan fried corn empanada: Carne mechada, tocineta y queso amarillo.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Empanada Napolitana — ✨ crear desde cero

Fondo en la app: `#C8553D` · Ingredientes flotantes: Carne, Tomate, Queso

```
Ultra-realistic commercial food photo of "Empanada Napolitana", a venezuelan fried corn empanada: Carne molida en salsa napolitana y queso mozzarella.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Empanada Mexicana — ✨ crear desde cero

Fondo en la app: `#2A9D8F` · Ingredientes flotantes: Jamón, Carne, Jalapeño

```
Ultra-realistic commercial food photo of "Empanada Mexicana", a venezuelan fried corn empanada: Chuleta ahumada, carne mechada y jalapeños.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Panini Guerrero — ✨ crear desde cero

Fondo en la app: `#F4A261` · Ingredientes flotantes: Carne, Jamón, Aguacate, Tomate

```
Ultra-realistic commercial food photo of "Panini Guerrero", a pressed panini sandwich with shredded beef and avocado: Pan sándwich, carne mechada, jamón de pavo, queso crema, aguacate y tomate.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Pisca Andina — ✨ crear desde cero

Fondo en la app: `#E9C46A` · Ingredientes flotantes: Huevo, Cilantro, Queso

```
Ultra-realistic commercial food photo of "Pisca Andina", a andean pisca soup bowl with arepa and cheese: Acompañada de arepa, queso, mantequilla y queso crema.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Fit o Fat — ✨ crear desde cero

Fondo en la app: `#90BE6D` · Ingredientes flotantes: Huevo, Aguacate, Tocineta, Pan

```
Ultra-realistic commercial food photo of "Fit o Fat", a breakfast plate with scrambled eggs, avocado and bacon: Huevos revueltos, aguacate, tocineta, queso blanco, jamón de pavo y pan tostado.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Para los niños

#### Super Cajita Guerrera — ✨ crear desde cero

Fondo en la app: `#3A7BD5` · Ingredientes flotantes: Carne, Papa, Pollo

```
Ultra-realistic commercial food photo of "Super Cajita Guerrera", a kids meal box with small burger, fries and chicken nuggets: Hamburguesa de carne o pollo, papas a la francesa, snacks de pollo, juguito Yuki-Pack y juguete de su preferencia.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

---

## 3. Ingredientes flotantes (PNG individuales)

Guárdalos en `materiales/negocios/guerreros/productos/ingredientes/` con el nombre en español (ej. `Lechuga.png`).

#### Carne

```
Ultra-realistic photo of a single juicy grilled beef patty, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Queso

```
Ultra-realistic photo of a single melted cheddar cheese slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Tocineta

```
Ultra-realistic photo of a single crispy bacon strip, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Lechuga

```
Ultra-realistic photo of a single fresh green lettuce leaf, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Tomate

```
Ultra-realistic photo of a single fresh tomato slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pollo

```
Ultra-realistic photo of a single roasted chicken drumstick, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Cebolla

```
Ultra-realistic photo of a single red onion ring, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pepinillo

```
Ultra-realistic photo of a single pickle slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Jamón

```
Ultra-realistic photo of a single folded ham slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Huevo

```
Ultra-realistic photo of a single fried egg, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Chorizo

```
Ultra-realistic photo of a single grilled chorizo sausage, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Jalapeño

```
Ultra-realistic photo of a single sliced green jalapeño pepper rings, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Papa

```
Ultra-realistic photo of a single golden french fries, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Maíz

```
Ultra-realistic photo of a single sweet corn kernels, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pepperoni

```
Ultra-realistic photo of a single pepperoni slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pimentón

```
Ultra-realistic photo of a single red bell pepper slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Yuca

```
Ultra-realistic photo of a single fried cassava stick, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Salsa de la casa

```
Ultra-realistic photo of a single drop of creamy white sauce, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Cilantro

```
Ultra-realistic photo of a single fresh cilantro sprig, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Pan

```
Ultra-realistic photo of a single toasted sesame bun half, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Aguacate

```
Ultra-realistic photo of a single half avocado with pit, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```
