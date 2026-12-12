/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { canConfirmReceipt, orderStatus } from "./orderStatus.ts";

test("money held shows as held, not released", () => {
  assert.equal(orderStatus("Pagado (retenido)").tone, "held");
  assert.equal(orderStatus("Pagado (retenido)").stepsDone, 2);
});

test("released completes all steps", () => {
  assert.equal(orderStatus("Liberado").stepsDone, 4);
});

test("buyer can only confirm once paid and before release", () => {
  assert.equal(canConfirmReceipt("Esperando pago"), false);
  assert.equal(canConfirmReceipt("Pagado (retenido)"), true);
  assert.equal(canConfirmReceipt("Liberado"), false);
  assert.equal(canConfirmReceipt("En reclamo"), false);
});
