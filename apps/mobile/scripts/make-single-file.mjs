// Packs the web export (dist/) into ONE html file with everything inside it
// (code, fonts, pictures). Used to share a preview as a single page.
//   npx expo export --platform web && node scripts/make-single-file.mjs dist tuti.html
import { readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

const [distDir = "dist", outFile = "tuti.html"] = process.argv.slice(2);
const TYPES = { ".svg": "image/svg+xml", ".png": "image/png", ".ttf": "font/ttf", ".jpg": "image/jpeg" };

function dataUri(path) {
  const type = TYPES[extname(path)] ?? "application/octet-stream";
  return `data:${type};base64,${readFileSync(path).toString("base64")}`;
}

let html = readFileSync(join(distDir, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)];
let code = scripts.map((m) => readFileSync(join(distDir, m[1]), "utf8")).join("\n;\n");

let count = 0;
code = code.replace(/"(\/assets\/[^"]+)"/g, (_, p) => {
  count++;
  return `"${dataUri(join(distDir, p))}"`;
});

html = html.replace(/<script src="[^"]+" defer><\/script>/g, "");
html = html.replace(/<link rel="icon"[^>]*>/, "");
const safe = code.replace(/<\/script/gi, "<\\/script");
// The app's screens are chosen by the address path. A shared single page can live at
// any path, so start the app at "/" (Descubrir).
const startAtHome = `<script>try{if(location.pathname!=="/")history.replaceState(null,"","/")}catch(e){}</script>`;
html = html.replace("</body>", () => `${startAtHome}\n<script>${safe}</script>\n</body>`);
writeFileSync(outFile, html);
console.log(`Wrote ${outFile}: ${count} pictures and fonts inside, ${(html.length / 1e6).toFixed(1)} MB`);
