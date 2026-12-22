/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanPhone, formatPhone, isValidPin, isValidPhone } from "./phone.ts";

test("phone needs 8 digits", () => {
  assert.equal(isValidPhone("7000 0001"), true);
  assert.equal(isValidPhone("700001"), false);
  assert.equal(isValidPhone("40000001"), false);
  assert.equal(cleanPhone("+591 70000001"), "70000001");
});

test("phone shows with country code", () => {
  assert.equal(formatPhone("70000001"), "+591 7000 0001");
});

test("PIN is 6 digits", () => {
  assert.equal(isValidPin("482910"), true);
  assert.equal(isValidPin("48291"), false);
  assert.equal(isValidPin("48291a"), false);
});
