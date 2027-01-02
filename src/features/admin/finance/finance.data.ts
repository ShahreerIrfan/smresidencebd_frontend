export type Kind = "INCOME" | "EXPENSE";

/** Mirrors LedgerEntry.CATEGORIES on the server. RENT comes from payments. */
export const categories: Record<Kind, Record<string, string>> = {
  INCOME: {
    MEAL: "মিল",
    SERVICE_FEE: "সার্ভিস ফি",
    OTHER: "অন্যান্য আয়",
  },
  EXPENSE: {
    ELECTRICITY: "বিদ্যুৎ বিল",
    WATER: "পানি বিল",
    GAS: "গ্যাস",
    INTERNET: "ইন্টারনেট",
    SALARY: "কর্মচারীর বেতন",
    MAINTENANCE: "মেরামত ও রক্ষণাবেক্ষণ",
    CLEANING: "পরিচ্ছন্নতা",
    BUILDING_RENT: "বাড়ি ভাড়া",
    FOOD: "বাজার",
    OTHER: "অন্যান্য খরচ",
  },
};

export function categoryLabel(kind: Kind, key: string): string {
  if (key === "RENT") return "সিট/ফ্ল্যাট ভাড়া";
  return categories[kind][key] ?? key;
}

export type Total = { key: string; amount: string };

export type LedgerRow = {
  /** "p12" is a rent payment, "e7" a manual entry. */
  id: string;
  date: string;
  kind: Kind;
  category: string;
  amount: string;
  method: string;
  party: string;
  note: string;
};

export type Finance = {
  month: string;
  income: string;
  rent_income: string;
  other_income: string;
  expense: string;
  net: string;
  outstanding: string;
  deposits: string;
  income_by_category: Total[];
  expense_by_category: Total[];
  income_by_method: Total[];
  trend: { month: string; income: string; expense: string }[];
  ledger: LedgerRow[];
};

export type Entry = {
  id: number;
  kind: Kind;
  category: string;
  amount: string;
  date: string;
  method: string;
  building: number | null;
  note: string;
};
