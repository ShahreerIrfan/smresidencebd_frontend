export const tone = {
  good: "good",
  warn: "warn",
  bad: "bad",
  neutral: "neutral",
} as const;

export const applicationStatus: Record<string, [string, string]> = {
  SUBMITTED: ["অপেক্ষমাণ", "warn"],
  APPROVED: ["গৃহীত", "good"],
  REJECTED: ["বাতিল", "bad"],
};

export const tenancyStatus: Record<string, [string, string]> = {
  ACTIVE: ["চলমান", "good"],
  ENDED: ["শেষ", "neutral"],
  PENDING: ["অপেক্ষমাণ", "warn"],
};

export const chargeStatus: Record<string, [string, string]> = {
  PAID: ["পরিশোধিত", "good"],
  PARTIAL: ["আংশিক", "warn"],
  UNPAID: ["বাকি", "warn"],
  OVERDUE: ["বিলম্বিত", "bad"],
};

export const paymentStatus: Record<string, [string, string]> = {
  CONFIRMED: ["নিশ্চিত", "good"],
  PENDING: ["যাচাই বাকি", "warn"],
  REJECTED: ["বাতিল", "bad"],
};

export const paymentMethods: Record<string, string> = {
  CASH: "নগদ",
  BKASH: "বিকাশ",
  NAGAD: "নগদ (Nagad)",
  BANK: "ব্যাংক",
  OTHER: "অন্যান্য",
};

export const requestStatus: Record<string, string> = {
  OPEN: "নতুন",
  IN_PROGRESS: "চলছে",
  RESOLVED: "সমাধান হয়েছে",
  CLOSED: "বন্ধ",
};

export const rentKind: Record<string, string> = {
  SEAT: "সিট",
  ROOM: "রুম",
  FULL_FLAT: "ফুল ফ্ল্যাট",
  seat: "সিট",
  room: "রুম",
  flat: "ফুল ফ্ল্যাট",
};
