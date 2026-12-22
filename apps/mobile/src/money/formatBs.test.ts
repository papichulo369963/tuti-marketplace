/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatBsCard, formatBsExact } from "./formatBs.ts";

test("card format matches the server", () => {
  assert.equal(formatBsCard(280), "Bs 280");
  assert.equal(formatBsCard(1250), "Bs 1.250");
  assert.equal(formatBsCard(150.5), "Bs 150,50");
});

test("exact format matches the server", () => {
  assert.equal(formatBsExact(281.4), "Bs 281,40");
  assert.equal(formatBsExact(1250), "Bs 1.250,00");
  assert.equal(formatBsExact(0.7), "Bs 0,70");
});
