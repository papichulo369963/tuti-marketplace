/// <reference types="node" />
import assert from "node:assert/strict";
import { test } from "node:test";
import { clock, minutesLeft, splitDuration } from "./duration.ts";

test("time limits use the unit people would say", () => {
  assert.deepEqual(splitDuration(5 * 1440), { unit: "day", count: 5 });
  assert.deepEqual(splitDuration(72 * 60), { unit: "hour", count: 72 });
  assert.deepEqual(splitDuration(20), { unit: "minute", count: 20 });
  assert.deepEqual(splitDuration(0.2), { unit: "minute", count: 1 });
});

test("a passed deadline has no time left", () => {
  assert.equal(minutesLeft(100, 200_000), 0);
  assert.equal(minutesLeft(260, 200_000), 1);
});

test("countdown", () => assert.equal(clock(247), "04:07"));
