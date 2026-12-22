/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { isMoneyHeld, orderStatus } from "./orderStatus.ts";

test("money held shows as held, not released", () => {
  assert.equal(orderStatus("Pagado (retenido)").tone, "held");
  assert.equal(orderStatus("Pagado (retenido)").stepsDone, 2);
});

test("released completes all steps", () => {
  assert.equal(orderStatus("Liberado").stepsDone, 4);
});

test("money stays held during a whole claim and not after it", () => {
  for (const state of ["Pagado (retenido)", "En reclamo", "Decidido", "En apelación"] as const) assert.ok(isMoneyHeld(state), state);
  for (const state of ["Esperando pago", "Liberado", "Devuelto", "Reembolso parcial", "Cancelado"] as const) assert.ok(!isMoneyHeld(state), state);
});
