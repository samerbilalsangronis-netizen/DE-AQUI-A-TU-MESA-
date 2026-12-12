// Junta la Edge Function send-push en UN archivo para pegarlo en el editor web de Supabase
// (Edge Functions → Deploy a new function → Via Editor). Uso: npm run push:bundle
import { build } from "esbuild";
import { writeFileSync } from "node:fs";

const out = await build({
  entryPoints: ["supabase/functions/send-push/index.ts"],
  bundle: true,
  format: "esm",
  platform: "neutral",
  target: "es2022",
  external: ["npm:*"],
  write: false,
  legalComments: "none",
});
const header = `// ⚠️ Archivo generado con "npm run push:bundle" a partir de supabase/functions/send-push/.
// Pégalo completo en Supabase → Edge Functions → send-push (editor web). No lo edites a mano.\n`;
writeFileSync("supabase/functions/send-push-web.ts", header + out.outputFiles[0].text);
console.log("✔ supabase/functions/send-push-web.ts");
