"use client";

import Link from "next/link";
import { useCallback } from "react";
import p from "../dashboard/pages/pages.module.css";
import { Loading, LoadError } from "../dashboard/pages/Ui";
import { BuildingForm } from "./BuildingForm";
import { PhotosPanel } from "./PhotosPanel";
import { TreeEditor } from "./TreeEditor";
import { useApi } from "./adminApi";
import type { Amenity, Building, Tree } from "./types";

export function BuildingDetailPage({ id }: { id: number }) {
  const building = useApi<Building>(`/admin/buildings/${id}/`);
  const tree = useApi<Tree>(`/admin/buildings/${id}/tree/`);
  const amenities = useApi<Amenity[]>("/admin/amenities/");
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

  return (
    <div className={p.stack}>
      <Link href="/admin/buildings" className={p.muted}>
        ← সব বিল্ডিং
      </Link>
      <h2 className={p.panelTitle} style={{ fontSize: 28 }}>
        {building.data.name}
      </h2>

      <details className={p.panel}>
        <summary className={p.panelTitle} style={{ cursor: "pointer" }}>
          বিল্ডিংয়ের নাম, তথ্য ও ছবি সম্পাদনা
        </summary>
        <BuildingForm
          amenities={amenities.data}
          initial={building.data}
          onSaved={() => {
            void building.reload();
            void tree.reload();
          }}
        />
        <h3 className={p.panelTitle} style={{ marginTop: 20 }}>
          বিল্ডিংয়ের ছবি
        </h3>
        <PhotosPanel owner={{ kind: "building", id }} />
      </details>

      <TreeEditor buildingId={id} tree={tree.data} onChanged={refresh} />
    </div>
  );
}
