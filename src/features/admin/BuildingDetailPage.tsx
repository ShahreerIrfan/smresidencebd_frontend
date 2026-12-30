"use client";

import Link from "next/link";
import { Pencil, X } from "lucide-react";
import { useCallback, useState } from "react";
import { toBn } from "@/lib/format";
import p from "../dashboard/pages/pages.module.css";
import { Loading, LoadError } from "../dashboard/pages/Ui";
import { BuildingForm } from "./BuildingForm";
import { PhotosPanel } from "./PhotosPanel";
import { TreeEditor } from "./TreeEditor";
import { useApi } from "./adminApi";
import s from "./admin.module.css";
import type { Amenity, Building, Tree } from "./types";

export function BuildingDetailPage({ id }: { id: number }) {
  const building = useApi<Building>(`/admin/buildings/${id}/`);
  const tree = useApi<Tree>(`/admin/buildings/${id}/tree/`);
  const amenities = useApi<Amenity[]>("/admin/amenities/");
  const [editing, setEditing] = useState(false);
  const reloadTree = tree.reload;
  const refresh = useCallback(() => reloadTree(), [reloadTree]);

  if (building.error || tree.error || amenities.error)
    return (
      <LoadError
        onRetry={() => {
          void building.reload();
          void tree.reload();
          void amenities.reload();
        }}
      />
    );
  if (!building.data || !tree.data || !amenities.data) return <Loading />;

  const flats = tree.data.flats;
  const rooms = flats.flatMap((f) => f.rooms);
  const seats = rooms.flatMap((r) => r.seats);
  const b = building.data;

  return (
    <div className={p.stack}>
      <Link href="/admin/buildings" className={p.muted}>
        ← সব বিল্ডিং
      </Link>
      <div className={s.headTop}>
        <div>
          <h2 className={p.panelTitle} style={{ fontSize: 28 }}>
            {b.name}
          </h2>
          <p className={p.muted}>
            {[b.address, b.area].filter(Boolean).join(" · ")}
          </p>
        </div>
        <button
          type="button"
          className={`${s.editButton}`}
          aria-expanded={editing}
          onClick={() => setEditing((x) => !x)}
        >
          {editing ? (
            <>
              <X size={14} aria-hidden /> বন্ধ করুন
            </>
          ) : (
            <>
              <Pencil size={14} aria-hidden /> বিল্ডিং এডিট
            </>
          )}
        </button>
      </div>
      <div className={s.headStats}>
        <span className={s.headStat}>
          ফ্ল্যাট <b>{toBn(flats.length)}</b>
        </span>
        <span className={s.headStat}>
          রুম <b>{toBn(rooms.length)}</b>
        </span>
        <span className={s.headStat}>
          সিট <b>{toBn(seats.length)}</b>
        </span>
      </div>

      {editing && (
        <section className={p.panel}>
          <h3 className={p.panelTitle}>বিল্ডিংয়ের নাম ও তথ্য</h3>
          <BuildingForm
            amenities={amenities.data}
            initial={b}
            onSaved={() => {
              void building.reload();
              void tree.reload();
            }}
          />
          <h3 className={p.panelTitle} style={{ marginTop: 20 }}>
            বিল্ডিংয়ের ছবি
          </h3>
          <PhotosPanel owner={{ kind: "building", id }} />
        </section>
      )}

      <TreeEditor buildingId={id} tree={tree.data} onChanged={refresh} />
    </div>
  );
}
