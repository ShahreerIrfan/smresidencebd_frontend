import { paymentMethods } from "../ops/labels";
import { categoryLabel, type LedgerRow } from "./finance.data";

function cell(value: string): string {
  // A leading = + - @ would be run as a formula by spreadsheet programs.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportCsv(month: string, rows: LedgerRow[]) {
  const header = ["তারিখ", "ধরন", "খাত", "বিবরণ", "নোট", "মাধ্যম", "আয়", "খরচ"];
  const lines = rows.map((r) => [
    r.date,
    r.kind === "INCOME" ? "আয়" : "খরচ",
    categoryLabel(r.kind, r.category),
    r.party,
    r.note,
    paymentMethods[r.method] ?? r.method,
    r.kind === "INCOME" ? r.amount : "",
    r.kind === "EXPENSE" ? r.amount : "",
  ]);
  const text = [header, ...lines]
    .map((l) => l.map(cell).join(","))
    .join("\r\n");
  // The BOM makes Excel read Bangla correctly.
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `accounts-${month}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
