"use client";

import { useEffect, useState, type FormEvent } from "react";
import { formatDate, formatMoney } from "@/lib/format";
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
import { errorText, orNull } from "../adminApi";
import { tenancyStatus } from "./labels";
import { Message, StatusTabs } from "./StatusTabs";
import { TargetPicker } from "./TargetPicker";
import type { AdminTenancy, Resident, TargetRef } from "./types";

function NewTenancy({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [resident, setResident] = useState("");
  const [target, setTarget] = useState<Pick<TargetRef, "kind" | "id"> | null>(
    null,
  );
  const [v, setV] = useState({
    start_date: "",
    monthly_rent: "",
    security_deposit: "0",
    due_day: "5",
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    api
      .get<{ results: Resident[] }>("/admin/residents/?free=1&page_size=100")
      .then((d) => setResidents(d.results))
      .catch(() => setMessage("আবাসিকদের তালিকা আনা যায়নি।"));
  }, [open]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!resident || !target)
      return setMessage("আবাসিক ও আবাসন দুটোই বাছাই করুন।");
    setBusy(true);
    setMessage(null);
    try {
      await api.post("/admin/tenancies/", {
        resident: Number(resident),
        target,
        start_date: orNull(v.start_date) ?? undefined,
        monthly_rent: orNull(v.monthly_rent) ?? undefined,
        security_deposit: v.security_deposit || "0",
        due_day: Number(v.due_day) || 5,
      });
      setOpen(false);
      setResident("");
      setTarget(null);
      onCreated();
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  if (!open)
    return (
      <button type="button" className={p.button} onClick={() => setOpen(true)}>
        + নতুন ভাড়াটিয়া নিয়োগ
      </button>
    );

  return (
    <form onSubmit={submit} className={`${p.panel} ${p.form}`}>
      <h2 className={p.panelTitle}>নতুন ভাড়াটিয়া</h2>
      <Message text={message} />
      <Field label="আবাসিক (যার চলমান ভাড়া নেই)">
        <select value={resident} onChange={(e) => setResident(e.target.value)}>
          <option value="">বাছাই করুন</option>
          {residents.map((r) => (
            <option key={r.id} value={r.id}>
              {r.full_name || r.email} — {r.mobile ?? r.email}
            </option>
          ))}
        </select>
      </Field>
      <TargetPicker value={target} onChange={setTarget} />
      <div className={p.grid2}>
        <Field label="শুরুর তারিখ (ফাঁকা = আজ)">
          <input
            type="date"
            value={v.start_date}
            onChange={(e) => setV({ ...v, start_date: e.target.value })}
          />
        </Field>
        <Field label="মাসিক ভাড়া (ফাঁকা = আবাসনের ভাড়া)">
          <input
            inputMode="decimal"
            value={v.monthly_rent}
            onChange={(e) => setV({ ...v, monthly_rent: e.target.value })}
          />
        </Field>
        <Field label="সিকিউরিটি ডিপোজিট">
          <input
            inputMode="decimal"
            value={v.security_deposit}
            onChange={(e) => setV({ ...v, security_deposit: e.target.value })}
          />
        </Field>
        <Field label="ভাড়ার তারিখ (প্রতি মাসের ১–২৮)">
          <input
            type="number"
            min={1}
            max={28}
            value={v.due_day}
            onChange={(e) => setV({ ...v, due_day: e.target.value })}
          />
        </Field>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button className={p.button} disabled={busy}>
          নিয়োগ দিন
        </button>
        <button
          type="button"
          className={p.ghost}
          onClick={() => setOpen(false)}
        >
          বাতিল
        </button>
      </div>
    </form>
  );
}

function Row({
  t,
  onChanged,
}: {
  t: AdminTenancy;
  onChanged: (t: AdminTenancy) => void;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [label, tone] = tenancyStatus[t.status] ?? [t.status, "neutral"];

  async function run(fn: () => Promise<AdminTenancy>) {
    setMessage(null);
    try {
      onChanged(await fn());
    } catch (err) {
      setMessage(errorText(err));
    }
  }

  return (
    <li className={p.listItem}>
      <div className={p.itemHead}>
        <div>
          <p className={p.itemTitle}>{t.resident.name}</p>
          <p className={p.itemMeta}>
            {t.resident.mobile ?? t.resident.email} · {t.target.label}
          </p>
        </div>
        <Pill tone={tone}>{label}</Pill>
      </div>
      <p className={p.itemBody}>
        ভাড়া {formatMoney(t.monthly_rent)}/মাস · ডিপোজিট{" "}
        {formatMoney(t.security_deposit)} · শুরু {formatDate(t.start_date)}
        {t.end_date ? ` · শেষ ${formatDate(t.end_date)}` : ""}
      </p>
      <Message text={message} />
      {t.status === "ACTIVE" && (
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <button
            type="button"
            className={p.ghost}
            onClick={() => {
              const rent = prompt(
                "নতুন মাসিক ভাড়া (পরের বিল থেকে প্রযোজ্য):",
                String(Number(t.monthly_rent)),
              );
              if (rent)
                void run(() =>
                  api.patch(`/admin/tenancies/${t.id}/`, {
                    monthly_rent: rent,
                  }),
                );
            }}
          >
            ভাড়া বদলান
          </button>
          <button
            type="button"
            className={p.ghost}
            onClick={() => {
              if (
                confirm(
                  `${t.resident.name}-এর ভাড়া আজ থেকে শেষ করবেন? আবাসনটি আবার খালি হবে।`,
                )
              )
                void run(() => api.post(`/admin/tenancies/${t.id}/end/`, {}));
            }}
          >
            ভাড়া শেষ করুন
          </button>
        </div>
      )}
    </li>
  );
}

export function TenanciesAdminPage() {
  const [status, setStatus] = useState("ACTIVE");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (query) params.set("q", query);
  const list = usePaged<AdminTenancy>(`/admin/tenancies/?${params}`);

  return (
    <div className={p.stack}>
      <NewTenancy onCreated={list.reload} />
      <StatusTabs
        value={status}
        onChange={setStatus}
        options={[
          ["ACTIVE", "চলমান"],
          ["ENDED", "শেষ হয়েছে"],
          ["", "সব"],
        ]}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(q.trim());
        }}
        className={p.form}
      >
        <Field label="নাম, মোবাইল বা ইমেইল দিয়ে খুঁজুন">
          <input value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
      </form>
      <section className={p.panel}>
        {list.error ? (
          <LoadError onRetry={list.reload} />
        ) : list.items.length === 0 ? (
          list.loading ? (
            <Loading />
          ) : (
            <p className={p.empty}>কেউ নেই।</p>
          )
        ) : (
          <ul>
            {list.items.map((t) => (
              <Row
                key={t.id}
                t={t}
                onChanged={(u) =>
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
