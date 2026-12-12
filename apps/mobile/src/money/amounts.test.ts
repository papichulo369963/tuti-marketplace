/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateOrderAmounts } from "./amounts.ts";

test("matches the server example: Bs 280 in hand", () => {
  const a = calculateOrderAmounts(280);
  assert.equal(a.buyer_fee_bob, 1.4);
  assert.equal(a.buyer_pays_bob, 281.4);
  assert.equal(a.seller_gets_bob, 278.6);
});

test("rounds half up to the cent", () => {
  // 0.5% of 1 = 0.005 -> 0.01
  assert.equal(calculateOrderAmounts(1).buyer_fee_bob, 0.01);
  // 0.5% of 99 = 0.495 -> 0.50
  assert.equal(calculateOrderAmounts(99).buyer_fee_bob, 0.5);
});

test("shipping has no fee", () => {
  const a = calculateOrderAmounts(200, 15);
  assert.equal(a.buyer_fee_bob, 1);
  assert.equal(a.buyer_pays_bob, 216);
  assert.equal(a.seller_gets_bob, 214);
});
