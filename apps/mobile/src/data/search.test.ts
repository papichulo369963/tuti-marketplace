/// <reference types="node" />
import assert from "node:assert/strict";
import { test } from "node:test";
import { searchProducts } from "./search.ts";

const items = [
  { title: "Audífonos JBL", category: "Audio", zone: "Sirari", price_bob: 280, status: "Activo", distance_km: 2, views: 10 },
  { title: "Mouse Logitech", category: "Computación", zone: "Equipetrol", price_bob: 150, status: "Vendido", views: 99 },
  { title: "Parlante", category: "Audio", zone: "Equipetrol", price_bob: 120, status: "Reservado", distance_km: 1, views: 50 },
  { title: "Teclado", category: "Computación", zone: "Urbari", price_bob: 190, status: "Activo", distance_km: 3, views: 30 },
];

test("sold items never show; text matches title, category or zone", () => {
  assert.deepEqual(searchProducts(items, { q: "", category: null, sort: "relevantes" }).map((p) => p.title), ["Teclado", "Audífonos JBL", "Parlante"]);
  assert.deepEqual(searchProducts(items, { q: "equipetrol", category: null, sort: "relevantes" }).map((p) => p.title), ["Parlante"]);
  assert.deepEqual(searchProducts(items, { q: "audio", category: null, sort: "precio_asc" }).map((p) => p.title), ["Parlante", "Audífonos JBL"]);
});

test("category filter and sorts", () => {
  assert.deepEqual(searchProducts(items, { q: "", category: "Computación", sort: "relevantes" }).map((p) => p.title), ["Teclado"]);
  assert.deepEqual(searchProducts(items, { q: "", category: null, sort: "precio_desc" }).map((p) => p.price_bob), [280, 190, 120]);
  assert.deepEqual(searchProducts(items, { q: "", category: null, sort: "cercanos" }).map((p) => p.distance_km), [1, 2, 3]);
});
