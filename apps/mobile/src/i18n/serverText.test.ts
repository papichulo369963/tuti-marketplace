/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CONDITIONS } from "../sell/listing.ts";
import { serverText } from "./serverText.ts";

const en = (text: string) => serverText("en", text);

test("dates and times ago in English", () => {
  assert.equal(en("22 dic 2026, 14:05"), "22 Dec 2026, 14:05");
  assert.equal(en("ago 2026"), "Aug 2026");
  assert.equal(en("hace 1 día"), "1 day ago");
  assert.equal(en("hace 3 días"), "3 days ago");
  assert.equal(en("hace 12 min"), "12 min ago");
});

test("every category and condition has an English name", () => {
  const seed = JSON.parse(readFileSync(new URL("../../../../data/seed/tuti_seed.json", import.meta.url), "utf8"));
  const names: string[] = [...seed.categories.map((c: { name: string }) => c.name), ...CONDITIONS];
  for (const name of names) assert.ok(name === "Audio" || en(name) !== name, name);
});

test("Spanish and unknown text stay as they are", () => {
  assert.equal(serverText("es", "hace 3 días"), "hace 3 días");
  assert.equal(en("Carla Suárez"), "Carla Suárez");
});
