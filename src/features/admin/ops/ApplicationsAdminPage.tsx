"use client";

import { useState } from "react";
import { formatDate } from "@/lib/format";
import { api } from "@/lib/auth/client";
import p from "../../dashboard/pages/pages.module.css";
import { Loading, LoadError, MoreButton, Pill } from "../../dashboard/pages/Ui";
import { usePaged } from "../../dashboard/pages/usePaged";
import { errorText } from "../adminApi";
import { applicationStatus, rentKind } from "./labels";
import { Message, StatusTabs } from "./StatusTabs";
import { TargetPicker } from "./TargetPicker";
import type { AdminApplication, TargetRef } from "./types";

function Row({
  app,
  onDone,
}: {
  app: AdminApplication;
  onDone: (a: AdminApplication) => void;
}) {
  const [pick, setPick] = useState<Pick<TargetRef, "kind" | "id"> | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [label, tone] = applicationStatus[app.status] ?? [
    app.status,
    "neutral",
  ];

  async function call(action: "approve" | "reject", body?: object) {
    setBusy(true);
    setMessage(null);
    try {
      onDone(
        await api.post<AdminApplication>(
          `/admin/applications/${app.id}/${action}/`,
          body,
        ),
      );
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
          <p className={p.itemTitle}>{app.applicant.name}</p>
          <p className={p.itemMeta}>
            {app.applicant.mobile ?? app.applicant.email} ·{" "}
            {formatDate(app.created_at)}
          </p>
        </div>
        <Pill tone={tone}>{label}</Pill>
      </div>
      <p className={p.itemBody}>
        চেয়েছেন: <strong>{rentKind[app.room_type] ?? app.room_type}</strong>
        {app.target ? ` — ${app.target.label}` : " (নির্দিষ্ট কিছু বাছেননি)"}
        {app.desired_move_in
          ? ` · উঠতে চান ${formatDate(app.desired_move_in)}`
          : ""}
      </p>
      {app.message && <p className={p.itemBody}>“{app.message}”</p>}
      {app.admin_note && <p className={p.note}>{app.admin_note}</p>}
      <Message text={message} />

      {app.status === "SUBMITTED" && (
        <div style={{ marginTop: 10 }}>
          {!app.target && (
            <TargetPicker
              value={pick}
              onChange={setPick}
              label="কোথায় বসাবেন"
            />
          )}
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button
              type="button"
              className={p.button}
              disabled={busy || (!app.target && !pick)}
              onClick={() =>
                void call("approve", pick ? { target: pick } : undefined)
              }
            >
              গ্রহণ করুন
            </button>
            <button
              type="button"
              className={p.ghost}
              disabled={busy}
              onClick={() => {
                const note = prompt("বাতিলের কারণ (আবেদনকারী দেখতে পাবেন):");
                if (note !== null) void call("reject", { admin_note: note });
              }}
            >
              বাতিল করুন
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export function ApplicationsAdminPage() {
  const [status, setStatus] = useState("SUBMITTED");
  const list = usePaged<AdminApplication>(
    `/admin/applications/${status ? `?status=${status}` : ""}`,
  );

  return (
    <div className={p.stack}>
      <StatusTabs
        value={status}
        onChange={setStatus}
        options={[
          ["SUBMITTED", "অপেক্ষমাণ"],
          ["APPROVED", "গৃহীত"],
          ["REJECTED", "বাতিল"],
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
            <p className={p.empty}>কোনো আবেদন নেই।</p>
          )
        ) : (
          <ul>
            {list.items.map((a) => (
              <Row
                key={a.id}
                app={a}
                onDone={(updated) =>
                  list.setItems((prev) =>
                    status
                      ? prev.filter((x) => x.id !== updated.id)
                      : prev.map((x) => (x.id === updated.id ? updated : x)),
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
