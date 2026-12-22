/// <reference types="node" />
import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanDeliveryCode, formatDeliveryCode } from "./deliveryCode.ts";

test("typed codes keep only digits", () => {
  assert.equal(cleanDeliveryCode("4 8-2 1 9"), "4821");
  assert.equal(formatDeliveryCode("4821"), "4 8 2 1");
});
