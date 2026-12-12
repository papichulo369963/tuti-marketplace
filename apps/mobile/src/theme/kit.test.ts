// Drift check for the shared Tuti kit: screens and components may not invent their own
// colors or type. Colors come from theme/tokens (packages/ui/tokens.json), type from <Txt />.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

const SRC = new URL("..", import.meta.url).pathname;

// Files allowed to hold raw values, and why.
const ALLOWED = new Set([
  "theme/materialIcons.ts", // generated icon paths
  "components/Logo.tsx", // the exact flag colors of Julio's Stitch logo
]);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx)$/.test(name) && !name.endsWith(".test.ts") ? [path] : [];
  });
}

const sources = files(SRC)
  .map((path) => ({ path: relative(SRC, path), text: readFileSync(path, "utf8") }))
  .filter(({ path }) => !path.startsWith("theme/") || path === "theme/illustrations.ts")
  .filter(({ path }) => !ALLOWED.has(path));

test("no hand-written hex colors outside the theme", () => {
  for (const { path, text } of sources) {
    const found = text.match(/["'`]#[0-9a-fA-F]{3,8}["'`]/g);
    assert.equal(found, null, `${path} uses ${found}; use color[...] from theme/tokens`);
  }
});

test("no hand-written fonts or font sizes outside <Txt />", () => {
  for (const { path, text } of sources) {
    if (path === "components/Txt.tsx") continue;
    const found = text.match(/\b(fontFamily|fontSize|fontWeight)\s*:/g);
    assert.equal(found, null, `${path} sets ${found}; use <Txt variant=...>`);
  }
});

test("drawings come only from Julio's Stitch art", () => {
  for (const { path, text } of sources) {
    assert.ok(!text.includes("packages/ui/illustrations"), `${path} uses the retired code-drawn illustrations`);
  }
});
