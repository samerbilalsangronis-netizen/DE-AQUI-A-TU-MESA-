/** Utilidades de color: contraste para texto legible y nombre del color para prompts. */

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function channel(c: number) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Texto oscuro o claro según el fondo (AA) */
export function readableOn(bg: string, dark = "#0F0D0B", light = "#F6F1E7"): string {
  return contrastRatio(bg, dark) >= contrastRatio(bg, light) ? dark : light;
}

export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const NAMED_COLORS: [string, string][] = [
  ["golden yellow", "#F2B705"],
  ["lemon yellow", "#FFD60A"],
  ["mustard", "#E1AD01"],
  ["orange", "#FB8500"],
  ["burnt orange", "#E85D04"],
  ["terracotta", "#C8553D"],
  ["tomato red", "#E63946"],
  ["crimson red", "#D7263D"],
  ["deep red", "#9B2226"],
  ["pink", "#E07A9F"],
  ["salmon pink", "#F28482"],
  ["purple", "#7B2CBF"],
  ["deep purple", "#5A189A"],
  ["teal", "#1B998B"],
  ["mint green", "#95D5B2"],
  ["green", "#43AA8B"],
  ["forest green", "#2D6A4F"],
  ["olive green", "#6A994E"],
  ["sky blue", "#4CC9F0"],
  ["navy blue", "#1D3557"],
  ["chocolate brown", "#6F4E37"],
  ["dark brown", "#3D2B1F"],
  ["caramel", "#C68B59"],
  ["sand beige", "#DDB892"],
  ["cream", "#F6F1E7"],
  ["warm peach", "#F2CC8F"],
  ["charcoal", "#2B2B2B"],
];

/** Nombre aproximado en inglés del color (para el prompt de ChatGPT) */
export function colorName(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  let best = NAMED_COLORS[0][0];
  let bestDist = Infinity;
  for (const [name, h] of NAMED_COLORS) {
    const [r2, g2, b2] = hexToRgb(h);
    // distancia ponderada (aproximación perceptual "redmean")
    const rm = (r + r2) / 2;
    const d = (2 + rm / 256) * (r - r2) ** 2 + 4 * (g - g2) ** 2 + (2 + (255 - rm) / 256) * (b - b2) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = name;
    }
  }
  return best;
}
