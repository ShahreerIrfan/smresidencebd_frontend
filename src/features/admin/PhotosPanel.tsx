"use client";

import { useRef, useState } from "react";
import { api } from "@/lib/auth/client";
import p from "../dashboard/pages/pages.module.css";
import { errorText, useApi } from "./adminApi";
import s from "./admin.module.css";
import type { Photo } from "./types";

export type PhotoOwner = { kind: "building" | "flat" | "room"; id: number };

/** Photos of one building, flat or room: upload, set cover, delete. */
export function PhotosPanel({
  owner,
  onChanged,
}: {
  owner: PhotoOwner;
  onChanged?: () => void;
}) {
  const { data, reload } = useApi<Photo[]>(
    `/admin/photos/?${owner.kind}=${owner.id}`,
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
      await reload();
      onChanged?.();
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function upload(file: File | undefined) {
    if (!file) return;
    const form = new FormData();
    form.append("image", file);
    // The API names the flat field "unit".
    form.append(owner.kind === "flat" ? "unit" : owner.kind, String(owner.id));
    if (!data?.length) form.append("is_cover", "true");
    void run(async () => {
      await api.request("/admin/photos/", { method: "POST", body: form });
      if (input.current) input.current.value = "";
    });
  }

  return (
    <div className={s.photos}>
      {message && (
        <p className={p.formError} role="alert">
          {message}
        </p>
      )}
      <div className={s.photoGrid}>
        {(data ?? []).map((ph) => (
          <figure key={ph.id} className={s.photo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ph.image} alt={ph.caption || "ছবি"} />
            <figcaption>
              {ph.is_cover ? (
                <strong>প্রচ্ছদ</strong>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void run(() =>
                      api.patch(`/admin/photos/${ph.id}/`, { is_cover: true }),
                    )
                  }
                >
                  প্রচ্ছদ করুন
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (confirm("ছবিটি মুছবেন?"))
                    void run(() => api.delete(`/admin/photos/${ph.id}/`));
                }}
              >
                মুছুন
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
      <label className={p.ghost} style={{ cursor: "pointer" }}>
        {busy ? "আপলোড হচ্ছে…" : "+ ছবি যোগ করুন"}
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          disabled={busy}
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </label>
    </div>
  );
}
