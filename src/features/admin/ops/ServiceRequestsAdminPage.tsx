"use client";

import { useState } from "react";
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
import { errorText } from "../adminApi";
import { requestStatus } from "./labels";
import { Message, StatusTabs } from "./StatusTabs";
import type { AdminServiceRequest } from "./types";

function Item({
  r,
  onSaved,
}: {
  r: AdminServiceRequest;
  onSaved: (r: AdminServiceRequest) => void;
}) {
  const [status, setStatus] = useState(r.status);
  const [note, setNote] = useState(r.admin_note);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const dirty = status !== r.status || note !== r.admin_note;

  async function save() {
    setBusy(true);
    setMessage(null);
    setSaved(false);
    try {
      onSaved(
        await api.patch<AdminServiceRequest>(
          `/admin/service-requests/${r.id}/`,
          { status, admin_note: note },
        ),
      );
      setSaved(true);
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className={p.listItem}>
      <div className={p.itemHead}>
        <div>
          <p className={p.itemTitle}>{r.title}</p>
          <p className={p.itemMeta}>
            {r.resident.name}
            {r.place ? ` · ${r.place}` : ""} · {formatDate(r.created_at)}
          </p>
        </div>
        <Pill tone={r.kind === "COMPLAINT" ? "bad" : "neutral"}>
          {r.kind === "COMPLAINT" ? "অভিযোগ" : "অনুরোধ"}
        </Pill>
      </div>
      {r.description && <p className={p.itemBody}>{r.description}</p>}
      <Message text={message} />
      {saved && <p className={p.success}>সংরক্ষণ হয়েছে।</p>}
      <div className={p.form} style={{ marginTop: 10 }}>
        <Field label="অবস্থা">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
          >
            {Object.entries(requestStatus).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="আবাসিককে উত্তর (তিনি দেখতে পাবেন)">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            style={{ minHeight: 70 }}
          />
        </Field>
        <button
          type="button"
          className={p.button}
          disabled={busy || !dirty}
          onClick={() => void save()}
        >
          সংরক্ষণ করুন
        </button>
      </div>
    </li>
  );
}

export function ServiceRequestsAdminPage() {
  const [status, setStatus] = useState("OPEN");
  const list = usePaged<AdminServiceRequest>(
    `/admin/service-requests/${status ? `?status=${status}` : ""}`,
  );

  return (
    <div className={p.stack}>
      <StatusTabs
        value={status}
        onChange={setStatus}
        options={[
          ["OPEN", "নতুন"],
          ["IN_PROGRESS", "চলছে"],
          ["RESOLVED", "সমাধান"],
          ["CLOSED", "বন্ধ"],
          ["", "সব"],
        ]}
      />
      <section className={p.panel}>
        {list.error ? (
          <LoadError onRetry={list.reload} />
        ) : list.items.length === 0 ? (
          list.loading ? (
            <Loading />
          ) : (
            <p className={p.empty}>কোনো অনুরোধ নেই।</p>
          )
        ) : (
          <ul>
            {list.items.map((r) => (
              <Item
                key={r.id}
                r={r}
                onSaved={(u) =>
                  list.setItems((prev) =>
                    prev.map((x) => (x.id === u.id ? u : x)),
                  )
                }
              />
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
