import assert from "node:assert/strict";
import test from "node:test";
import {
  formatDate,
  formatMoney,
  formatMonth,
  toBn,
} from "../src/lib/format.ts";

test("bangla digits", () => {
  assert.equal(toBn(3), "৩");
  assert.equal(toBn("208"), "২০৮");
});

test("dates are pinned to Dhaka, not the viewer's timezone", () => {
  assert.equal(formatDate("2027-02-05"), "০৫ ফেব্রুয়ারি ২০২৭");
  assert.equal(formatMonth("2027-01-01"), "জানুয়ারি ২০২৭");
  assert.equal(formatDate("2027-01-28T20:00:00Z"), "২৯ জানুয়ারি ২০২৭");
  assert.equal(formatDate("garbage"), "");
});

test("money", () => {
  assert.equal(formatMoney("0.00"), "৳ ০");
  assert.equal(formatMoney("8000.00"), "৳ ৮,০০০");
  assert.equal(formatMoney(null), "৳ ০");
});
