"use client";
/**
 * Prepara una foto de producto en el navegador antes de subirla:
 *   1. Si ya trae transparencia (PNG de ChatGPT), se respeta.
 *   2. Si el fondo es un color liso (el azul #0033FF que pedimos a ChatGPT, blanco, etc.),
 *      se quita por color tomando de referencia las esquinas.
 *   3. Se recortan los bordes vacíos, se limita a 1400 px y se guarda en WebP (con alfa).
 * Así una foto de 4–6 MB queda en ~150–400 KB sin perder calidad visible en el teléfono.
 * Las fotos con fondo real (mesa, local) no se pueden recortar aquí: se avisa.
 */

export type CutoutMethod = "alpha" | "color" | "none";

export interface PreparedImage {
  file: File;
  method: CutoutMethod;
  width: number;
  height: number;
  /** Peso original y final, para mostrarlo */
  before: number;
  after: number;
}

const MAX_WORK = 2048;
const MAX_OUT = 1400;

export async function prepareProductImage(file: File, { max = MAX_OUT }: { max?: number } = {}): Promise<PreparedImage> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_WORK / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const c = canvas(w, h);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  const img = ctx.getImageData(0, 0, w, h);
  const method = cutout(img);
  if (method === "color") ctx.putImageData(img, 0, 0);

  // recortar bordes transparentes (con un pequeño margen)
  const box = method === "none" ? { x: 0, y: 0, w, h } : alphaBox(img);
  const pad = Math.round(Math.max(box.w, box.h) * 0.02);
  const sx = Math.max(0, box.x - pad);
  const sy = Math.max(0, box.y - pad);
  const sw = Math.min(w - sx, box.w + pad * 2);
  const sh = Math.min(h - sy, box.h + pad * 2);
  const k = Math.min(1, max / Math.max(sw, sh));
  const out = canvas(Math.round(sw * k), Math.round(sh * k));
  const octx = out.getContext("2d")!;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(c, sx, sy, sw, sh, 0, 0, out.width, out.height);

  let blob = await toBlob(out, "image/webp", 0.86);
  // Safari viejo no codifica WebP: PNG si tiene alfa, JPG si no
  if (!blob || blob.type !== "image/webp") blob = await toBlob(out, method === "none" ? "image/jpeg" : "image/png", 0.88);
  if (!blob) throw new Error("DAM_IMAGE: No se pudo procesar la imagen");
  const ext = blob.type.split("/")[1].replace("jpeg", "jpg");
  const base = file.name.replace(/\.[^.]+$/, "") || "foto";
  return {
    file: new File([blob], `${base}.${ext}`, { type: blob.type }),
    method,
    width: out.width,
    height: out.height,
    before: file.size,
    after: blob.size,
  };
}

/** Modifica `img` si quita el fondo por color. */
export function cutout(img: ImageData): CutoutMethod {
  const { data, width: w, height: h } = img;
  let transparent = 0;
  for (let i = 3; i < data.length; i += 16) if (data[i] < 250) transparent++;
  if (transparent / (data.length / 16) > 0.02) return "alpha";

  // color de las 4 esquinas (parches de 6×6)
  const patch = (x0: number, y0: number) => {
    const s = [0, 0, 0];
    let n = 0;
    for (let y = y0; y < y0 + 6; y++)
      for (let x = x0; x < x0 + 6; x++) {
        const i = (y * w + x) * 4;
        s[0] += data[i];
        s[1] += data[i + 1];
        s[2] += data[i + 2];
        n++;
      }
    return s.map((v) => v / n);
  };
  if (w < 24 || h < 24) return "none";
  const corners = [patch(2, 2), patch(w - 8, 2), patch(2, h - 8), patch(w - 8, h - 8)];
  const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const bg = [0, 1, 2].map((ch) => corners.reduce((s, p) => s + p[ch], 0) / 4);
  if (corners.some((p) => dist(p, bg) > 22)) return "none"; // fondo no uniforme: foto real

  let cleared = 0;
  for (let i = 0; i < data.length; i += 4) {
    const d = Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2]);
    const a = d < 28 ? 0 : d < 60 ? Math.round(((d - 28) / 32) * 255) : 255;
    if (a < 255) {
      cleared++;
      // quitar el tinte del fondo en los bordes semitransparentes
      if (a > 0) {
        const t = a / 255;
        for (let ch = 0; ch < 3; ch++) data[i + ch] = clamp((data[i + ch] - bg[ch] * (1 - t)) / t);
      }
    }
    data[i + 3] = a;
  }
  // si casi nada era fondo, no era un fondo liso de verdad
  return cleared / (w * h) > 0.08 ? "color" : "none";
}

function alphaBox(img: ImageData) {
  const { data, width: w, height: h } = img;
  let x0 = w,
    y0 = h,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  return x1 < 0 ? { x: 0, y: 0, w, h } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

const toBlob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob | null>((r) => c.toBlob(r, type, q));

export const kb = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`);

export const METHOD_NOTE: Record<CutoutMethod, string> = {
  alpha: "Ya venía sin fondo",
  color: "Fondo de color quitado",
  none: "Tiene fondo: se verá con su fondo. Mejor una foto sin fondo o con fondo liso (azul o blanco).",
};
