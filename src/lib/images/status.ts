export interface ImageCounts {
  total: number;
  withPhoto: number;
  pending: number;
}

export type PhotoState = "photo" | "pending";

export const photoState = (p: { image_cutout_url: string | null }): PhotoState => (p.image_cutout_url ? "photo" : "pending");

export function countImages(products: { image_cutout_url: string | null }[]): ImageCounts {
  const withPhoto = products.filter((p) => p.image_cutout_url).length;
  return { total: products.length, withPhoto, pending: products.length - withPhoto };
}

export const STATE_LABEL: Record<PhotoState, string> = { photo: "Con foto", pending: "Sin foto" };
