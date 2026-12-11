// Uso: node cut.mjs entrada.jpg salida.png [alto_util] [x0,y0,x1,y1 a tapar]
import { removeBackground } from "@imgly/background-removal-node";
import sharp from "sharp";
const [,, input, output, hArg = "800", maskArg = "40,50,430,230"] = process.argv;
const [x0, y0, x1, y1] = maskArg.split(",").map(Number);
const meta = await sharp(input).metadata();
const h = Math.min(Number(hArg), meta.height);
const box = Buffer.from(`<svg width="${meta.width}" height="${h}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="black"/></svg>`);
const prepared = await sharp(input).extract({ left: 0, top: 0, width: meta.width, height: h }).composite([{ input: box }]).png().toBuffer();
const blob = new Blob([prepared], { type: "image/png" });
const cut = Buffer.from(await (await removeBackground(blob, { model: "medium", output: { format: "image/png" } })).arrayBuffer());
// limpiar halo: alfa < 40% → 0, > 85% → 100%
const { data, info } = await sharp(cut).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 3; i < data.length; i += 4) {
  const a = data[i] / 255;
  data[i] = a < 0.4 ? 0 : a > 0.85 ? 255 : Math.round(((a - 0.4) / 0.45) * 255);
}
await sharp(data, { raw: info }).trim({ threshold: 1 }).png({ compressionLevel: 9 }).toFile(output);
console.log("ok", output);
