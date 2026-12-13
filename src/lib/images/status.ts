import type { ImageStatus } from "@/types/domain";

export interface ImageCounts {
  total: number;
  withPhoto: number;
  promptReady: number;
  pending: number;
}

export type PhotoState = "photo" | "prompt" | "pending";

export function photoState(p: { image_cutout_url: string | null; image_status: ImageStatus }): PhotoState {
  if (p.image_cutout_url) return "photo";
  return p.image_status === "prompt_ready" ? "prompt" : "pending";
}

export function countImages(products: { image_cutout_url: string | null; image_status: ImageStatus }[]): ImageCounts {
  const c: ImageCounts = { total: products.length, withPhoto: 0, promptReady: 0, pending: 0 };
  for (const p of products) {
    const s = photoState(p);
    if (s === "photo") c.withPhoto++;
    else if (s === "prompt") c.promptReady++;
    else c.pending++;
  }
  return c;
}

export const STATE_LABEL: Record<PhotoState, string> = { photo: "Con foto", prompt: "Prompt listo", pending: "Pendiente" };
