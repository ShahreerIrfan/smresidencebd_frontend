"use client";

import Link from "next/link";
import { formatDate, formatMoney, toBn } from "@/lib/format";
import p from "../dashboard/pages/pages.module.css";
import { Loading, LoadError } from "../dashboard/pages/Ui";
import { useApi } from "./adminApi";
import s from "./admin.module.css";
import type { Overview } from "./types";

const kindLabel: Record<string, string> = {
  SEAT: "সিট",
  ROOM: "রুম",
  FULL_FLAT: "ফুল ফ্ল্যাট",
};

export function OverviewPage() {
  const { data, loading, error, reload } = useApi<Overview>("/admin/overview/");
  if (error) return <LoadError onRetry={reload} />;
  if (loading || !data) return <Loading />;

  const stats: [string, string, string?][] = [
    ["বিল্ডিং", toBn(data.totals.buildings)],
    ["ফ্ল্যাট", toBn(data.totals.flats)],
    ["রুম", toBn(data.totals.rooms)],
    ["সিট", toBn(data.totals.seats)],
  ];

  return (
    <div className={p.stack}>
      <div className={s.stats}>
        {stats.map(([label, value]) => (
          <div key={label} className={s.stat}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
        <div className={`${s.stat} ${s.statWide}`}>
          <span>চলমান ভাড়ায় মাসিক আয়</span>
          <strong>{formatMoney(data.monthly_income)}</strong>
        </div>
      </div>

      <section className={p.panel}>
        <h2 className={p.panelTitle}>ভাড়া ও খালি অবস্থা</h2>
        <table className={p.table}>
          <thead>
            <tr>
              <th>ধরন</th>
              <th className={p.num}>ভাড়া হয়েছে</th>
              <th className={p.num}>এখন খালি</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ["সিট", "seat"],
                ["রুম", "room"],
                ["ফুল ফ্ল্যাট", "flat"],
              ] as const
            ).map(([label, key]) => (
              <tr key={key}>
                <td data-label="ধরন">{label}</td>
                <td data-label="ভাড়া হয়েছে" className={p.num}>
                  {toBn(data.rented[key])}
                </td>
                <td data-label="এখন খালি" className={p.num}>
                  {toBn(data.available[key])}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={p.panel}>
        <h2 className={p.panelTitle}>
          নতুন আবেদন ({toBn(data.pending_applications)})
        </h2>
        {data.recent_applications.length === 0 ? (
          <p className={p.empty}>কোনো অপেক্ষমাণ আবেদন নেই।</p>
        ) : (
          data.recent_applications.map((a) => (
            <div key={a.id} className={p.listItem}>
              <strong className={p.itemTitle}>{a.applicant}</strong>
              <p className={p.itemMeta}>
                {kindLabel[a.kind] ?? a.kind}
                {a.target ? ` — ${a.target}` : ""} · {formatDate(a.created_at)}
              </p>
            </div>
          ))
        )}
        <p className={p.muted} style={{ marginTop: 12 }}>
          আবেদন গ্রহণ বা বাতিল আপাতত Django admin থেকে করতে হবে; পরবর্তী ধাপে
          এখানে আসবে।
        </p>
      </section>

      <Link href="/admin/buildings" className={p.button}>
        বিল্ডিং ও আবাসন পরিচালনা করুন
      </Link>
    </div>
  );
}
