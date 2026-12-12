/**
 * Prompts para crear / mejorar las fotos de producto con ChatGPT (generación de imágenes).
 * Se usan en `npm run prompts` y luego en /admin/imagenes y /panel/menu.
 *
 * Objetivo: fotos de estudio recortadas que funcionen en el hero animado
 * (referencia: materiales/plataforma/referencias). Todas comparten ángulo, luz y
 * escala para que la salida/entrada entre productos se vea como una sola sesión de fotos.
 *
 * Fondo: transparente; si ChatGPT no puede, AZUL sólido #0033FF (casi ningún alimento es
 * azul, así `npm run images` lo quita limpio sin comerse la lechuga ni la tocineta).
 */
import { ingredient } from "@/config/ingredients";

export const CHROMA_HEX = "#0033FF";

export interface ImagePromptInput {
  name: string;
  description: string | null;
  productType: string | null;
  bgColor: string;
  floating?: string[];
  /** Notas de fidelidad escritas mirando la foto original */
  notes?: ProductPhotoNotes;
}

export interface ProductPhotoNotes {
  /** Capas / contenido exacto, de abajo hacia arriba */
  layers: string;
  /** Qué se conserva aunque normalmente se quite (ej. papas en un combo) */
  keep?: string;
  /** Qué quitar además de lo habitual (ej. cajita de jugo de marca) */
  remove?: string;
}

export type LightingMood = "embers" | undefined;

const MOOD: Record<NonNullable<LightingMood>, string> = {
  embers: `MOOD: the website background is pure black with glowing embers and sparks, so light every product as if it floats above a hot charcoal grill: strong warm orange-amber rim light from below and behind, soft white key light from the top-left, deep rich shadows, glistening surfaces. Do NOT draw flames, embers or smoke in the image (the website adds them).`,
};

const OUTPUT_RULES = [
  `OUTPUT: transparent background PNG with alpha. If transparency is not possible, use a perfectly flat solid pure blue background ${CHROMA_HEX}: no gradient, no vignette, no floor, no shadow, no reflection.`,
  `Product centered, filling 80–85% of a square 1:1 frame (2048×2048), nothing cropped, clean crisp edges with no halo.`,
].join("\n");

const STYLE_RULES = [
  `STYLE: ultra-realistic high-end commercial food photography, like a global burger chain's hero campaign. Medium-format camera, 100 mm macro lens, f/8, every layer tack sharp from front to back.`,
  `Camera: front view at eye level, very slightly from above (about 10°) so a little of the top is visible; product centered and upright, tilted 3–5°, floating in the air (like a premium burger website hero).`,
  `Juicy and appetizing: glossy melted cheese drips, crispy textured bacon, fresh crisp vegetables with tiny water droplets, toasted bun with a subtle shine.`,
  `Lighting: soft key light from the top-left, strong warm rim light from behind to separate the edges, rich natural colors, deep but clean contrast, no oversaturation.`,
].join("\n");

/** Mensaje maestro: se pega UNA vez al inicio del chat; fija las reglas para toda la serie. */
export function masterPrompt(businessName: string, mood?: LightingMood): string {
  return [
    `You are my food photographer and retoucher for "${businessName}". Its menu website shows every product huge, cut out and floating over ${mood === "embers" ? "a black background with glowing embers" : "a solid color background that changes between products"}, with its real ingredients flying around it (I will also ask you for those ingredients one by one). I will send you products one by one: sometimes a photo from the current menu, sometimes only a description.`,
    ``,
    `FIDELITY (most important when I attach a photo): recreate the SAME product — same recipe, ingredients, quantities, layer order, bun type and color, cheese, sauces and proportions as the photo. Do not add or remove ingredients, do not invent garnish. If my text lists an ingredient that the photo hides, make it visible.`,
    `REMOVE from the photo: fries (unless I say they are part of the product), wooden board, plate, flames, smoke, price tags, packaging, text, logos and the whole background.`,
    ``,
    STYLE_RULES,
    ...(mood ? [MOOD[mood]] : []),
    ``,
    OUTPUT_RULES,
    ``,
    `CONSISTENCY: every image in this chat must share the same camera angle, lens, lighting and scale, as if it were one single photo shoot.`,
    `Some messages bring their own camera or styling notes (drinks, hot dogs, fries): follow those over the general ones, keeping the same light and scale.`,
    `Answer only with the image. Ready? I'll send the first product.`,
  ].join("\n");
}

/** Mejorar una foto existente del menú (se adjunta la foto original). */
export function improvePrompt(p: ImagePromptInput): string {
  const n = p.notes;
  return [
    `[Attach the photo] Recreate THIS exact product following all the rules of this chat.`,
    `Product: "${p.name}" — ${clean(p.description)}`,
    ...(n ? [`EXACT CONTENT, bottom to top (keep this order, quantities and colors): ${clean(n.layers)}`] : []),
    ...(n?.keep ? [`KEEP: ${clean(n.keep)}`] : []),
    `REMOVE: ${n?.remove ? `${n.remove.replace(/\.$/, "")}, ` : ""}${n?.keep ? "" : "fries, "}wooden board, plate, flames, smoke, price tag, text and the whole background.`,
    `It must be recognizably the same ${p.productType ?? "dish"}, but shot in a premium studio: tack sharp, juicy, perfectly lit, isolated, every ingredient visible.`,
    OUTPUT_RULES,
  ].join("\n");
}

const DRINK = /glass|drink|cocktail|beer|juice|shot|bottle|lemonade|milkshake|frappe|tea|soda|sangria|michelada|margarita|mojito|daiquiri|colada/i;

/** Las reglas de estilo están pensadas para hamburguesas: se adaptan a bebidas y perros calientes. */
function styleFor(type: string): string {
  if (DRINK.test(type)) {
    return STYLE_RULES.replace(
      /Juicy and appetizing:.*$/m,
      `Refreshing and appetizing: cold condensation droplets on the glass, crystal-clear ice, vivid true liquid color, fresh garnish exactly as described. Show the whole glass or bottle, upright.`,
    ).replace("like a global burger chain's hero campaign", "like a premium bar's cocktail campaign");
  }
  if (/hot dog/i.test(type)) {
    return STYLE_RULES.replace(
      /Camera:.*$/m,
      `Camera: 3/4 side view slightly from above (about 20°) so the whole length of the hot dog and every topping is visible; product centered, tilted 3–5°, floating in the air.`,
    ).replace(
      /Juicy and appetizing:.*$/m,
      `Juicy and appetizing: soft glossy toasted brioche bun, snappy grilled sausage with grill marks, generous sauces in neat zig-zags, crispy shoestring potato sticks ("papitas cabello de ángel") on top, sweet corn kernels and melted cheese.`,
    );
  }
  if (/fries|plate|platter/i.test(type)) {
    return STYLE_RULES.replace(
      /Juicy and appetizing:.*$/m,
      `Juicy and appetizing: crispy golden fries, glossy melted cheese, toppings piled generously and clearly visible. Serve it in a simple matte black paper tray or bowl (the only container allowed).`,
    ).replace("product centered and upright", "product centered");
  }
  return STYLE_RULES;
}

/** Crear desde cero (el menú no trae foto). */
export function productImagePrompt(p: ImagePromptInput): string {
  const type = p.productType?.trim() || "dish";
  const container = /fries|plate|platter/i.test(type) ? "no plate (only the black paper tray)" : "no plate";
  return [
    `Ultra-realistic commercial food photo of "${p.name}", a ${type}: ${clean(p.description)}`,
    styleFor(type),
    OUTPUT_RULES,
    `${container[0].toUpperCase() + container.slice(1)}, no board, no table, no props, no hands, no text, no logos, no brand labels. Not illustrated, not a 3D render.`,
  ].join("\n");
}

/**
 * Versión ÉPICA para el producto que abre el hero: "explosión" vertical de capas
 * congelada en el aire. Pensada para hamburguesas y sándwiches; para el resto, un
 * estallido de ingredientes alrededor del producto.
 */
export function epicHeroPrompt(p: ImagePromptInput): string {
  const stacked = /burger|sandwich|choripan/i.test(p.productType ?? "");
  const layers = (p.floating ?? []).map((k) => ingredient(k).en).join(", ");
  const composition = stacked
    ? [
        `COMPOSITION — "levitating stack": the same ${p.productType} exploded vertically in slow motion. Every layer floats separated by a few centimeters, all aligned on one vertical axis, each layer slightly rotated (2–6°) for energy:`,
        `top bun (glossy toasted brioche) at the top → then every filling layer in the real order of the recipe → bottom bun at the bottom.`,
        `Melted cheese stretches in thin strings between layers, a few crumbs, sauce drops and tiny bits of ${layers || "the fillings"} frozen mid-air (1/8000 s high-speed flash look).`,
        `The stack is taller than wide: it must still fit entirely inside the square frame with margin.`,
      ]
    : [
        `COMPOSITION — "ingredient burst": the product in the center while its ingredients (${layers}) burst outward around it in slow motion, splashes and drops frozen mid-air (1/8000 s high-speed flash look).`,
      ];
  return [
    `[Attach the original photo if there is one] EPIC HERO VERSION of "${p.name}" — the signature product that opens the website. Same recipe as the photo/description: ${clean(p.description)}`,
    ...composition,
    `LIGHT: cinematic. Warm orange-gold rim light from behind and below (a subtle nod to fire and the grill, but NO flames, NO smoke in the image), soft cool fill from the front, deep contrast, every surface glistening.`,
    `Ultra-realistic photography, medium format, f/11, everything tack sharp. Not illustrated, not 3D render, no text, no logos.`,
    OUTPUT_RULES,
  ].join("\n");
}

export function ingredientImagePrompt(ingredientKeyOrName: string): string {
  const name = ingredient(ingredientKeyOrName).en;
  return [
    `Ultra-realistic photo of a single ${name}, floating in mid-air, slightly rotated, fresh and glossy, tack sharp, same lighting as the product photos (soft key light top-left, warm rim light from behind).`,
    `Transparent background PNG with alpha (if not possible: flat solid pure blue ${CHROMA_HEX}). No shadow, no other objects, no text.`,
    `Centered, filling about 70% of a square 1:1 frame.`,
  ].join("\n");
}

function clean(text: string | null): string {
  return (text ?? "").trim().replace(/\.$/, "") + ".";
}
