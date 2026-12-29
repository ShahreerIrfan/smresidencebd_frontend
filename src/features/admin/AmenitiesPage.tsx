"use client";

import { useState, type FormEvent } from "react";
import { api } from "@/lib/auth/client";
import p from "../dashboard/pages/pages.module.css";
import { Field, Loading, LoadError } from "../dashboard/pages/Ui";
import { errorText, useApi } from "./adminApi";
import s from "./admin.module.css";
import type { Amenity } from "./types";

export function AmenitiesPage() {
  const { data, loading, error, reload } =
    useApi<Amenity[]>("/admin/amenities/");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
      await reload();
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function add(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    void run(async () => {
      await api.post("/admin/amenities/", { name: name.trim() });
      setName("");
    });
  }

  if (error) return <LoadError onRetry={reload} />;
  if (loading || !data) return <Loading />;

  return (
    <div className={p.stack}>
      <section className={p.panel}>
        <h2 className={p.panelTitle}>নতুন সুবিধা</h2>
        <form onSubmit={add} className={s.inlineForm}>
          <Field label="নাম (যেমন: ওয়াই-ফাই, লিফট, জেনারেটর)">
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <button className={p.button} disabled={busy}>
            যোগ করুন
          </button>
        </form>
        {message && (
          <p className={p.formError} role="alert">
            {message}
          </p>
        )}
      </section>

      <section className={p.panel}>
        <h2 className={p.panelTitle}>সব সুবিধা</h2>
        {data.length === 0 ? (
          <p className={p.empty}>এখনো কোনো সুবিধা যোগ করা হয়নি।</p>
        ) : (
          <ul className={s.chips}>
            {data.map((a) => (
              <li key={a.id} className={s.chip}>
                {a.name}
                <button
                  type="button"
                  aria-label={`${a.name} মুছুন`}
                  disabled={busy}
                  onClick={() => {
                    if (confirm(`"${a.name}" সুবিধাটি মুছবেন?`))
                      void run(() => api.delete(`/admin/amenities/${a.id}/`));
                  }}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
