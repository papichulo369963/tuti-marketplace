// Copies the shared Tuti drawings (packages/ui/art) into public/art before dev and build,
// so the web screens, the phone app and the landing page all show the same files.
import { cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "..", "..", "packages", "ui", "art");
const target = join(here, "..", "public", "art");

if (!existsSync(source)) {
  console.error(`Missing ${source}: the shared drawings folder is required.`);
  process.exit(1);
}
cpSync(source, target, { recursive: true, filter: (p) => !p.endsWith(".md") });
console.log("Shared drawings copied to public/art");
