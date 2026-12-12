/**
 * Íconos PNG de la PWA a partir de los SVG (npm run icons:pwa).
 * Android/Chrome los pide en PNG para instalar y notificar; iOS usa apple-touch-icon.
 */
import { readFileSync } from "node:fs";
import sharp from "sharp";

const dir = "public/icons";
const icon = readFileSync(`${dir}/icon.svg`);
const maskable = readFileSync(`${dir}/icon-maskable.svg`);
// Insignia monocroma (barra de estado de Android): solo la silueta del pin en blanco
const badge = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="29" r="11" fill="none" stroke="#fff" stroke-width="4"/><path d="M24 3c-4.4 0-8 3.4-8 7.7 0 5.3 8 12.3 8 12.3s8-7 8-12.3C32 6.4 28.4 3 24 3Z" fill="#fff"/></svg>`,
);

async function main() {
  const jobs: [Buffer, number, string, string?][] = [
    [icon, 192, "icon-192.png"],
    [icon, 512, "icon-512.png"],
    [maskable, 512, "icon-maskable-512.png"],
    [maskable, 180, "apple-touch-icon.png", "#E4572E"],
    [badge, 96, "badge-96.png"],
  ];
  for (const [svg, size, name, flatten] of jobs) {
    let img = sharp(svg, { density: 384 }).resize(size, size);
    if (flatten) img = img.flatten({ background: flatten });
    await img.png().toFile(`${dir}/${name}`);
    console.log(`✔ ${dir}/${name}`);
  }
}
main();
