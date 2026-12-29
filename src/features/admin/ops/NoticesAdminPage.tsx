"use client";

import { useState, type FormEvent } from "react";
import { formatDate } from "@/lib/format";
import { api } from "@/lib/auth/client";
import p from "../../dashboard/pages/pages.module.css";
import {
  Field,
  Loading,
  LoadError,
  MoreButton,
  Pill,
} from "../../dashboard/pages/Ui";
import { usePaged } from "../../dashboard/pages/usePaged";
import { errorText, useApi } from "../adminApi";
import type { Building } from "../types";
import { Message } from "./StatusTabs";
import type { AdminNotice } from "./types";

const audienceName: Record<string, string> = {
  ALL: "সবাই",
  BUILDING: "একটি বিল্ডিং",
  FLAT: "একটি ফ্ল্যাট",
  ROOM: "একটি রুম",
};

export function NoticesAdminPage() {
  const list = usePaged<AdminNotice>("/admin/notices/");
  const buildings = useApi<Building[]>("/admin/buildings/");
  const [v, setV] = useState({
    title: "",
    body: "",
    building: "",
    publish: true,
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await api.post("/admin/notices/", {
        title: v.title.trim(),
        body: v.body.trim(),
        audience: v.building ? "BUILDING" : "ALL",
        building: v.building ? Number(v.building) : null,
        is_published: v.publish,
      });
      setV({ title: "", body: "", building: "", publish: true });
      await list.reload();
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function patch(n: AdminNotice, body: object) {
    setMessage(null);
    try {
      const u = await api.patch<AdminNotice>(`/admin/notices/${n.id}/`, body);
      list.setItems((prev) => prev.map((x) => (x.id === u.id ? u : x)));
    } catch (err) {
      setMessage(errorText(err));
    }
  }

  return (
    <div className={p.stack}>
      <form onSubmit={submit} className={`${p.panel} ${p.form}`}>
        <h2 className={p.panelTitle}>নতুন নোটিশ</h2>
        <Message text={message} />
        <Field label="শিরোনাম">
          <input
            value={v.title}
            onChange={(e) => setV({ ...v, title: e.target.value })}
            required
          />
        </Field>
        <Field label="বিস্তারিত">
          <textarea
            value={v.body}
            onChange={(e) => setV({ ...v, body: e.target.value })}
            required
          />
        </Field>
        <Field label="কাদের জন্য">
          <select
            value={v.building}
            onChange={(e) => setV({ ...v, building: e.target.value })}
          >
            <option value="">সব আবাসিক</option>
            {(buildings.data ?? []).map((b) => (
              <option key={b.id} value={b.id}>
                শুধু {b.name}
              </option>
            ))}
          </select>
        </Field>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            type="checkbox"
            checked={v.publish}
            onChange={(e) => setV({ ...v, publish: e.target.checked })}
          />
          এখনই প্রকাশ করুন
        </label>
        <button className={p.button} disabled={busy}>
          সংরক্ষণ করুন
        </button>
      </form>

      <section className={p.panel}>
        <h2 className={p.panelTitle}>সব নোটিশ</h2>
        {list.error ? (
          <LoadError onRetry={list.reload} />
        ) : list.items.length === 0 ? (
          list.loading ? (
            <Loading />
          ) : (
            <p className={p.empty}>এখনো কোনো নোটিশ নেই।</p>
          )
        ) : (
          <ul>
            {list.items.map((n) => (
              <li key={n.id} className={p.listItem}>
                <div className={p.itemHead}>
                  <div>
                    <p className={p.itemTitle}>{n.title}</p>
                    <p className={p.itemMeta}>
                      {audienceName[n.audience]} ·{" "}
                      {formatDate(n.published_at ?? n.created_at)}
                    </p>
                  </div>
                  <Pill tone={n.is_published ? "good" : "neutral"}>
                    {n.is_published ? "প্রকাশিত" : "খসড়া"}
                  </Pill>
                </div>
                <p className={p.itemBody}>{n.body}</p>
                <button
                  type="button"
                  className={p.ghost}
                  onClick={() =>
                    void patch(n, { is_published: !n.is_published })
                  }
                >
                  {n.is_published ? "লুকান" : "প্রকাশ করুন"}
                </button>
                <button
                  type="button"
                  className={p.ghost}
                  style={{ marginLeft: 8 }}
                  onClick={async () => {
                    if (!confirm("নোটিশটি মুছবেন?")) return;
                    try {
                      await api.delete(`/admin/notices/${n.id}/`);
                      list.setItems((prev) =>
                        prev.filter((x) => x.id !== n.id),
                      );
                    } catch (err) {
                      setMessage(errorText(err));
                    }
                  }}
                >
                  মুছুন
                </button>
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
