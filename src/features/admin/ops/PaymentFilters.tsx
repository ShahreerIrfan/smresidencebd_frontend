import { Search } from "lucide-react";
import { formatMonth, toBn } from "@/lib/format";
import { paymentMethods, paymentStatus } from "./labels";
import s from "./PaymentFilters.module.css";
import type { PaymentSummary } from "./types";

export const noFilters = {
  q: "",
  status: "",
  method: "",
  month: "",
  source: "",
  from: "",
  to: "",
};
export type Filters = typeof noFilters;

/** Query string for the filters that are set. */
export function filterQuery(filters: Filters): string {
  return new URLSearchParams(
    Object.entries(filters).filter(([, v]) => v !== ""),
  ).toString();
}

/** "YYYY-MM" for next month (advance bills) and the two years before it. */
function recentMonths(): string[] {
  const now = new Date();
  return Array.from({ length: 25 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + 1 - i, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
}

export function PaymentFilters({
  value,
  onChange,
  summary,
}: {
  value: Filters;
  onChange: (next: Filters) => void;
  summary: PaymentSummary | null;
}) {
  const set = (key: keyof Filters) => (e: { target: { value: string } }) =>
    onChange({ ...value, [key]: e.target.value });

  return (
    <div className={s.bar} role="search">
      <div className={s.search}>
        <Search size={17} aria-hidden="true" />
        <input
          type="search"
          value={value.q}
          onChange={set("q")}
          placeholder="নাম, ফোন, ইমেইল বা ট্রানজেকশন আইডি…"
          aria-label="পেমেন্ট খুঁজুন"
        />
      </div>
      <select
        value={value.status}
        onChange={set("status")}
        aria-label="স্ট্যাটাস"
      >
        <option value="">সব স্ট্যাটাস</option>
        {Object.entries(paymentStatus).map(([v, [label]]) => (
          <option key={v} value={v}>
            {label}
            {summary
              ? ` (${toBn(summary[v as keyof PaymentSummary].count)})`
              : ""}
          </option>
        ))}
      </select>
      <select value={value.method} onChange={set("method")} aria-label="মাধ্যম">
        <option value="">সব মাধ্যম</option>
        {Object.entries(paymentMethods).map(([v, label]) => (
          <option key={v} value={v}>
            {label}
          </option>
        ))}
      </select>
      <select
        value={value.month}
        onChange={set("month")}
        aria-label="বিলের মাস"
      >
        <option value="">সব মাসের বিল</option>
        {recentMonths().map((m) => (
          <option key={m} value={m}>
            {formatMonth(`${m}-01`)}
          </option>
        ))}
      </select>
      <select
        value={value.source}
        onChange={set("source")}
        aria-label="কে জমা দিয়েছে"
      >
        <option value="">সব উৎস</option>
        <option value="customer">কাস্টমার জমা</option>
        <option value="office">অফিসে জমা</option>
      </select>
      <label className={s.date}>
        <span>তারিখ থেকে</span>
        <input type="date" value={value.from} onChange={set("from")} />
      </label>
      <label className={s.date}>
        <span>পর্যন্ত</span>
        <input type="date" value={value.to} onChange={set("to")} />
      </label>
    </div>
  );
}
