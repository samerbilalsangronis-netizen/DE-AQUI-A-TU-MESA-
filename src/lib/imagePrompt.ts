/**
 * Generador de prompts para crear las fotos de producto con ChatGPT.
 * Se usa en /admin/imagenes, /panel/menu y en `npm run prompts`.
 */
import { colorName } from "./colors";
import { ingredient } from "@/config/ingredients";

export interface ImagePromptInput {
  name: string;
  description: string | null;
  productType: string | null;
  bgColor: string;
}

export function productImagePrompt(p: ImagePromptInput): string {
  const type = p.productType?.trim() || "dish";
  const description = (p.description ?? "").trim().replace(/\.$/, "");
  return [
    `Professional food product photo of "${p.name}": ${description || type}.`,
    `Hero shot, the ${type} centered, slightly angled 3/4 view, ultra sharp, appetizing, fresh ingredients visible, studio lighting with soft highlights.`,
    `Isolated on a plain solid ${colorName(p.bgColor)} background (${p.bgColor.toUpperCase()}) so it can be cut out easily, no plate, no table, no props, no text, no logos, no hands.`,
    `Square 1:1, high resolution, realistic photography, not illustrated, not 3D render.`,
  ].join("\n");
}

export function ingredientImagePrompt(ingredientKeyOrName: string): string {
  const name = ingredient(ingredientKeyOrName).en;
  return `Single ${name} piece, fresh and realistic, isolated on a plain white background, studio food photography, sharp focus, no shadow, no text. Square 1:1.`;
}
