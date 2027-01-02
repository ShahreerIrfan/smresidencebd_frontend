import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { formatMonth, formatMoney, toBn } from "@/lib/format";
import type { DashboardRent } from "../types";
import s from "./home.module.css";
import { rentStatusLabel, rentStatusTone } from "./rent-status";

const R = 52;
const C = 2 * Math.PI * R;

export function RentSummaryCard({ rent }: { rent: DashboardRent | null }) {
  const status = rent?.status ?? "NO_CHARGE";
  const tone = rentStatusTone[status];
  const pct = rent?.percent_paid ?? 0;

  return (
    <section className={s.card} aria-labelledby="rent-summary-title">
      <h2 id="rent-summary-title" className={s.cardTitle}>
        ভাড়া পরিশোধের সারাংশ
      </h2>

      <div className={s.summaryBody}>
        <div
          className={s.donut}
          role="img"
          aria-label={`${toBn(pct)}% পরিশোধিত`}
        >
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className={s.donutTrack} cx="60" cy="60" r={R} />
            <circle
              className={`${s.donutValue} ${s[`stroke_${tone}`]}`}
              cx="60"
              cy="60"
              r={R}
              strokeDasharray={`${(C * pct) / 100} ${C}`}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <span className={`${s.donutCenter} ${s[`tone_${tone}`]}`}>
            {status === "PAID" ? (
              <Check size={44} strokeWidth={3} aria-hidden="true" />
            ) : (
              `${toBn(pct)}%`
            )}
          </span>
        </div>

        <div className={s.summaryText}>
          {rent?.period && (
            <p className={s.summaryMonth}>{formatMonth(rent.period)}</p>
          )}
          <p className={`${s.summaryStatus} ${s[`tone_${tone}`]}`}>
            {rentStatusLabel[status]}
          </p>
          {rent?.amount && (
            <p className={s.summaryMeta}>
              {formatMoney(rent.paid)} / {formatMoney(rent.amount)}
            </p>
          )}
          {rent && (rent.extra_bills_detail ?? []).length > 0 && (
            <p className={s.summaryMeta}>
              {rent.advance_covered
                ? "মূল ভাড়া: অ্যাডভান্স সমন্বিত"
                : `মূল ভাড়া: ${formatMoney(rent.base_rent)}`}
              {" · "}
              {(rent.extra_bills_detail ?? [])
                .map((b) => `${b.name}: ${formatMoney(b.amount)}`)
                .join(" · ")}
            </p>
          )}
          {rent && (
            <>
              <p className={s.summaryMeta}>
                মোট বকেয়া: <strong>{formatMoney(rent.outstanding)}</strong>
              </p>
              <p className={s.summaryMeta}>
                প্রতি মাসের {toBn(rent.due_day ?? 10)} তারিখের মধ্যে পরিশোধযোগ্য
              </p>
              {(rent.advance_months ?? 0) > 0 && (
                <p className={s.summaryMeta}>
                  অ্যাডভান্স: {toBn(rent.advance_months ?? 0)} মাস (বাকি{" "}
                  {toBn(rent.advance_remaining ?? 0)} মাস)
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <Link href="/dashboard/payments" className={s.primaryLink}>
        পেমেন্ট হিস্ট্রি দেখুন <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </section>
  );
}
