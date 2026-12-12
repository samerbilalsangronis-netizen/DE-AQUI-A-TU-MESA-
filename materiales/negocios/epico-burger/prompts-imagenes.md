# Prompts de imágenes — Épico Burger

> Generado desde `src/config/businesses.seed.ts` con `npm run prompts` (no lo edites a mano).

## Cómo usarlo

1. Abre **un solo chat nuevo** en ChatGPT para todo el negocio y pega el **prompt maestro** (paso 0).
2. Producto por producto: adjunta la foto original si dice 📷 y pega su bloque. Un producto por mensaje.
3. Descarga el PNG y guárdalo en `materiales/negocios/epico-burger/productos/` con el **nombre exacto** (ej. `Chicago.png`).
   Si salió con fondo azul #0033FF en vez de transparente, no pasa nada: `npm run images` lo recorta.
4. Si una imagen sale distinta al resto (otro ángulo, otra luz), responde: *"Same angle, light and scale as the previous ones."*

---

## 0. Prompt maestro (pegar primero)

```
You are my food photographer and retoucher for "Épico Burger". Its menu website shows every product huge, cut out and floating over a black background with glowing embers, with its real ingredients flying around it (I will also ask you for those ingredients one by one). I will send you products one by one: sometimes a photo from the current menu, sometimes only a description.

FIDELITY (most important when I attach a photo): recreate the SAME product — same recipe, ingredients, quantities, layer order, bun type and color, cheese, sauces and proportions as the photo. Do not add or remove ingredients, do not invent garnish. If my text lists an ingredient that the photo hides, make it visible.
REMOVE from the photo: fries (unless I say they are part of the product), wooden board, plate, flames, smoke, price tags, packaging, text, logos and the whole background.

STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
MOOD: the website background is pure black with glowing embers and sparks, so light every product as if it floats above a hot charcoal grill: strong warm orange-amber rim light from below and behind, soft white key light from the top-left, deep rich shadows, glistening surfaces. Do NOT draw flames, embers or smoke in the image (the website adds them).

OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.

CONSISTENCY: every image in this chat must share the same camera angle, lens, lighting and scale, as if it were one single photo shoot.
Some messages bring their own camera or styling notes (drinks, hot dogs, fries): follow those over the general ones, keeping the same light and scale.
Answer only with the image. Ready? I'll send the first product.
```

---

## 1. ⚡ Hero épico — Chicago

Es el primer producto que se ve al entrar a Épico Burger. 📷 Adjunta `productos/originales/Chicago.jpg`.
Guárdala como `Chicago - epico.png` (la versión normal también se hace en la sección 2).

```
[Attach the original photo if there is one] EPIC HERO VERSION of "Chicago" — the signature product that opens the website. Same recipe as the photo/description: 300 gr de jugosa carne o pollo, doble queso americano, doble tocineta, huevo, vegetales frescos y papas a la francesa.
COMPOSITION — "levitating stack": the same towering double cheeseburger with bacon and egg exploded vertically in slow motion. Every layer floats separated by a few centimeters, all aligned on one vertical axis, each layer slightly rotated (2–6°) for energy:
top bun (glossy toasted brioche) at the top → then every filling layer in the real order of the recipe → bottom bun at the bottom.
Melted cheese stretches in thin strings between layers, a few crumbs, sauce drops and tiny bits of melted cheddar cheese slice, crispy bacon strip, fresh green lettuce leaf, fresh tomato slice, red onion ring, fried egg frozen mid-air (1/8000 s high-speed flash look).
The stack is taller than wide: it must still fit entirely inside the square frame with margin.
LIGHT: cinematic. Warm orange-gold rim light from behind and below (a subtle nod to fire and the grill, but NO flames, NO smoke in the image), soft cool fill from the front, deep contrast, every surface glistening.
Ultra-realistic photography, medium format, f/11, everything tack sharp. Not illustrated, not 3D render, no text, no logos.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

---

## 2. Fotos de producto

### Hamburguesas

#### Mini Burger — 📷 mejorar foto (`originales/Mini Burger.jpg`)

Fondo en la app: `#FF8C1A` · Ingredientes flotantes: Platanito, Queso, Tocineta, Papa

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Mini Burger" — 100 gr de jugosa carne, en una cama de platanito triturado, queso americano, tocineta y papas a la francesa + jugo de néctar de fruta y huevito sorpresa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): small kids burger: golden bottom bun; smashed plantain; beef patty; melted cheddar; crispy bacon; small shiny golden brioche top bun.
REMOVE: the juice box and the chocolate surprise egg (they have brand logos), fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same kids mini cheeseburger with bacon, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Nápoles — 📷 mejorar foto (`originales/Napoles.jpg`)

Fondo en la app: `#E85D04` · Ingredientes flotantes: Tomate, Albahaca, Queso, Lechuga

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Nápoles" — 150 gr de jugosa carne, rebanadas de tomate a la parrilla, hojas de albahaca fresca, queso mozzarella, lechuga y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden bottom bun; frilly green lettuce; grilled red tomato slices; seared beef patty; thick melted white mozzarella; fresh basil leaves; shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same caprese burger with mozzarella grilled tomato and basil, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Hamburgo — 📷 mejorar foto (`originales/Hamburgo.jpg`)

Fondo en la app: `#D7263D` · Ingredientes flotantes: Huevo, Tocineta, Queso, Lechuga, Cebolla

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Hamburgo" — 150 gr de jugosa carne o pollo, queso americano, huevo, tocineta, vegetales frescos y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden bottom bun; curly green lettuce; white sauce; red onion rings; fried egg; seared beef patty; melted orange cheddar slice; bacon slices on the sides; shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same burger with fried egg cheese and bacon, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Berlín ⭐ — 📷 mejorar foto (`originales/Berlin.jpg`)

Fondo en la app: `#FF6B00` · Ingredientes flotantes: Tocineta, Queso, Salsa de la casa, Papa

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Berlín" — 150 gr de jugosa carne, queso mozzarella, queso cheddar, bañado en salsa de tocineta de la casa y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden bottom bun; thick seared beef patty; melted mozzarella and cheddar; a generous creamy pinkish bacon sauce poured over everything, full of crispy bacon bits, dripping down the sides; shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same cheeseburger smothered in creamy bacon sauce, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Buenos Aires — 📷 mejorar foto (`originales/Buenos Aires.jpg`)

Fondo en la app: `#F48C06` · Ingredientes flotantes: Champiñón, Tocineta, Lechuga, Tomate

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Buenos Aires" — 150 gr de jugosa carne en una deliciosa salsa blanca de champiñones y pimienta, tocineta, vegetales frescos y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden bottom bun; green lettuce; seared beef patty smothered in thick white creamy mushroom and black pepper sauce dripping down; crispy bacon on one side; shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same burger with creamy mushroom pepper sauce, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Dublín ⭐ — 📷 mejorar foto (`originales/Dublin.jpg`)

Fondo en la app: `#C1121F` · Ingredientes flotantes: Tocineta, Jamón, Cebolla, Queso, Lechuga

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Dublín" — 150 gr de jugosa carne marinada y flameada en whisky, tocineta tostada, jamón ahumado, queso americano, cebolla grille, vegetales frescos y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden bottom bun; green lettuce and white sauce; grilled onions; whisky-glazed beef patty with a glossy dark glaze; melted yellow american cheese; folded smoked ham slices; long crispy bacon strip hanging over the side; shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same whisky glazed burger with bacon and smoked ham, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Montreal — 📷 mejorar foto (`originales/Montreal.jpg`)

Fondo en la app: `#FF9E00` · Ingredientes flotantes: Platanito, Cebolla, Tomate, Lechuga, Queso

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Montreal" — 200 gr de chuleta ahumada, en una cama de platanito triturado, cebolla caramelizada con salsa BBQ, queso mozzarella, lechuga, tomate y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden bottom bun; a bed of smashed fried green plantain; smoked pork chop; BBQ caramelized onions; melted mozzarella; red tomato slice; frilly green lettuce; shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same smoked pork chop burger with bbq caramelized onion, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Londres ⭐ — 📷 mejorar foto (`originales/Londres.jpg`)

Fondo en la app: `#FFA31A` · Ingredientes flotantes: Queso, Maíz, Tocineta, Lechuga

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Londres" — 150 gr de croqueta de pollo crispy bañado en fondue de queso cheddar, chips de tocineta tostada, maíz, vegetales frescos y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden bottom bun; green lettuce; thick crispy breaded chicken croquette completely drenched in thick glossy bright-yellow cheddar fondue that drips down, sprinkled with crispy bacon bits and sweet corn kernels; shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same crispy chicken burger drenched in cheddar fondue with bacon bits and corn, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Manhattan — 📷 mejorar foto (`originales/Manhattan.jpg`)

Fondo en la app: `#DC2F02` · Ingredientes flotantes: Pollo, Tocineta, Salsa de la casa, Lechuga

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Manhattan" — 250 gr de pechuga crispy bañado en una deliciosa salsa Chick-Fil-A, doble tocineta crujiente, vegetales frescos y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden bottom bun; green lettuce; big crispy breaded chicken breast; two crispy bacon strips; a generous glossy beige-pink Chick-fil-A style sauce poured over and dripping down the sides; shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same crispy chicken breast burger with honey mustard sauce and double bacon, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Rosario ⭐ — 📷 mejorar foto (`originales/Rosario.jpg`)

Fondo en la app: `#E85D04` · Ingredientes flotantes: Chimichurri, Chorizo, Ajo, Ají picante, Lechuga

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Rosario" — 100 gr de pechuga al grill, 100 gr de carne de res al grill, chorizo parrillero, todo bañado en el auténtico chimichurri, vegetales frescos y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden bottom bun; abundant curly green lettuce; sliced grilled chicken breast and sliced grilled beef with charred edges; a butterflied red grilled chorizo on top; everything glistening with green chimichurri (parsley, garlic, red pepper bits); shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same mixed grill burger with chicken beef and chorizo in chimichurri, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Nueva York ⭐ — 📷 mejorar foto (`originales/Nueva York.jpg`)

Fondo en la app: `#D00000` · Ingredientes flotantes: Queso, Tocineta, Carne, Papa

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Nueva York" — 300 gr de jugosa carne, doble queso cheddar, doble tocineta caramelizada y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden bottom bun; thick seared beef patty; square cheddar cheese slice melting over the edges; strips of glossy caramelized bacon; second thick seared beef patty; second cheddar slice; more caramelized bacon strips sticking out; shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same double cheeseburger with double caramelized bacon, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Chicago ⭐ — 📷 mejorar foto (`originales/Chicago.jpg`)

Fondo en la app: `#FFB000` · Ingredientes flotantes: Queso, Tocineta, Lechuga, Tomate, Cebolla, Huevo

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Chicago" — 300 gr de jugosa carne o pollo, doble queso americano, doble tocineta, huevo, vegetales frescos y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): golden toasted bottom bun; curly green lettuce; white house sauce; thick tomato slice; red onion rings; thick seared beef patty; melted orange cheddar slice; two wide bacon slices draped and hanging over the right side; second thick seared beef patty; melted orange cheddar slice; a fried egg with glossy yolk peeking out (it's in the recipe, the photo hides it); tall shiny golden brioche top bun.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same towering double cheeseburger with bacon and egg, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

### Choripanes

#### Córdoba — 📷 mejorar foto (`originales/Cordoba.jpg`)

Fondo en la app: `#E85D04` · Ingredientes flotantes: Chorizo, Chimichurri, Queso, Papa

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Córdoba" — Pan brioche, 200 gr de chorizo, chimichurri, queso mozzarella y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): long toasted golden brioche roll (hot-dog style) filled with a split grilled chorizo, covered with melted golden mozzarella and generous green chimichurri on top.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same choripan chorizo sandwich in brioche with chimichurri and melted mozzarella, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Roma — 📷 mejorar foto (`originales/Roma.jpg`)

Fondo en la app: `#D7263D` · Ingredientes flotantes: Chorizo, Tomate, Albahaca, Queso

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Roma" — Pan brioche, 200 gr de chorizo, queso mozzarella, tomates a la parrilla, pesto y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): long toasted golden brioche roll filled with grilled chorizo, melted mozzarella, grilled tomato slices and green basil pesto drizzled on top.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same choripan chorizo sandwich with mozzarella grilled tomato and pesto, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Oklahoma — 📷 mejorar foto (`originales/Oklahoma.jpg`)

Fondo en la app: `#FF9E00` · Ingredientes flotantes: Chorizo, Cebolla, Queso, Tocineta

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Oklahoma" — Pan brioche, 200 gr de chorizo, cebolla caramelizada, queso cheddar, chips de tocineta y papas a la francesa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): long toasted golden brioche roll filled with grilled chorizo, melted cheddar, caramelized onions and crispy bacon bits on top.
REMOVE: fries, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same choripan chorizo sandwich with cheddar caramelized onion and bacon bits, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

### Combos y papas

#### Promo Mini Box — 📷 mejorar foto (`originales/Promo Mini Box.jpg`)

Fondo en la app: `#F48C06` · Ingredientes flotantes: Queso, Tocineta, Lechuga, Papa

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Promo Mini Box" — 4 mini burgers de carne, queso, tocineta y vegetales + papas a la francesa con queso fundido y tocineta.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): four mini cheeseburgers (golden brioche buns, beef, cheddar, bacon, lettuce, red onion) arranged in a tight group around a pile of french fries covered with melted cheddar and bacon bits.
KEEP: the fries with melted cheese and bacon (they are part of the combo).
REMOVE: the blue plate, wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same box of four mini cheeseburgers with loaded fries, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Papas Épico — 📷 mejorar foto (`originales/Papas Epico.jpg`)

Fondo en la app: `#FFB000` · Ingredientes flotantes: Papa, Queso, Tocineta, Maíz

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Papas Épico" — 300 gr de papas a la francesa, fondue de queso cheddar, tocineta y maíz.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): a generous pile of thick golden french fries completely covered with glossy cheddar fondue, crispy bacon bits and sweet corn kernels, in a simple matte black paper food tray (no logo).
KEEP: the fries (they are the product) and a plain matte black paper tray instead of the checkered paper.
REMOVE: wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same loaded french fries with cheddar fondue bacon and corn, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Nuggets Kids — 📷 mejorar foto (`originales/Nuggets Kids.jpg`)

Fondo en la app: `#FF8C1A` · Ingredientes flotantes: Pollo, Papa

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Nuggets Kids" — 240 gr de papas a la francesa, 4 nuggets de pollo, jugo de néctar de fruta y huevito sorpresa.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): seasoned golden french fries and four round crispy breaded chicken nuggets, in a simple matte black paper food tray (no logo).
KEEP: the fries (they are part of the product) and a plain matte black paper tray instead of the white paper.
REMOVE: the juice box and the surprise egg (they have brand logos), wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same kids meal chicken nuggets with french fries, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Nuggets Épico — 📷 mejorar foto (`originales/Nuggets Epico.jpg`)

Fondo en la app: `#E85D04` · Ingredientes flotantes: Pollo, Papa

```
[Attach the photo] Recreate THIS exact product following all the rules of this chat.
Product: "Nuggets Épico" — 240 gr de papas a la francesa y 4 nuggets de pollo.
EXACT CONTENT, bottom to top (keep this order, quantities and colors): seasoned golden french fries and four round crispy breaded chicken nuggets, in a simple matte black paper food tray (no logo).
KEEP: the fries (they are part of the product) and a plain matte black paper tray instead of the white paper.
REMOVE: wooden board, plate, flames, smoke, price tag, text and the whole background.
It must be recognizably the same chicken nuggets with french fries, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
```

#### Servicio de Papas — ✨ crear desde cero

Fondo en la app: `#FFA31A` · Ingredientes flotantes: Papa

```
Ultra-realistic commercial food photo of "Servicio de Papas", a portion of golden french fries: Porción de papas a la francesa.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate (only the black paper tray), no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Bebidas

#### Refresco — ✨ crear desde cero

Fondo en la app: `#9B2226` · Ingredientes flotantes: Hielo

```
Ultra-realistic commercial food photo of "Refresco", a soda bottle: Refresco frío.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Nestea — ✨ crear desde cero

Fondo en la app: `#C68B59` · Ingredientes flotantes: Limón, Hielo

```
Ultra-realistic commercial food photo of "Nestea", a iced tea bottle: Té frío Nestea.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Jugo Natural — ✨ crear desde cero

Fondo en la app: `#E5383B` · Ingredientes flotantes: Fresa, Mora, Limón, Hierbabuena, Hielo

```
Ultra-realistic commercial food photo of "Jugo Natural", a fresh fruit juice glass with lime slice: Jugo natural en agua.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Jugo en Leche — ✨ crear desde cero

Fondo en la app: `#F28482` · Ingredientes flotantes: Fresa, Mora, Crema

```
Ultra-realistic commercial food photo of "Jugo en Leche", a creamy fruit milkshake glass: Batido de fruta natural en leche.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Limonada de Coco — ✨ crear desde cero

Fondo en la app: `#95D5B2` · Ingredientes flotantes: Coco, Limón, Hielo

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

#### Cerezada — ✨ crear desde cero

Fondo en la app: `#9B2226` · Ingredientes flotantes: Cereza, Hielo

```
Ultra-realistic commercial food photo of "Cerezada", a frozen cherry slush drink glass: Bebida frapé de cereza.
STYLE: ultra-realistic high-end commercial food photography, like a premium bar's cocktail campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

#### Frappuccino — ✨ crear desde cero

Fondo en la app: `#6F4E37` · Ingredientes flotantes: Café, Crema, Hielo

```
Ultra-realistic commercial food photo of "Frappuccino", a iced coffee frappuccino with whipped cream: Café frapé cremoso.
STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.
Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).
Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.
Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.
OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background #0033FF: no gradient, no vignette, no floor, no shadow, no reflection.
Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.
No plate, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.
```

### Cócteles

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

Fondo en la app: `#E63946` · Ingredientes flotantes: Fresa, Parchita, Hielo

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

---

## 3. Ingredientes flotantes (PNG individuales)

Guárdalos en `materiales/negocios/epico-burger/productos/ingredientes/` con el nombre en español (ej. `Lechuga.png`).

#### Platanito

```
Ultra-realistic photo of a single crispy fried green plantain chips, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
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

#### Papa

```
Ultra-realistic photo of a single golden french fries, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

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

#### Lechuga

```
Ultra-realistic photo of a single fresh green lettuce leaf, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Huevo

```
Ultra-realistic photo of a single fried egg, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Cebolla

```
Ultra-realistic photo of a single red onion ring, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Salsa de la casa

```
Ultra-realistic photo of a single drop of creamy white sauce, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Champiñón

```
Ultra-realistic photo of a single sliced mushroom, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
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

#### Pollo

```
Ultra-realistic photo of a single roasted chicken drumstick, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Chimichurri

```
Ultra-realistic photo of a single fresh parsley and chimichurri sprig, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Chorizo

```
Ultra-realistic photo of a single grilled chorizo sausage, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Ajo

```
Ultra-realistic photo of a single garlic bulb, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Ají picante

```
Ultra-realistic photo of a single red chili pepper, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Carne

```
Ultra-realistic photo of a single juicy grilled beef patty, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Hielo

```
Ultra-realistic photo of a single ice cube, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Limón

```
Ultra-realistic photo of a single lemon slice, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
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

#### Hierbabuena

```
Ultra-realistic photo of a single fresh mint leaves, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Crema

```
Ultra-realistic photo of a single dollop of whipped cream, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Coco

```
Ultra-realistic photo of a single half coconut, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Cereza

```
Ultra-realistic photo of a single pair of red cherries, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Café

```
Ultra-realistic photo of a single roasted coffee beans, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Parchita

```
Ultra-realistic photo of a single halved passion fruit, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```

#### Piña

```
Ultra-realistic photo of a single pineapple chunk, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).
Transparent background PNG with alpha (if not possible: flat solid pure blue #0033FF). No shadow, no other objects, no text.
Centered, filling about 70% of a square 1:1 frame.
```
