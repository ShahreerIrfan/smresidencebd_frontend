export type RegisterValues = {
  full_name: string;
  mobile: string;
  email: string;
  password: string;
  rental_preference: string;
  document_type: string;
  document_number: string;
  permanent_address: string;
  permanent_upazila: string;
  permanent_district: string;
  same_as_permanent: boolean;
  current_address: string;
  current_upazila: string;
  current_district: string;
  occupation_type: string;
  institution: string;
  emergency_contact_name: string;
  emergency_contact_relationship: string;
  emergency_contact_mobile: string;
  accept: boolean;
};

export const STEP_FIELDS: string[][] = [
  ["full_name", "mobile", "email", "password"],
  [
    "rental_preference",
    "document_type",
    "document_number",
    "permanent_address",
    "permanent_upazila",
    "permanent_district",
    "current_address",
    "current_upazila",
    "current_district",
    "occupation_type",
    "institution",
  ],
  [
    "emergency_contact_name",
    "emergency_contact_relationship",
    "emergency_contact_mobile",
    "accept",
  ],
];

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Bangla digits to ASCII, spaces and dashes dropped (for phone / ID numbers). */
export function compact(value: string): string {
  return value
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
    .replace(/[\s-]/g, "");
}

export function isBdMobile(value: string): boolean {
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(compact(value));
}

const DOCUMENTS: Record<string, { test: RegExp; message: string }> = {
  NID: {
    test: /^(\d{10}|\d{13}|\d{17})$/,
    message: "NID নম্বর ১০, ১৩ বা ১৭ সংখ্যার হতে হবে।",
  },
  PASSPORT: {
    test: /^[A-Z]{1,2}\d{7}$/,
    message: "পাসপোর্ট নম্বর এমন হবে: A1234567 (১-২টি অক্ষর, তারপর ৭ সংখ্যা)।",
  },
  BIRTH_REG: {
    test: /^\d{17}$/,
    message: "জন্মনিবন্ধন নম্বর ১৭ সংখ্যার হতে হবে।",
  },
};

export function documentError(type: string, number: string): string | null {
  const rule = DOCUMENTS[type];
  if (!rule) return "পরিচয়পত্রের ধরন বাছাই করুন।";
  return rule.test.test(compact(number).toUpperCase()) ? null : rule.message;
}

const REQUIRED = "এই ঘরটি পূরণ করুন।";
const MOBILE = "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX বা +8801XXXXXXXXX)।";

/** Errors for one step (0-based). Empty object means the step is fine. */
export function validateStep(
  step: number,
  v: RegisterValues,
): Record<string, string> {
  const e: Record<string, string> = {};
  const need = (key: keyof RegisterValues) => {
    const value = v[key];
    if (typeof value === "string" && !value.trim()) e[key] = REQUIRED;
  };

  if (step === 0) {
    need("full_name");
    if (!v.mobile.trim()) e.mobile = REQUIRED;
    else if (!isBdMobile(v.mobile)) e.mobile = MOBILE;
    if (!v.email.trim()) e.email = REQUIRED;
    else if (!/^\S+@\S+\.\S+$/.test(v.email.trim()))
      e.email = "সঠিক ইমেইল দিন।";
    if (v.password.length < 8) e.password = "কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন।";
  }

  if (step === 1) {
    need("rental_preference");
    need("occupation_type");
    const docProblem = documentError(v.document_type, v.document_number);
    if (!v.document_number.trim()) e.document_number = REQUIRED;
    else if (docProblem) e.document_number = docProblem;
    need("permanent_address");
    need("permanent_upazila");
    need("permanent_district");
    if (!v.same_as_permanent) {
      need("current_address");
      need("current_upazila");
      need("current_district");
    }
  }

  if (step === 2) {
    need("emergency_contact_name");
    need("emergency_contact_relationship");
    if (!v.emergency_contact_mobile.trim())
      e.emergency_contact_mobile = REQUIRED;
    else if (!isBdMobile(v.emergency_contact_mobile))
      e.emergency_contact_mobile = MOBILE;
    if (!v.accept) e.accept = "চালিয়ে যেতে সম্মতি দিতে হবে।";
  }
  return e;
}

/** First step that owns any of the given field names. */
export function stepOfFirstError(errors: Record<string, string>): number {
  const keys = Object.keys(errors);
  const idx = STEP_FIELDS.findIndex((fields) =>
    keys.some((k) => fields.includes(k)),
  );
  return idx === -1 ? 0 : idx;
}
