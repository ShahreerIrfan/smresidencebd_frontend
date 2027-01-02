"use client";

import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Building2,
  CircleAlert,
  CircleCheck,
  DoorOpen,
  Home,
  Wallet,
} from "lucide-react";
import { formatDate, formatMoney, formatMonth, toBn } from "@/lib/format";
import { Loading, LoadError } from "../dashboard/pages/Ui";
import { useApi } from "./adminApi";
import { Donut } from "./Donut";
import {
  countSeats,
  OccupancyMap,
  seatStates,
  stateInfo,
} from "./OccupancyMap";
import s from "./OverviewPage.module.css";
import type { OccupancyBuilding, Overview } from "./types";

const kindLabel = {
  SEAT: "সিট",
  ROOM: "রুম",
  FULL_FLAT: "ফুল ফ্ল্যাট",
} as const;

const count = (n: number) => `${toBn(n)}টি`;

export function OverviewPage() {
  const { data, loading, error, reload } = useApi<Overview>("/admin/overview/");
  const map = useApi<OccupancyBuilding[]>("/admin/occupancy/");
  if (error) return <LoadError onRetry={reload} />;
  if (loading || !data) return <Loading />;

  const f = data.finance;
  const expected = Number(f.expected);
  const collected = Number(f.collected);
  const due = Number(f.due);
  const pending = Number(f.pending);
  const rate = expected ? Math.round((collected / expected) * 100) : 0;
  const month = formatMonth(f.month);
  // Counted from the map so the chart and the blocks below always agree.
  const seats = countSeats(map.data ?? []);

  const totals = [
    { label: "বিল্ডিং", value: data.totals.buildings, Icon: Building2 },
    { label: "ফ্ল্যাট", value: data.totals.flats, Icon: Home },
    { label: "রুম", value: data.totals.rooms, Icon: DoorOpen },
    { label: "সিট", value: data.totals.seats, Icon: BedDouble },
  ];
  const kinds = (Object.keys(kindLabel) as (keyof typeof kindLabel)[]).filter(
    (k) => Number(f.by_kind[k].expected) > 0,
  );

  return (
    <div className={s.page}>
      <div className={s.heroes}>
        <article className={`${s.hero} ${s.heroMain}`}>
          <header>
            <span>{month} মাসে আসার কথা</span>
            <Wallet size={22} aria-hidden="true" />
          </header>
          <strong>{formatMoney(f.expected)}</strong>
          <p>{count(f.bills)} বিল · সিট, রুম ও ফ্ল্যাট মিলিয়ে</p>
        </article>
        <article className={`${s.hero} ${s.heroGood}`}>
          <header>
            <span>আদায় হয়েছে</span>
            <CircleCheck size={22} aria-hidden="true" />
          </header>
          <strong>{formatMoney(f.collected)}</strong>
          <div
            className={s.meter}
            role="meter"
            aria-label="আদায়ের হার"
            aria-valuenow={rate}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <i style={{ width: `${rate}%` }} />
          </div>
          <p>
            {toBn(rate)}% · {count(f.paid_bills)} বিল পুরো পরিশোধ
          </p>
        </article>
        <article className={`${s.hero} ${s.heroBad}`}>
          <header>
            <span>এই মাসে বাকি</span>
            <CircleAlert size={22} aria-hidden="true" />
          </header>
          <strong>{formatMoney(f.due)}</strong>
          <p>
            আগের মাস সহ মোট {formatMoney(f.total_due)} · {toBn(f.owing_count)}{" "}
            জন
          </p>
        </article>
      </div>

      <div className={s.totals}>
        {totals.map(({ label, value, Icon }) => (
          <div key={label}>
            <span className={s.totalIcon}>
              <Icon size={20} aria-hidden="true" />
            </span>
            <strong>{toBn(value)}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className={s.columns}>
        <section className={s.panel}>
          <h2>{month} — টাকা আদায়ের অবস্থা</h2>
          <Donut
            format={formatMoney}
            centerValue={`${toBn(rate)}%`}
            centerLabel="আদায়"
            slices={[
              { label: "আদায় হয়েছে", value: collected, color: "#1f7a44" },
              { label: "যাচাই বাকি", value: pending, color: "#eda100" },
              {
                label: "পরিশোধ হয়নি",
                value: Math.max(due - pending, 0),
                color: "#d03b3b",
              },
            ]}
          />
          {kinds.length > 0 && (
            <ul className={s.kinds}>
              {kinds.map((k) => {
                const row = f.by_kind[k];
                return (
                  <li key={k}>
                    <span>{kindLabel[k]}</span>
                    <strong>
                      {formatMoney(row.collected)} / {formatMoney(row.expected)}
                    </strong>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={s.panel}>
          <h2>সিটের অবস্থা</h2>
          <Donut
            format={count}
            centerValue={toBn(data.totals.seats)}
            centerLabel="মোট সিট"
            slices={seatStates.map((state) => ({
              label: stateInfo[state].label,
              value: seats[state],
              color: stateInfo[state].color,
            }))}
          />
          <ul className={s.kinds}>
            <li>
              <span>রুম (ভাড়া / খালি)</span>
              <strong>
                {toBn(data.rented.room)} / {toBn(data.available.room)}
              </strong>
            </li>
            <li>
              <span>ফুল ফ্ল্যাট (ভাড়া / খালি)</span>
              <strong>
                {toBn(data.rented.flat)} / {toBn(data.available.flat)}
              </strong>
            </li>
          </ul>
        </section>
      </div>

      <div className={s.columns}>
        <section className={s.panel}>
          <div className={s.panelHead}>
            <h2>সবচেয়ে বেশি বাকি</h2>
            <Link href="/admin/payments">
              পেমেন্ট <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          {f.top_dues.length === 0 ? (
            <p className={s.empty}>কারো কোনো বাকি নেই।</p>
          ) : (
            <ul className={s.rows}>
              {f.top_dues.map((r) => (
                <li key={r.id}>
                  <span className={s.avatar} aria-hidden="true">
                    {r.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p>{r.name}</p>
                    <span title={r.location.join(" → ")}>
                      {r.location.join(" → ")}
                    </span>
                  </div>
                  <strong>{formatMoney(r.due)}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={s.panel}>
          <div className={s.panelHead}>
            <h2>নতুন আবেদন ({toBn(data.pending_applications)})</h2>
            <Link href="/admin/applications">
              সব দেখুন <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          {data.recent_applications.length === 0 ? (
            <p className={s.empty}>কোনো অপেক্ষমাণ আবেদন নেই।</p>
          ) : (
            <ul className={s.rows}>
              {data.recent_applications.map((a) => (
                <li key={a.id}>
                  <span className={s.avatar} aria-hidden="true">
                    {a.applicant.trim().charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p>{a.applicant}</p>
                    <span>
                      {kindLabel[a.kind as keyof typeof kindLabel] ?? a.kind}
                      {a.target ? ` — ${a.target}` : ""} ·{" "}
                      {formatDate(a.created_at)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className={s.panel}>
        <h2>সিট ও ফ্ল্যাট ম্যাপ</h2>
        {map.error ? (
          <LoadError onRetry={map.reload} />
        ) : !map.data ? (
          <Loading />
        ) : (
          <OccupancyMap buildings={map.data} />
        )}
      </section>

      <Link href="/admin/buildings" className={s.cta}>
        <Building2 size={18} aria-hidden="true" /> বিল্ডিং ও আবাসন পরিচালনা করুন
      </Link>
    </div>
  );
}
