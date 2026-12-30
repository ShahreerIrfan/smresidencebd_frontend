"use client";

import Link from "next/link";
import { Building2, Search, Utensils } from "lucide-react";
import { useMemo, useState } from "react";
import { toBn } from "@/lib/format";
import p from "../../dashboard/pages/pages.module.css";
import { Loading, LoadError, Pill } from "../../dashboard/pages/Ui";
import { useApi } from "../adminApi";
import s from "../admin.module.css";
import type { MealHostel } from "./types";

export function MealManagementPage() {
  const hostels = useApi<MealHostel[]>("/admin/meals/hostels/");
  const [q, setQ] = useState("");
  const [buildingId, setBuildingId] = useState("");

  const buildings = useMemo(() => {
    const map = new Map<number, string>();
    for (const h of hostels.data ?? []) {
      map.set(h.building_id, h.building_name);
    }
    return Array.from(map.entries());
  }, [hostels.data]);

  if (hostels.error) return <LoadError onRetry={() => void hostels.reload()} />;
  if (!hostels.data) return <Loading />;

  const query = q.trim().toLowerCase();
  const filtered = hostels.data.filter((h) => {
    if (buildingId && String(h.building_id) !== buildingId) return false;
    if (!query) return true;
    return (
      h.hostel_name.toLowerCase().includes(query) ||
      h.unit_number.toLowerCase().includes(query) ||
      h.building_name.toLowerCase().includes(query)
    );
  });

  return (
    <div className={p.stack}>
      <div className={s.toolbar}>
        <div className={s.toolbarHead}>
          <div>
            <h2 className={p.panelTitle}>
              সব হোস্টেল ({toBn(hostels.data.length)}টি)
            </h2>
            <p className={p.muted}>
              মিল সিস্টেমের অধীনে থাকা সব হোস্টেল ফ্ল্যাটের তালিকা।
            </p>
          </div>
        </div>

        {hostels.data.length > 0 && (
          <div className={s.filterBar}>
            <div className={s.searchWrap}>
              <Search size={15} aria-hidden />
              <input
                className={s.searchInput}
                type="search"
                placeholder="হোস্টেল, ফ্ল্যাট বা বিল্ডিং খুঁজুন…"
                aria-label="হোস্টেল খুঁজুন"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <select
              aria-label="বিল্ডিং"
              className={s.statusSelect}
              value={buildingId}
              onChange={(e) => setBuildingId(e.target.value)}
            >
              <option value="">সব বিল্ডিং</option>
              {buildings.map(([id, name]) => (
                <option key={id} value={String(id)}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <section className={p.panel}>
          <p className={p.empty}>
            {hostels.data.length === 0
              ? "এখনো কোনো হোস্টেল তৈরি করা হয়নি। বিল্ডিং ও আবাসন থেকে হোস্টেল টাইপ ফ্ল্যাট যোগ করুন।"
              : "আপনার ফিল্টারের সাথে কোনো হোস্টেল মেলেনি।"}
          </p>
        </section>
      ) : (
        <div className={s.cardGrid}>
          {filtered.map((h) => {
            const title = h.hostel_name || `ফ্ল্যাট ${h.unit_number}`;
            const freeSeats = Math.max(0, h.seat_count - h.occupied_seats);
            return (
              <article key={h.id} className={s.card}>
                <div className={s.cardHead}>
                  <div>
                    <h3 className={s.cardTitle}>
                      <Utensils size={17} aria-hidden /> {title}
                    </h3>
                    <p className={p.muted}>
                      <Building2 size={14} aria-hidden /> {h.building_name}
                      {h.block ? ` · ব্লক ${h.block}` : ""} · ফ্ল্যাট{" "}
                      {h.unit_number} · {toBn(h.floor)} তলা
                    </p>
                  </div>
                  <Pill tone={h.status === "AVAILABLE" ? "good" : "bad"}>
                    {h.status === "AVAILABLE" ? "চালু" : "রক্ষণাবেক্ষণ"}
                  </Pill>
                </div>

                <dl className={s.cardStats}>
                  <div>
                    <dt>রুম</dt>
                    <dd>{toBn(h.room_count)}</dd>
                  </div>
                  <div>
                    <dt>মোট সিট</dt>
                    <dd>{toBn(h.seat_count)}</dd>
                  </div>
                  <div>
                    <dt>বুকড / খালি</dt>
                    <dd>
                      {toBn(h.occupied_seats)} / {toBn(freeSeats)}
                    </dd>
                  </div>
                </dl>

                <div className={s.actions}>
                  <Link
                    href={`/admin/buildings/${h.building_id}`}
                    className={s.editButton}
                  >
                    বিল্ডিংয়ে দেখুন →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
