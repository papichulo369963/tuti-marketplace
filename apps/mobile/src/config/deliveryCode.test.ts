/// <reference types="node" />
import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanDeliveryCode, formatDeliveryCode, newDeliveryCode } from "./deliveryCode.ts";
import { rules } from "./rules.ts";

test("new codes have the configured number of digits, zeros kept", () => {
  assert.equal(newDeliveryCode(() => 0).length, rules.deliveryCodeDigits);
  assert.equal(newDeliveryCode(() => 0), "0".repeat(rules.deliveryCodeDigits));
  assert.match(newDeliveryCode(() => 0.999999), new RegExp(`^\\d{${rules.deliveryCodeDigits}}$`));
});

test("typed codes keep only digits", () => {
  assert.equal(cleanDeliveryCode("4 8-2 1 9"), "4821");
  assert.equal(formatDeliveryCode("4821"), "4 8 2 1");
});
