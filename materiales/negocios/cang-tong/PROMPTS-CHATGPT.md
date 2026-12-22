# Cang Tong — prompts para ChatGPT (sin fotos, desde el menú)

Dos chats nuevos y separados:

- **Chat A · Logo** (abajo, primero): se le sube `logo-original.png`.
- **Chat B · Fotos de productos**: primero el **mensaje inicial**, después un producto por mensaje, en orden.

Guarda cada imagen con el nombre que aparece en el título (ej. `Arroz Cang Tong.png`) y súbelas aquí, o en
**Admin → Imágenes** (allí se les quita el fondo solas).
Los prompts de productos son cortos a propósito: el estilo, la luz y el fondo ya los fija el mensaje inicial.

---

## Chat A · Logo remasterizado (adjunta `logo-original.png`)

### A1 · Logo para fondo oscuro → `logo-claro.png`
```
I attached the logo of my Chinese restaurant "Cang Tong". It is a tiny, low-resolution image. Recreate it as a clean, sharp, high-resolution vector-style logo, keeping exactly the same design: a red brush-stroke circle (enso), the words "CANG TONG" in white brush-style lettering in the center, a small red Chinese character above-right of the name, two golden-yellow chopsticks crossing the circle on the right, and the word "RESTAURANTE" in white brush lettering curving along the bottom.
Do not change the composition, the fonts' character or the colors (red #D62828, golden yellow #F4C430, white). Do not add anything new.
Output: transparent background PNG, 2000 × 2000 px, logo centered with a small margin. Version for DARK backgrounds (white letters).
```

### A2 · Logo para fondo claro → `logo-oscuro.png`
```
Same logo, same size and position, but for LIGHT backgrounds: the white lettering ("CANG TONG" and "RESTAURANTE") becomes near-black #0D0B0B. Red circle, red character and yellow chopsticks stay the same. Transparent background PNG, 2000 × 2000 px.
```

### A3 · Ícono cuadrado → `icono.png`
```
Now an app icon version: a 1024 × 1024 px square with a solid black #0D0B0B background, and only the red brush circle, the yellow chopsticks and "CANG TONG" in white in the middle (without the word "RESTAURANTE"), big and centered, readable even when shown very small. No text other than "CANG TONG".
```

---

## Chat B · Fotos de productos

### 0 · Mensaje inicial (versión SIN fotos — usa esta)

```
You are my food photographer for the Chinese restaurant "Cang Tong" (Venezuelan-Chinese food: fried rice, chop suey, spring rolls, sweet and sour dishes). I have NO photos of the products: you will create every image from scratch from my written description. Never ask me for a reference photo — just generate the image.

The website shows every product huge, cut out and floating over a colored background, with its ingredients flying around it.

STYLE for every image: ultra-realistic high-end commercial food photography (not illustrated, not 3D render). Medium-format camera, 100 mm lens, f/8, tack sharp. Seen from the front and slightly from above (about 30°) so the food inside the bowl or tray is clearly visible, centered, floating in the air. Appetizing: glossy wok-fried rice with separate grains and light caramelization, vibrant vegetables, juicy meat, crispy golden textures, a light sheen of sauce. Soft key light from the top-left, warm rim light from behind, rich natural colors, a few wisps of steam allowed.
SERVING: unless I say otherwise, the food is served heaped in a deep round matte BLACK ceramic bowl. Combos ("combinados") are served the Venezuelan-Chinese way: everything together on ONE large oval matte black ceramic plate, no dividers, the items touching each other. Never chopsticks inside the food, never hands, never a table.
If a message gives its own camera notes, follow them.

OUTPUT for every image: transparent background PNG. If transparency is not possible, a perfectly flat solid pure blue background #0033FF (no gradient, no floor, no shadow). Square 1:1, product filling 80–85% of the frame, nothing cropped. No text, no logos, no hands, no table.

All images must look like one single photo shoot: same angle, light, bowl and scale. Answer only with the image. I'll send the first product now.
```

## Arroz frito

### 01 · Arroz Cang Tong → `Arroz Cang Tong.png`
```
Next product: "Arroz Cang Tong", the house fried rice. A generous mound of golden wok-fried rice with soy color, mixed with diced chicken, pink shrimp and slices of red-edged char siu pork, scrambled egg bits, bean sprouts and chopped green scallion. A few whole shrimp and pork slices on top. The star of the menu: abundant and glossy.
```

### 02 · Arroz para Dos → `Arroz para Dos.png`
```
Next product: "Arroz para Dos". Same fried rice with diced ham, chicken, shrimp and char siu pork, scallion and egg bits, but a larger portion for two people, served in a wide shallow black bowl, piled high.
```

### 03 · Arroz Familiar (4 personas) → `Arroz Familiar (4 personas).png`
```
Next product: "Arroz Familiar (4 personas)". A big family platter: a large wide matte black serving bowl overflowing with special fried rice (ham, chicken, shrimp, char siu pork, egg, scallion), and a black paper cone of golden french fries next to it, both floating together. Generous and impressive.
```

### 04 · Arroz con Pollo y Camarones → `Arroz con Pollo y Camarones.png`
```
Next product: "Arroz con Pollo y Camarones". Fried rice with diced chicken and pink shrimp, egg bits and scallion. Several whole shrimp visible on top.
```

### 05 · Arroz con Camarón y Cerdo → `Arroz con Camarón y Cerdo.png`
```
Next product: "Arroz con Camarón y Cerdo". Fried rice with pink shrimp and red-edged char siu pork slices, egg bits and scallion.
```

### 06 · Arroz con Cerdo y Pollo → `Arroz con Cerdo y Pollo.png`
```
Next product: "Arroz con Cerdo y Pollo". Fried rice with char siu pork slices and diced chicken, egg bits and scallion.
```

### 07 · Arroz con Jamón, Pollo y Camarones → `Arroz con Jamón, Pollo y Camarones.png`
```
Next product: "Arroz con Jamón, Pollo y Camarones". Fried rice with small pink diced ham, diced chicken and shrimp, egg bits and scallion.
```

### 08 · Arroz con Jamón, Pollo y Cerdo → `Arroz con Jamón, Pollo y Cerdo.png`
```
Next product: "Arroz con Jamón, Pollo y Cerdo". Fried rice with diced ham, diced chicken and char siu pork slices, egg bits and scallion.
```

### 09 · Arroz con Jamón y Camarones → `Arroz con Jamón y Camarones.png`
```
Next product: "Arroz con Jamón y Camarones". Fried rice with diced ham and pink shrimp, egg bits and scallion.
```

### 10 · Arroz con Jamón y Cerdo → `Arroz con Jamón y Cerdo.png`
```
Next product: "Arroz con Jamón y Cerdo". Fried rice with diced ham and char siu pork slices, egg bits and scallion.
```

### 11 · Arroz con Jamón y Pollo → `Arroz con Jamón y Pollo.png`
```
Next product: "Arroz con Jamón y Pollo". Fried rice with diced ham and diced chicken, egg bits and scallion.
```

### 12 · Arroz con Jamón → `Arroz con Jamón.png`
```
Next product: "Arroz con Jamón". Simple fried rice with diced ham, egg bits and scallion. Smaller and simpler than the others.
```

### 13 · Arroz solo Vegetales → `Arroz solo Vegetales.png`
```
Next product: "Arroz solo Vegetales". Vegetarian fried rice with diced carrot, bean sprouts, green peas, scallion and egg bits. No meat. Bright and colorful.
```

## Platos combinados (todo junto en un plato ovalado)

### 14 · Rice Colling → `Rice Colling.png`
```
Next product: "Rice Colling". One large oval black plate with everything together, no dividers: a generous mound of special fried rice (ham, chicken, egg, scallion) filling half of the plate, and chop suey (stir-fried bean sprouts, carrot, cabbage, celery, chicken and ham in a light glossy sauce) piled right next to it, touching the rice. Abundant, like a real Chinese restaurant plate.
```

### 15 · Combinado 1 → `Combinado 1.png`
```
Next product: "Combinado 1". One large oval black plate, everything together: a mound of special fried rice, chop suey piled next to it, and one golden crispy spring roll (lumpia) resting on top between them.
```

### 16 · Combinado 2 → `Combinado 2.png`
```
Next product: "Combinado 2". One large oval black plate, everything together: a mound of special fried rice, chop suey next to it, and pieces of crispy chicken glazed in glossy red-orange sweet and sour sauce with pineapple and bell pepper on the other side, the sauce touching the rice.
```

### 17 · Combinado 3 → `Combinado 3.png`
```
Next product: "Combinado 3". One large oval black plate, everything together: a mound of special fried rice, chop suey next to it, and a pile of golden french fries.
```

### 18 · Combinado 4 → `Combinado 4.png`
```
Next product: "Combinado 4". One large oval black plate, everything together: a mound of special fried rice, sweet and sour chicken next to it, and one golden crispy spring roll (lumpia) resting on top.
```

### 19 · Combinado 5 → `Combinado 5.png`
```
Next product: "Combinado 5". One large oval black plate, everything together: a mound of special fried rice, one golden crispy spring roll (lumpia) and a pile of golden french fries.
```

### 20 · Combinado 6 → `Combinado 6.png`
```
Next product: "Combinado 6". One large oval black plate, everything together: a mound of special fried rice, sweet and sour chicken next to it and a pile of golden french fries.
```

## Chop suey

### 21 · Chop Suey Cang Tong → `Chop Suey Cang Tong.png`
```
Next product: "Chop Suey Cang Tong", the house chop suey. In the black bowl: stir-fried bean sprouts, cabbage, carrot, celery and onion in a light glossy brown sauce, with chicken pieces, pink shrimp and char siu pork slices on top. Fresh, crunchy and glossy.
```

### 22 · Chop Suey Especial → `Chop Suey Especial.png`
```
Next product: "Chop Suey Especial". Same chop suey vegetables in light glossy sauce, with chicken pieces and ham strips.
```

### 23 · Chop Suey solo Vegetales → `Chop Suey solo Vegetales.png`
```
Next product: "Chop Suey solo Vegetales". Only stir-fried vegetables: bean sprouts, cabbage, carrot, celery, onion and green bell pepper in a light glossy sauce. No meat. Bright and fresh.
```

## Entremeses

### 24 · Lumpias de Vegetales → `Lumpias de Vegetales.png`
```
Next product: "Lumpias de Vegetales". Three golden, blistered, extra-crispy Chinese spring rolls stacked, one cut in half showing a filling of shredded cabbage, carrot and bean sprouts. A small dish of sweet and sour dipping sauce next to them. No bowl.
```

### 25 · Lumpias de Jamón y Queso → `Lumpias de Jamón y Queso.png`
```
Next product: "Lumpias de Jamón y Queso". Three golden extra-crispy spring rolls stacked, one cut in half showing ham and stretchy melted white cheese. No bowl.
```

### 26 · Papas Fritas → `Papas Fritas.png`
```
Next product: "Papas Fritas". A generous portion of golden crispy french fries in a matte black paper cone, a few fries falling out.
```

### 27 · Pollo con Salsa Agridulce → `Pollo con Salsa Agridulce.png`
```
Next product: "Pollo con Salsa Agridulce". In the black bowl: crispy battered chicken pieces glazed in shiny red-orange sweet and sour sauce, with pineapple chunks, red and green bell pepper and onion, sprinkled with sesame seeds.
```

### 28 · Costillas en Salsa Agridulce → `Costillas en Salsa Agridulce.png`
```
Next product: "Costillas en Salsa Agridulce". In the black bowl: short pork ribs glazed in shiny red-orange sweet and sour sauce with pineapple chunks and bell pepper, sprinkled with sesame seeds. Sticky and glossy.
```

### 29 · Costillas en Sal y Pimienta → `Costillas en Sal y Pimienta.png`
```
Next product: "Costillas en Sal y Pimienta". In the black bowl: crispy golden fried short pork ribs tossed with coarse salt, cracked black pepper, sliced red chili, fried garlic and chopped green scallion. Dry and crunchy, no sauce.
```

## Portada (opcional, al final)

### Arroz Cang Tong épico → `Arroz Cang Tong - epico.png`
```
EPIC HERO VERSION of "Arroz Cang Tong", the dish that opens the restaurant page. The black bowl full of house fried rice (chicken, shrimp, char siu pork, egg, scallion), but with grains of rice, shrimp, pork slices and scallion bursting up out of the bowl and frozen mid-air, as if tossed in a wok (high-speed flash look), a few wisps of steam. Cinematic warm rim light from behind, no flames. Fully inside the square frame. Transparent background (or flat pure blue #0033FF).
```

## Ingredientes flotantes (mismo chat B, al final)

Ya hechos (no hay que generarlos): pollo, jamón, huevo, papa, piña, pimentón, salsa, ají, ajo, queso.

### Arroz → `Arroz.png`
```
Now ingredients, one per image, same light: a small loose cluster of golden wok-fried rice grains, floating. Transparent background (or flat pure blue #0033FF), no shadow, centered, about 70% of a square frame.
```

### Camarón → `Camarón.png`
```
Same as before: a single cooked pink shrimp, peeled with the tail on, floating, slightly rotated.
```

### Cerdo → `Cerdo.png`
```
Same as before: a single slice of Chinese char siu pork with a glossy red edge, floating, slightly rotated.
```

### Zanahoria → `Zanahoria.png`
```
Same as before: a few thin julienned carrot sticks, floating.
```

### Cebollín → `Cebollín.png`
```
Same as before: a few pieces of chopped green scallion, floating.
```

### Germinado → `Germinado.png`
```
Same as before: a small cluster of fresh white bean sprouts, floating.
```

### Salsa de soya → `Salsa de soya.png`
```
Same as before: a single splash of dark soy sauce frozen in the air, glossy.
```

### Ajonjolí → `Ajonjolí.png`
```
Same as before: a small scatter of toasted sesame seeds, floating.
```
