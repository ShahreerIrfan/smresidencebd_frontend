"use client";

import { Pencil, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toBn } from "@/lib/format";
import p from "../dashboard/pages/pages.module.css";
import { Loading, LoadError, Pill } from "../dashboard/pages/Ui";
import { BuildingForm } from "./BuildingForm";
import { useApi } from "./adminApi";
import s from "./admin.module.css";
import type { Amenity, Building } from "./types";

export function BuildingsPage() {
  const buildings = useApi<Building[]>("/admin/buildings/");
  const amenities = useApi<Amenity[]>("/admin/amenities/");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);

  if (buildings.error || amenities.error)
    return (
      <LoadError
        onRetry={() => {
          void buildings.reload();
          void amenities.reload();
        }}
      />
    );
  if (buildings.loading || !buildings.data || !amenities.data)
    return <Loading />;

  return (
    <div className={p.stack}>
      <section className={p.panel}>
        <div className={p.itemHead}>
          <h2 className={p.panelTitle}>নতুন বিল্ডিং</h2>
          <button
            type="button"
            className={p.ghost}
            onClick={() => setAdding((x) => !x)}
          >
            {adding ? "বন্ধ করুন" : "+ বিল্ডিং যোগ করুন"}
          </button>
        </div>
        {adding && (
          <BuildingForm
            amenities={amenities.data}
            onSaved={() => {
              void buildings.reload();
              setAdding(false);
            }}
          />
        )}
      </section>

      <section className={p.panel}>
        <h2 className={p.panelTitle}>
          সব বিল্ডিং ({toBn(buildings.data.length)})
        </h2>
        {buildings.data.length === 0 ? (
          <p className={p.empty}>
            এখনো কোনো বিল্ডিং নেই। উপরে &quot;বিল্ডিং যোগ করুন&quot; চাপুন, তারপর
            ফ্ল্যাট, রুম ও সিট বানান।
          </p>
        ) : (
          <div className={s.buildingGrid}>
            {buildings.data.map((b) => (
              <article key={b.id} className={s.buildingCard}>
                <header className={s.buildingHead}>
                  <div>
                    <h3 className={s.buildingName}>{b.name}</h3>
                    <p className={p.itemMeta}>
                      {[b.address, b.area].filter(Boolean).join(" · ")}
                      {b.landmark ? ` (${b.landmark})` : ""}
                    </p>
                  </div>
                  <Pill tone={b.is_active ? "good" : "neutral"}>
                    {b.is_active ? "সক্রিয়" : "বন্ধ"}
                  </Pill>
                </header>
                <dl className={s.cardStats}>
                  <div>
                    <dt>তলা</dt>
                    <dd>{b.total_floors ? toBn(b.total_floors) : "—"}</dd>
                  </div>
                  <div>
                    <dt>ফ্ল্যাট</dt>
                    <dd>{toBn(b.flat_count ?? 0)}</dd>
                  </div>
                  <div>
                    <dt>রুম</dt>
                    <dd>{toBn(b.room_count ?? 0)}</dd>
                  </div>
                  <div>
                    <dt>সিট</dt>
                    <dd>{toBn(b.seat_count ?? 0)}</dd>
                  </div>
                </dl>
                <div className={s.actions}>
                  <Link href={`/admin/buildings/${b.id}`} className={p.button}>
                    ফ্ল্যাট ও রুম ম্যানেজ করুন
                  </Link>
                  <button
                    type="button"
                    className={`${p.ghost} ${s.iconBtn}`}
                    onClick={() => setEditing(editing === b.id ? null : b.id)}
                  >
                    {editing === b.id ? (
                      <>
                        <X size={16} aria-hidden /> বন্ধ করুন
                      </>
                    ) : (
                      <>
                        <Pencil size={16} aria-hidden /> এডিট
                      </>
                    )}
                  </button>
                </div>
                {editing === b.id && (
                  <div className={s.editBox}>
                    <BuildingForm
                      amenities={amenities.data!}
                      initial={b}
                      onSaved={() => {
                        void buildings.reload();
                        setEditing(null);
                      }}
                    />
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
