import { formatMoney } from "@/lib/format";
import s from "./BillBreakdown.module.css";

/** The lines that make up one month's bill. */
export function BillBreakdown({
  total,
  extraTotal,
  extras,
  advanceCovered,
}: {
  total: string;
  extraTotal: string;
  extras: { name: string; amount: string | number }[];
  advanceCovered: boolean;
}) {
  // Derived from the total so that bills without a stored base rent still add up.
  const baseRent = Number(total) - Number(extraTotal);
  return (
    <dl className={s.bill}>
      <div>
        <dt>{advanceCovered ? "মূল ভাড়া (অ্যাডভান্স সমন্বিত)" : "মূল ভাড়া"}</dt>
        <dd>{formatMoney(baseRent)}</dd>
      </div>
      {extras.map((b, i) => (
        <div key={i}>
          <dt>{b.name}</dt>
          <dd>{formatMoney(b.amount)}</dd>
        </div>
      ))}
      <div className={s.total}>
        <dt>মোট বিল</dt>
        <dd>{formatMoney(total)}</dd>
      </div>
    </dl>
  );
}
