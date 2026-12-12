// Front door of the preview container: one public port, four parts behind it.
//   /api/*     -> Python server (FastAPI) on 127.0.0.1:8000
//   /web/*     -> older web screens (Next.js) on 127.0.0.1:3000, built with basePath /web
//   /conoce/*  -> landing page (static files)
//   /app/*     -> redirect to the same path at /, where the app now lives
//   anything else -> the app's web version (static files, single-page app)
// Plain Node, no packages.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 10000);
const ROOT = process.env.TUTI_STATIC_ROOT || "/app/static";
const APP_DIR = path.join(ROOT, "app");
const LANDING_DIR = path.join(ROOT, "conoce");
// Pictures the older screens load by absolute path (/products, /art, ...).
const WEB_PUBLIC_DIR = process.env.TUTI_WEB_PUBLIC || "/app/web/public";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8", ".map": "application/json",
};

function proxy(req, res, port) {
  const upstream = http.request(
    { host: "127.0.0.1", port, method: req.method, path: req.url, headers: req.headers },
    (up) => { res.writeHead(up.statusCode || 502, up.headers); up.pipe(res); },
  );
  upstream.on("error", () => { res.writeHead(502); res.end("Starting, try again in a few seconds."); });
  req.pipe(upstream);
}

// Returns the file inside dir for urlPath, or null. Never leaves dir.
function findFile(dir, urlPath) {
  const target = path.normalize(path.join(dir, urlPath));
  if (!target.startsWith(dir)) return null;
  for (const candidate of [target, path.join(target, "index.html")]) {
    try { if (fs.statSync(candidate).isFile()) return candidate; } catch { /* not there */ }
  }
  return null;
}

function sendFile(req, res, file) {
  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  const cache = file.includes(`${path.sep}_expo${path.sep}`) ? "public, max-age=31536000, immutable" : "no-cache";
  res.writeHead(200, { "Content-Type": type, "Cache-Control": cache });
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(file).pipe(res);
}

function redirect(res, location) {
  res.writeHead(302, { Location: location });
  res.end();
}

http.createServer((req, res) => {
  const url = new URL(req.url, "http://local");
  let p;
  try { p = decodeURIComponent(url.pathname); } catch { p = url.pathname; }

  if (p === "/api" || p.startsWith("/api/")) return proxy(req, res, 8000);
  if (p === "/web" || p.startsWith("/web/")) return proxy(req, res, 3000);

  if (p === "/app" || p.startsWith("/app/")) return redirect(res, (p.slice(4) || "/") + url.search);

  if (p === "/conoce") return redirect(res, "/conoce/" + url.search);
  if (p.startsWith("/conoce/")) {
    const file = findFile(LANDING_DIR, p.slice("/conoce".length));
    if (file) return sendFile(req, res, file);
    res.writeHead(404); return res.end("Not found");
  }

  const file = findFile(APP_DIR, p) || findFile(WEB_PUBLIC_DIR, p);
  if (file) return sendFile(req, res, file);
  // Single-page app: unknown paths open the app, which shows the right screen.
  return sendFile(req, res, path.join(APP_DIR, "index.html"));
}).listen(PORT, "0.0.0.0", () => console.log(`Preview listening on ${PORT}`));
