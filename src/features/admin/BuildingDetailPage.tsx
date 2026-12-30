"use client";

import Link from "next/link";
import { Building2, ChevronRight, MapPin, Pencil, X } from "lucide-react";
import { useCallback, useState } from "react";
import { toBn } from "@/lib/format";
import p from "../dashboard/pages/pages.module.css";
import { Loading, LoadError, Pill } from "../dashboard/pages/Ui";
import { BuildingForm } from "./BuildingForm";
import { PhotosPanel } from "./PhotosPanel";
import { TreeEditor } from "./TreeEditor";
import { useApi } from "./adminApi";
import s from "./admin.module.css";
import type { Amenity, Building, Photo, Tree } from "./types";

export function BuildingDetailPage({ id }: { id: number }) {
  const building = useApi<Building>(`/admin/buildings/${id}/`);
  const tree = useApi<Tree>(`/admin/buildings/${id}/tree/`);
  const amenities = useApi<Amenity[]>("/admin/amenities/");
  const photos = useApi<Photo[]>(`/admin/photos/?building=${id}`);
  const [editing, setEditing] = useState(false);
  const reloadTree = tree.reload;
  const reloadPhotos = photos.reload;
  const refresh = useCallback(() => reloadTree(), [reloadTree]);

  if (building.error || tree.error || amenities.error)
    return (
      <LoadError
        onRetry={() => {
          void building.reload();
          void tree.reload();
          void amenities.reload();
          void photos.reload();
        }}
      />
    );
  if (!building.data || !tree.data || !amenities.data) return <Loading />;

  const flats = tree.data.flats;
  const rooms = flats.flatMap((f) => f.rooms);
  const seats = rooms.flatMap((r) => r.seats);
  const freeSeats = seats.filter((x) => x.available).length;
  const freeRooms = flats
    .filter((f) => f.flat_type === "ROOMS")
    .flatMap((f) => f.rooms)
    .filter((r) => r.available).length;
  const freeWholeFlats = flats.filter(
    (f) => f.flat_type === "WHOLE" && f.available,
  ).length;
  const totalAvailable = freeSeats + freeRooms + freeWholeFlats;
  const b = building.data;
  const coverPhoto =
    photos.data?.find((ph) => ph.is_cover) ?? photos.data?.[0] ?? null;

  return (
    <div className={p.stack}>
      <nav className={s.breadcrumb} aria-label="ব্রেডক্রাম্ব">
        <Link href="/admin/buildings">বিল্ডিং ও আবাসন</Link>
        <ChevronRight size={15} aria-hidden />
        <span>{b.name}</span>
      </nav>

      <section className={s.buildingHero}>
        <div className={s.heroMain}>
          <div className={s.heroThumb}>
            {coverPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={coverPhoto.image} alt={b.name} />
            ) : (
              <Building2 size={28} strokeWidth={1.6} aria-hidden />
            )}
          </div>
          <div className={s.heroInfo}>
            <div className={s.heroTitleRow}>
              <h2 className={s.heroTitle}>{b.name}</h2>
              <Pill tone={b.is_active ? "good" : "bad"}>
                {b.is_active ? "চালু" : "নিষ্ক্রিয়"}
              </Pill>
              {b.total_floors ? (
                <Pill tone="neutral">{toBn(b.total_floors)} তলা</Pill>
              ) : null}
            </div>
            <p className={s.heroAddress}>
              <MapPin size={15} aria-hidden />
              <span>
                {[b.address, b.area, b.landmark].filter(Boolean).join(" · ")}
              </span>
            </p>
          </div>
        </div>
        <button
          type="button"
          className={s.editButton}
          aria-expanded={editing}
          onClick={() => setEditing((x) => !x)}
        >
          {editing ? (
            <>
              <X size={15} aria-hidden /> বন্ধ করুন
            </>
          ) : (
            <>
              <Pencil size={15} aria-hidden /> বিল্ডিং এডিট
            </>
          )}
        </button>
      </section>

      <div className={s.kpiGrid}>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>মোট ফ্ল্যাট</span>
          <strong className={s.kpiValue}>{toBn(flats.length)}</strong>
        </div>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>মোট রুম</span>
          <strong className={s.kpiValue}>{toBn(rooms.length)}</strong>
        </div>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>মোট সিট</span>
          <strong className={s.kpiValue}>{toBn(seats.length)}</strong>
          {seats.length > 0 && (
            <span className={s.kpiSub}>{toBn(freeSeats)}টি খালি</span>
          )}
        </div>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>ভাড়ার জন্য খালি</span>
          <strong className={s.kpiValue}>{toBn(totalAvailable)}</strong>
          <span className={s.kpiSub}>ইউনিট / রুম / সিট</span>
        </div>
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
          <PhotosPanel
            owner={{ kind: "building", id }}
            onChanged={() => void reloadPhotos()}
          />
        </section>
      )}

      <TreeEditor buildingId={id} tree={tree.data} onChanged={refresh} />
    </div>
  );
}
