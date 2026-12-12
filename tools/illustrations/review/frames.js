// Renders every animated illustration frame by frame into one filmstrip PNG per drawing,
// so a person can check each moment of the animation (docs/diseno/revision-animaciones.md).
// Usage: node tools/illustrations/review/frames.js   (needs: npm i -D playwright)
// Output: tools/illustrations/review/out/<name>.png  (not committed)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../../../packages/ui/illustrations");
const OUT = path.join(__dirname, "out");
const STEP_MS = 60; // one frame every 60 ms
const SCALE = 2;

function svgFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? svgFiles(path.join(dir, e.name)) : e.name.endsWith(".svg") ? [path.join(dir, e.name)] : []);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: SCALE });
  for (const file of svgFiles(ROOT)) {
    const svg = fs.readFileSync(file, "utf8");
    if (!svg.includes("@keyframes")) continue;
    await page.setContent(`<body style="margin:0;background:#FCF9F4">${svg}</body>`);
    const total = await page.evaluate(() => {
      const anims = document.getAnimations();
      anims.forEach((a) => a.pause());
      return Math.max(...anims.map((a) => a.effect.getComputedTiming().endTime));
    });
    const box = await page.locator("svg").boundingBox();
    const frames = [];
    for (let t = 0; t <= total + STEP_MS; t += STEP_MS) {
      const ms = Math.min(t, total);
      await page.evaluate((ms) => document.getAnimations().forEach((a) => (a.currentTime = ms)), ms);
      frames.push({ ms, png: (await page.screenshot({ clip: box })).toString("base64") });
      if (ms === total) break;
    }
    const cells = frames.map((f) =>
      `<figure style="margin:0;text-align:center;font:12px monospace"><img src="data:image/png;base64,${f.png}" width="${box.width}"><figcaption>${Math.round(f.ms)} ms</figcaption></figure>`).join("");
    await page.setContent(`<body style="margin:0;padding:8px;display:flex;flex-wrap:wrap;gap:8px;width:${(box.width + 8) * 6}px;background:#fff">${cells}</body>`);
    const name = path.relative(ROOT, file).replace(/[\\/]/g, "__").replace(".svg", ".png");
    await page.screenshot({ path: path.join(OUT, name), fullPage: true });
    console.log(`${name}: ${frames.length} frames, ${total} ms`);
  }
  await browser.close();
})();
