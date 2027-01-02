export const chargeStatus: Record<string, string> = {
  PAID: "পরিশোধিত",
  UNPAID: "বাকি আছে",
  PARTIAL: "আংশিক পরিশোধিত",
  OVERDUE: "বিলম্বিত",
};

export const chargeTone: Record<string, string> = {
  PAID: "good",
  UNPAID: "warn",
  PARTIAL: "warn",
  OVERDUE: "bad",
};

export const paymentStatus: Record<string, string> = {
  CONFIRMED: "নিশ্চিত",
  PENDING: "অপেক্ষমাণ",
  REJECTED: "প্রত্যাখ্যাত",
};

export const paymentTone: Record<string, string> = {
  CONFIRMED: "good",
  PENDING: "warn",
  REJECTED: "bad",
};

export const paymentMethod: Record<string, string> = {
  CASH: "ক্যাশ",
  BKASH: "বিকাশ",
  NAGAD: "নগদ (Nagad)",
  BANK: "ব্যাংক ট্রান্সফার",
  OTHER: "অন্যান্য",
};

export const requestKind: Record<string, string> = {
  REQUEST: "সেবা অনুরোধ",
  COMPLAINT: "অভিযোগ / সমস্যা",
};

export const requestCategory: Record<string, string> = {
  MAINTENANCE: "রক্ষণাবেক্ষণ",
  CLEANING: "পরিষ্কার-পরিচ্ছন্নতা",
  WATER_FILTER: "ওয়াটার ফিল্টার",
  OTHER: "অন্যান্য",
};

export const requestStatus: Record<string, string> = {
  OPEN: "খোলা",
  IN_PROGRESS: "চলছে",
  RESOLVED: "সমাধান হয়েছে",
  CLOSED: "বন্ধ",
};

export const requestTone: Record<string, string> = {
  OPEN: "warn",
  IN_PROGRESS: "warn",
  RESOLVED: "good",
  CLOSED: "neutral",
};

export const applicationStatus: Record<string, string> = {
  SUBMITTED: "জমা হয়েছে",
  APPROVED: "অনুমোদিত",
  REJECTED: "প্রত্যাখ্যাত",
};

export const applicationTone: Record<string, string> = {
  SUBMITTED: "warn",
  APPROVED: "good",
  REJECTED: "bad",
};

export const roomTypes: Record<string, string> = {
  SEAT: "সিট",
  ROOM: "রুম",
  FULL_FLAT: "ফুল ফ্ল্যাট",
};

export const documentTypes: Record<string, string> = {
  NID: "জাতীয় পরিচয়পত্র (NID)",
  PASSPORT: "পাসপোর্ট",
  BIRTH_REG: "জন্মনিবন্ধন",
};

export const occupationTypes: Record<string, string> = {
  STUDENT: "শিক্ষার্থী",
  JOB: "চাকরিজীবী",
  BUSINESS: "ব্যবসায়ী",
  OTHER: "অন্যান্য",
};

/** "house, upazila, district" with empty parts dropped. */
export function joinAddress(...parts: string[]) {
  const text = parts
    .map((x) => x.trim())
    .filter(Boolean)
    .join(", ");
  return text || "—";
}

/** Tenancy `kind` values from the API. */
export const kindNames: Record<string, string> = {
  seat: "সিট",
  room: "রুম",
  flat: "ফুল ফ্ল্যাট",
};
