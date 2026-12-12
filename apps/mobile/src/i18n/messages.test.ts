/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "./en.ts";
import { es } from "./es.ts";

// Words users must never see (docs/como-trabajamos.md: no crypto words in any screen).
const FORBIDDEN = /cripto|crypto|blockchain|solana|billetera digital|wallet|token|usdc|\bgas\b|transacci[oó]n|transaction|escrow/i;

test("Spanish and English have the same keys", () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(es).sort());
});

test("no forbidden words in app text", () => {
  for (const [key, text] of [...Object.entries(es), ...Object.entries(en)]) {
    assert.ok(!FORBIDDEN.test(text), `${key}: "${text}"`);
  }
});

test("the name is written Tuti, never TUTI", () => {
  for (const text of [...Object.values(es), ...Object.values(en)]) {
    assert.ok(!text.includes("TUTI"), text);
  }
});
