import assert from "node:assert/strict";
import { test } from "node:test";
import {
  compact,
  documentError,
  isBdMobile,
  validateStep,
  type RegisterValues,
} from "../src/features/auth/register-validation.ts";

const base: RegisterValues = {
  full_name: "রহিম",
  mobile: "01712345678",
  email: "a@b.com",
  password: "longenough",
  rental_preference: "SEAT",
  document_type: "NID",
  document_number: "1234567890",
  permanent_address: "x",
  permanent_upazila: "y",
  permanent_district: "z",
  same_as_permanent: true,
  current_address: "",
  current_upazila: "",
  current_district: "",
  occupation_type: "STUDENT",
  institution: "",
  emergency_contact_name: "n",
  emergency_contact_relationship: "r",
  emergency_contact_mobile: "01812345678",
  accept: true,
};

test("mobile accepts both formats and Bangla digits", () => {
  assert.ok(isBdMobile("01712345678"));
  assert.ok(isBdMobile("+8801712345678"));
  assert.ok(isBdMobile("০১৭১২৩৪৫৬৭৮"));
  assert.ok(!isBdMobile("0212345678"));
  assert.equal(compact("০১৭ ১২-৩"), "017123");
});

test("document number rules depend on the type", () => {
  assert.equal(documentError("NID", "1234567890"), null);
  assert.ok(documentError("NID", "12345"));
  assert.equal(documentError("BIRTH_REG", "12345678901234567"), null);
  assert.ok(documentError("BIRTH_REG", "123"));
  assert.equal(documentError("PASSPORT", "a1234567"), null);
  assert.ok(documentError("PASSPORT", "12345678"));
});

test("each step reports only its own problems", () => {
  for (const step of [0, 1, 2]) assert.deepEqual(validateStep(step, base), {});
  assert.ok(validateStep(0, { ...base, password: "short" }).password);
  assert.ok(
    validateStep(1, { ...base, rental_preference: "" }).rental_preference,
  );
  assert.ok(
    validateStep(1, { ...base, same_as_permanent: false }).current_address,
  );
  assert.ok(validateStep(2, { ...base, accept: false }).accept);
});
