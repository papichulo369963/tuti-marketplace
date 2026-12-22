/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "./safeNext.ts";

test("only screens of Tuti are accepted after signing in", () => {
  assert.equal(safeNext("/pedido/TT-1?x=1"), "/pedido/TT-1?x=1");
  for (const bad of [undefined, "", "//example.com/x", "/\\example.com", "https://example.com", "javascript:alert(1)", "/\t/example.com"]) {
    assert.equal(safeNext(bad), "/");
  }
});
