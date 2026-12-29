"use client";

import { useState, type FormEvent } from "react";
import { fieldErrors, generalError } from "@/lib/api-errors";
import { api } from "@/lib/auth/client";
import { formatDate } from "@/lib/format";
import type { ServiceRequest } from "./api-types";
import {
  requestCategory,
  requestKind,
  requestStatus,
  requestTone,
} from "./labels";
import s from "./pages.module.css";
import { Field, Loading, LoadError, MoreButton, Pill } from "./Ui";
import { usePaged } from "./usePaged";

export function ServiceRequestsPage() {
  const list = usePaged<ServiceRequest>("/me/service-requests/");
  const [kind, setKind] = useState("REQUEST");
  const [category, setCategory] = useState("MAINTENANCE");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setGeneral(null);
    setDone(false);
    try {
      const created = await api.post<ServiceRequest>("/me/service-requests/", {
        kind,
        category,
        title: title.trim(),
        description: description.trim(),
      });
      list.setItems((prev) => [created, ...prev]);
      setTitle("");
      setDescription("");
      setDone(true);
    } catch (err) {
      setErrors(fieldErrors(err));
      setGeneral(generalError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={s.stack}>
      <section className={s.panel} aria-labelledby="new-request-title">
        <h2 id="new-request-title" className={s.panelTitle}>
          নতুন অনুরোধ বা অভিযোগ
        </h2>
        <form className={s.form} onSubmit={submit}>
          {done && (
            <p className={s.success} role="status">
              আপনার অনুরোধ জমা হয়েছে।
            </p>
          )}
          {general && Object.keys(errors).length === 0 && (
            <p className={s.formError} role="alert">
              {general}
            </p>
          )}
          <div className={s.grid2}>
            <Field label="ধরন" error={errors.kind}>
              <select value={kind} onChange={(e) => setKind(e.target.value)}>
                {Object.entries(requestKind).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="বিভাগ" error={errors.category}>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {Object.entries(requestCategory).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="বিষয়" error={errors.title}>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              required
            />
          </Field>
          <Field label="বিস্তারিত" error={errors.description}>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <button
            type="submit"
            className={s.button}
            disabled={busy || !title.trim()}
          >
            {busy ? "জমা হচ্ছে…" : "জমা দিন"}
          </button>
        </form>
      </section>

      <section className={s.panel} aria-labelledby="my-requests-title">
        <h2 id="my-requests-title" className={s.panelTitle}>
          আমার অনুরোধসমূহ
        </h2>
        {list.error ? (
          <LoadError onRetry={list.reload} />
        ) : list.items.length === 0 ? (
          list.loading ? (
            <Loading />
          ) : (
            <p className={s.empty}>এখনো কোনো অনুরোধ করা হয়নি।</p>
          )
        ) : (
          <ul>
            {list.items.map((r) => (
              <li key={r.id} className={s.listItem}>
                <div className={s.itemHead}>
                  <div>
                    <p className={s.itemTitle}>{r.title}</p>
                    <p className={s.itemMeta}>
                      {requestKind[r.kind] ?? r.kind} ·{" "}
                      {requestCategory[r.category] ?? r.category} ·{" "}
                      {formatDate(r.created_at)}
                    </p>
                  </div>
                  <Pill tone={requestTone[r.status]}>
                    {requestStatus[r.status] ?? r.status}
                  </Pill>
                </div>
                {r.description && <p className={s.itemBody}>{r.description}</p>}
                {r.admin_note && (
                  <p className={s.note}>
                    <strong>ম্যানেজমেন্টের উত্তর:</strong> {r.admin_note}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
        <MoreButton
          hasNext={list.hasNext}
          loading={list.loading}
          onClick={list.loadMore}
        />
      </section>
    </div>
  );
}
