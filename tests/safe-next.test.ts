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

test("each role is kept inside its own area", () => {
  assert.equal(safeNext("/admin/buildings", "ADMIN"), "/admin/buildings");
  assert.equal(
    safeNext("/dashboard/payments", "CUSTOMER"),
    "/dashboard/payments",
  );
  assert.equal(safeNext("/dashboard/payments", "ADMIN"), "/admin");
  assert.equal(safeNext("/admin", "CUSTOMER"), "/dashboard");
  assert.equal(safeNext("/properties", "ADMIN"), "/properties");
  assert.equal(safeNext(undefined, "ADMIN"), "/admin");
  assert.equal(safeNext("//evil.com", "ADMIN"), "/admin");
});
