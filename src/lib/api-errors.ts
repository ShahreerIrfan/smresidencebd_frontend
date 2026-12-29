import { ApiError } from "./auth/api-client";

/** DRF validation errors: { field: ["msg", ...], non_field_errors: [...] } -> first message per field. */
export function fieldErrors(error: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!(error instanceof ApiError) || error.status !== 400) return out;
  const data = error.data;
  if (!data || typeof data !== "object") return out;
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string") out[key] = first;
  }
  return out;
}

/** A readable message for anything that is not a per-field problem. */
export function generalError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 400) {
      const f = fieldErrors(error);
      return (
        f.non_field_errors ??
        f.detail ??
        "দেওয়া তথ্যে সমস্যা আছে। ঘরগুলো আবার দেখুন।"
      );
    }
    if (error.status === 429)
      return "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।";
    if (error.status === 401) return "আপনার সেশন শেষ হয়ে গেছে। আবার লগইন করুন।";
    return "কাজটি করা যায়নি। একটু পরে আবার চেষ্টা করুন।";
  }
  return "সার্ভারের সাথে সংযোগ করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।";
}
