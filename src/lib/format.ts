const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Western digits -> Bangla digits. */
export function toBn(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

const BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

// Calendar parts in Dhaka time, independent of the viewer's timezone.
const partsFmt = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

function dhakaParts(value: string) {
  // A bare date means a calendar day in Dhaka; pin it to noon there.
  const d = new Date(value.length === 10 ? `${value}T12:00:00+06:00` : value);
  if (Number.isNaN(d.getTime())) return null;
  const get = (type: string) =>
    Number(partsFmt.formatToParts(d).find((p) => p.type === type)?.value);
  return { day: get("day"), month: get("month"), year: get("year") };
}

const moneyFmt = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });

/** "2027-02-05" or an ISO timestamp -> "০৫ ফেব্রুয়ারি ২০২৭". */
export function formatDate(value: string): string {
  const p = dhakaParts(value);
  if (!p) return "";
  return toBn(
    `${String(p.day).padStart(2, "0")} ${BN_MONTHS[p.month - 1]} ${p.year}`,
  );
}

/** "2027-01-01" -> "জানুয়ারি ২০২৭". */
export function formatMonth(value: string): string {
  const p = dhakaParts(value);
  return p ? toBn(`${BN_MONTHS[p.month - 1]} ${p.year}`) : "";
}

/** "8000.00" -> "৳ ৮,০০০". */
export function formatMoney(value: string | number | null | undefined): string {
  const n = Number(value ?? 0);
  return `৳ ${moneyFmt.format(Number.isFinite(n) ? n : 0)}`;
}
