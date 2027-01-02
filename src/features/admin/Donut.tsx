"use client";

import { useState } from "react";
import { toBn } from "@/lib/format";
import s from "./OverviewPage.module.css";

export type Slice = { label: string; value: number; color: string };

const R = 70;
const LENGTH = 2 * Math.PI * R;

/** Part-to-whole ring. Hovering a slice or its legend row shows it in the middle. */
export function Donut({
  slices,
  format,
  centerValue,
  centerLabel,
}: {
  slices: Slice[];
  format: (n: number) => string;
  centerValue: string;
  centerLabel: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const total = slices.reduce((n, x) => n + x.value, 0);
  const shown = slices.filter((x) => x.value > 0).length;
  const percent = (v: number) =>
    `${toBn(total ? Math.round((v / total) * 100) : 0)}%`;
  const on = active === null ? null : slices[active];

  return (
    <div className={s.donut}>
      <div className={s.ring}>
        <svg viewBox="0 0 180 180" aria-hidden="true">
          <circle cx="90" cy="90" r={R} className={s.track} />
          {slices.map((x, i) => {
            if (!total || x.value <= 0) return null;
            const before = slices.slice(0, i).reduce((n, y) => n + y.value, 0);
            const length = (x.value / total) * LENGTH;
            const gap = shown > 1 ? 2 : 0;
            return (
              <circle
                key={x.label}
                cx="90"
                cy="90"
                r={R}
                className={s.slice}
                stroke={x.color}
                strokeWidth={active === i ? 28 : 22}
                strokeDasharray={`${Math.max(length - gap, 1)} ${LENGTH}`}
                strokeDashoffset={-(before / total) * LENGTH}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              />
            );
          })}
        </svg>
        <div className={s.center}>
          <strong>{on ? percent(on.value) : centerValue}</strong>
          <span>{on ? on.label : centerLabel}</span>
        </div>
      </div>
      <ul className={s.legend}>
        {slices.map((x, i) => (
          <li
            key={x.label}
            className={active === i ? s.legendOn : undefined}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            <i style={{ background: x.color }} />
            <span>{x.label}</span>
            <strong>{format(x.value)}</strong>
            <em>{percent(x.value)}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}
