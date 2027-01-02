"use client";

import { useState } from "react";
import { formatMoney, formatMonth } from "@/lib/format";
import type { Finance } from "./finance.data";
import s from "./FinancePage.module.css";

/** Income beside expense for each of the last six months, on one axis. */
export function TrendChart({ trend }: { trend: Finance["trend"] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(
    1,
    ...trend.flatMap((t) => [Number(t.income), Number(t.expense)]),
  );
  const shown = trend[active ?? trend.length - 1];
  const height = (v: string) =>
    Number(v) > 0 ? `${Math.max((Number(v) / max) * 100, 2)}%` : "0";

  return (
    <div>
      <div className={s.chartHead}>
        <ul className={s.legend}>
          <li>
            <i className={s.in} /> আয়
          </li>
          <li>
            <i className={s.out} /> খরচ
          </li>
        </ul>
        <p className={s.readout} aria-live="polite">
          <strong>{formatMonth(shown.month)}</strong> · আয়{" "}
          {formatMoney(shown.income)} · খরচ {formatMoney(shown.expense)}
        </p>
      </div>
      <div className={s.chart} onMouseLeave={() => setActive(null)}>
        {trend.map((t, i) => (
          <button
            key={t.month}
            type="button"
            className={active === i ? s.groupOn : s.group}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            aria-label={`${formatMonth(t.month)}: আয় ${formatMoney(t.income)}, খরচ ${formatMoney(t.expense)}`}
          >
            <span className={s.bars}>
              <i className={s.in} style={{ height: height(t.income) }} />
              <i className={s.out} style={{ height: height(t.expense) }} />
            </span>
            <span className={s.month}>
              {formatMonth(t.month).split(" ")[0]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
