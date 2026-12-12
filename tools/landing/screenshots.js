// Takes the app screenshots shown on the landing page, from the app's web version.
// Usage: serve the web export of apps/mobile (npx expo export --platform web) at APP_URL,
// then: APP_URL=http://localhost:8790 node tools/landing/screenshots.js   (needs playwright)
// Output: PNG files in tools/landing/out/ (not committed); convert them to WebP at 585 px wide
// and save them in apps/landing/src/assets/screens/.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const APP_URL = process.env.APP_URL || "http://localhost:8790";
const OUT = path.join(__dirname, "out");
const SCREENS = { producto: "/producto/P7", resumen: "/comprar/P7", pedidos: "/pedidos" };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  // Buying needs a signed-in person: save an example profile the way the app does (web storage).
  await page.addInitScript(() => {
    localStorage.setItem("tuti.welcomeSeen", "1");
    localStorage.setItem("tuti.profile", JSON.stringify({ phone: "70000001", name: "Ana", zone: "Equipetrol" }));
  });
  for (const [name, route] of Object.entries(SCREENS)) {
    await page.goto(APP_URL + route);
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    console.log(name);
  }
  await browser.close();
})();
