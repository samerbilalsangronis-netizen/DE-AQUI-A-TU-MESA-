/**
 * Notas de fidelidad para recrear con ChatGPT las fotos reales de cada menú.
 * Se escriben mirando la foto original (productos/originales/<Nombre>.jpg).
 * Clave: "<slug del negocio>/<slug del producto>".
 */
import type { ProductPhotoNotes } from "@/lib/imagePrompt";

export const IMAGE_NOTES: Record<string, ProductPhotoNotes> = {
  // ---------------- Épico Burger ----------------
  "epico-burger/chicago": {
    layers:
      "golden toasted bottom bun; curly green lettuce; white house sauce; thick tomato slice; red onion rings; thick seared beef patty; melted orange cheddar slice; two wide bacon slices draped and hanging over the right side; second thick seared beef patty; melted orange cheddar slice; a fried egg with glossy yolk peeking out (it's in the recipe, the photo hides it); tall shiny golden brioche top bun",
  },
  "epico-burger/nueva-york": {
    layers:
      "golden bottom bun; thick seared beef patty; square cheddar cheese slice melting over the edges; strips of glossy caramelized bacon; second thick seared beef patty; second cheddar slice; more caramelized bacon strips sticking out; shiny golden brioche top bun",
  },
  "epico-burger/rosario": {
    layers:
      "golden bottom bun; abundant curly green lettuce; sliced grilled chicken breast and sliced grilled beef with charred edges; a butterflied red grilled chorizo on top; everything glistening with green chimichurri (parsley, garlic, red pepper bits); shiny golden brioche top bun",
  },
  "epico-burger/londres": {
    layers:
      "golden bottom bun; green lettuce; thick crispy breaded chicken croquette completely drenched in thick glossy bright-yellow cheddar fondue that drips down, sprinkled with crispy bacon bits and sweet corn kernels; shiny golden brioche top bun",
  },
  "epico-burger/dublin": {
    layers:
      "golden bottom bun; green lettuce and white sauce; grilled onions; whisky-glazed beef patty with a glossy dark glaze; melted yellow american cheese; folded smoked ham slices; long crispy bacon strip hanging over the side; shiny golden brioche top bun",
  },
  "epico-burger/berlin": {
    layers:
      "golden bottom bun; thick seared beef patty; melted mozzarella and cheddar; a generous creamy pinkish bacon sauce poured over everything, full of crispy bacon bits, dripping down the sides; shiny golden brioche top bun",
  },
  "epico-burger/manhattan": {
    layers:
      "golden bottom bun; green lettuce; big crispy breaded chicken breast; two crispy bacon strips; a generous glossy beige-pink Chick-fil-A style sauce poured over and dripping down the sides; shiny golden brioche top bun",
  },
  "epico-burger/montreal": {
    layers:
      "golden bottom bun; a bed of smashed fried green plantain; smoked pork chop; BBQ caramelized onions; melted mozzarella; red tomato slice; frilly green lettuce; shiny golden brioche top bun",
  },
  "epico-burger/buenos-aires": {
    layers:
      "golden bottom bun; green lettuce; seared beef patty smothered in thick white creamy mushroom and black pepper sauce dripping down; crispy bacon on one side; shiny golden brioche top bun",
  },
  "epico-burger/hamburgo": {
    layers:
      "golden bottom bun; curly green lettuce; white sauce; red onion rings; fried egg; seared beef patty; melted orange cheddar slice; bacon slices on the sides; shiny golden brioche top bun",
  },
  "epico-burger/napoles": {
    layers:
      "golden bottom bun; frilly green lettuce; grilled red tomato slices; seared beef patty; thick melted white mozzarella; fresh basil leaves; shiny golden brioche top bun",
  },
  "epico-burger/mini-burger": {
    layers:
      "small kids burger: golden bottom bun; smashed plantain; beef patty; melted cheddar; crispy bacon; small shiny golden brioche top bun",
    remove: "the juice box and the chocolate surprise egg (they have brand logos)",
  },
  "epico-burger/cordoba": {
    layers:
      "long toasted golden brioche roll (hot-dog style) filled with a split grilled chorizo, covered with melted golden mozzarella and generous green chimichurri on top",
  },
  "epico-burger/roma": {
    layers:
      "long toasted golden brioche roll filled with grilled chorizo, melted mozzarella, grilled tomato slices and green basil pesto drizzled on top",
  },
  "epico-burger/oklahoma": {
    layers:
      "long toasted golden brioche roll filled with grilled chorizo, melted cheddar, caramelized onions and crispy bacon bits on top",
  },
  "epico-burger/promo-mini-box": {
    layers:
      "four mini cheeseburgers (golden brioche buns, beef, cheddar, bacon, lettuce, red onion) arranged in a tight group around a pile of french fries covered with melted cheddar and bacon bits",
    keep: "the fries with melted cheese and bacon (they are part of the combo)",
    remove: "the blue plate",
  },
  "epico-burger/papas-epico": {
    layers:
      "a generous pile of thick golden french fries completely covered with glossy cheddar fondue, crispy bacon bits and sweet corn kernels, in a simple matte black paper food tray (no logo)",
    keep: "the fries (they are the product) and a plain matte black paper tray instead of the checkered paper",
  },
  "epico-burger/nuggets-kids": {
    layers:
      "seasoned golden french fries and four round crispy breaded chicken nuggets, in a simple matte black paper food tray (no logo)",
    keep: "the fries (they are part of the product) and a plain matte black paper tray instead of the white paper",
    remove: "the juice box and the surprise egg (they have brand logos)",
  },
  "epico-burger/nuggets-epico": {
    layers:
      "seasoned golden french fries and four round crispy breaded chicken nuggets, in a simple matte black paper food tray (no logo)",
    keep: "the fries (they are part of the product) and a plain matte black paper tray instead of the white paper",
  },
};
