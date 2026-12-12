/// <reference types="node" />
import assert from "node:assert/strict";
import { test } from "node:test";
import { hasContactInfo, listingProblems, parsePrice, type ListingDraft } from "./listing.ts";

const good: ListingDraft = {
  photos: ["a", "b", "c"],
  title: "Teclado Logitech K380",
  category: "Computación",
  condition: "Usado · buen estado",
  price: "190",
  zone: "Equipetrol",
  defect: "Leve desgaste en la tecla espacio",
  description: "Funciona perfecto, con pilas nuevas.",
};

test("a complete listing has no problems", () => {
  assert.deepEqual(listingProblems(good), []);
});

test("used items need a defect note; new ones do not", () => {
  assert.deepEqual(listingProblems({ ...good, defect: "" }), ["defect"]);
  assert.deepEqual(listingProblems({ ...good, defect: "", condition: "Nuevo" }), []);
});

test("price must be inside the allowed range", () => {
  assert.ok(listingProblems({ ...good, price: "10" }).includes("price"));
  assert.ok(listingProblems({ ...good, price: "501" }).includes("price"));
  assert.equal(parsePrice("189,50"), 189.5);
});

test("too few photos and contact details are flagged", () => {
  assert.ok(listingProblems({ ...good, photos: ["a"] }).includes("photos"));
  assert.ok(hasContactInfo("llamame al 7000 0001"));
  assert.ok(hasContactInfo("mira tuti.bo"));
  assert.ok(!hasContactInfo('Monitor 19" usado'));
});
