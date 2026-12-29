import assert from "node:assert/strict";
import test from "node:test";
import { safeNext } from "../src/features/auth/safe-next.ts";

test("keeps same-site paths", () => {
  assert.equal(safeNext("/dashboard/payments"), "/dashboard/payments");
});

test("rejects off-site and loop targets", () => {
  for (const bad of [
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "evil",
    "",
    undefined,
    "/login",
    "/login?next=/x",
  ]) {
    assert.equal(safeNext(bad), "/dashboard");
  }
});
