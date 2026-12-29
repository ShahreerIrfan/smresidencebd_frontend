"use client";

import Link from "next/link";
import { useState } from "react";
import { toBn } from "@/lib/format";
import p from "../dashboard/pages/pages.module.css";
import { Loading, LoadError, Pill } from "../dashboard/pages/Ui";
import { BuildingForm } from "./BuildingForm";
import { useApi } from "./adminApi";
import type { Amenity, Building } from "./types";

export function BuildingsPage() {
  const buildings = useApi<Building[]>("/admin/buildings/");
  const amenities = useApi<Amenity[]>("/admin/amenities/");
  const [adding, setAdding] = useState(false);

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
            এখনো কোনো বিল্ডিং নেই। উপরে &quot;বিল্ডিং যোগ করুন&quot; চাপুন, তারপর ফ্ল্যাট, রুম ও
            সিট বানান।
          </p>
        ) : (
          <table className={p.table}>
            <thead>
              <tr>
                <th>নাম</th>
                <th>এলাকা</th>
                <th className={p.num}>তলা</th>
                <th>অবস্থা</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {buildings.data.map((b) => (
                <tr key={b.id}>
                  <td data-label="নাম">
                    <strong>{b.name}</strong>
                    <div className={p.itemMeta}>{b.address}</div>
                  </td>
                  <td data-label="এলাকা">{b.area}</td>
                  <td data-label="তলা" className={p.num}>
                    {b.total_floors ? toBn(b.total_floors) : "—"}
                  </td>
                  <td data-label="অবস্থা">
                    <Pill tone={b.is_active ? "good" : "neutral"}>
                      {b.is_active ? "সক্রিয়" : "বন্ধ"}
                    </Pill>
                  </td>
                  <td>
                    <Link href={`/admin/buildings/${b.id}`} className={p.ghost}>
                      খুলুন
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
