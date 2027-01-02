"use client";

import Link from "next/link";
import { Eye, Search } from "lucide-react";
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
import { errorText, orNull, useApi } from "../adminApi";
import s from "../admin.module.css";
import type { Building } from "../types";
import { rentKind, tenancyStatus } from "./labels";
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
    advance_months: "0",
    due_day: "10",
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
        advance_months: Number(v.advance_months) || 0,
        due_day: Number(v.due_day) || 10,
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
        <Field label="অ্যাডভান্স ভাড়া">
          <select
            value={v.advance_months}
            onChange={(e) => setV({ ...v, advance_months: e.target.value })}
          >
            <option value="0">কোনো অ্যাডভান্স নেই</option>
            <option value="1">১ মাসের ভাড়া অ্যাডভান্স</option>
            <option value="2">২ মাসের ভাড়া অ্যাডভান্স</option>
          </select>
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

function TenancyRow({
  t,
  onChanged,
}: {
  t: AdminTenancy;
  onChanged: (t: AdminTenancy) => void;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [label, tone] = tenancyStatus[t.status] ?? [t.status, "neutral"];
  const due = Number(t.due_amount ?? 0);

  async function run(fn: () => Promise<AdminTenancy>) {
    setMessage(null);
    try {
      onChanged(await fn());
    } catch (err) {
      setMessage(errorText(err));
    }
  }

  return (
    <tr>
      <td>
        <div className={s.tablePrimary}>{t.resident.name}</div>
        <div className={s.tableSub}>
          {t.resident.mobile ?? t.resident.email}
        </div>
        <Message text={message} />
      </td>
      <td>
        <div className={s.tableTarget}>
          <Pill tone="neutral">{rentKind[t.target.kind] ?? t.target.kind}</Pill>
          <span>{t.target.label}</span>
        </div>
      </td>
      <td>
        <div className={s.tablePrimary}>
          {formatMoney(t.monthly_rent)}/মাস
        </div>
        <div className={s.tableSub}>
          {due > 0 ? (
            <span className={s.dueText}>বকেয়া {formatMoney(due)}</span>
          ) : (
            "বকেয়া নেই"
          )}
        </div>
      </td>
      <td>
        <Pill tone={tone}>{label}</Pill>
        <div className={s.tableSub}>শুরু {formatDate(t.start_date)}</div>
        {(t.advance_months ?? 0) > 0 && (
          <div className={s.tableSub}>
            অ্যাডভান্স: {t.advance_months} মাস (বাকি {t.advance_remaining ?? 0})
          </div>
        )}
      </td>
      <td>
        <Link href={`/admin/tenancies/${t.id}`} className={s.viewDetailsBtn}>
          <Eye size={14} aria-hidden />
          বিস্তারিত দেখুন
        </Link>
      </td>
      <td>
        {t.status === "ACTIVE" ? (
          <div className={s.tableActions}>
            <button
              type="button"
              className={s.editButton}
              onClick={() => {
                const rent = prompt(
                  `নতুন মাসিক ভাড়া (এখন ${t.monthly_rent}):`,
                  t.monthly_rent,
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
            {(t.advance_remaining ?? 0) > 0 && (
              <button
                type="button"
                className={s.editButton}
                onClick={() => {
                  const now = new Date();
                  const defMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
                  const month = prompt(
                    "বিদায় মাসের জন্য অ্যাডভান্স থেকে মূল ভাড়া সমন্বয় (শুধু অতিরিক্ত বিল থাকবে)। মাস লিখুন (YYYY-MM):",
                    defMonth,
                  );
                  if (month)
                    void run(() =>
                      api.post(`/admin/tenancies/${t.id}/apply-advance/`, {
                        month: month.trim(),
                      }),
                    );
                }}
              >
                বিদায় মাস (অ্যাডভান্স)
              </button>
            )}
            <button
              type="button"
              className={s.editButton}
              onClick={() => {
                if (confirm(`${t.resident.name} এর ভাড়া আজ শেষ করবেন?`))
                  void run(() => api.post(`/admin/tenancies/${t.id}/end/`));
              }}
            >
              ভাড়া শেষ করুন
            </button>
          </div>
        ) : (
          <span className={s.tableSub}>—</span>
        )}
      </td>
    </tr>
  );
}

export function TenanciesAdminPage() {
  const [status, setStatus] = useState("ACTIVE");
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [building, setBuilding] = useState("");
  const [dueOnly, setDueOnly] = useState(false);

  const buildings = useApi<Building[]>("/admin/buildings/");

  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q.trim()) params.set("q", q.trim());
  if (kind) params.set("kind", kind);
  if (building) params.set("building", building);
  if (dueOnly) params.set("due", "1");

  const list = usePaged<AdminTenancy>(`/admin/tenancies/?${params.toString()}`);

  return (
    <div className={p.stack}>
      <NewTenancy onCreated={list.reload} />

      <div className={s.toolbar}>
        <div className={s.toolbarHead}>
          <StatusTabs
            value={status}
            onChange={setStatus}
            options={[
              ["ACTIVE", "চলমান"],
              ["ENDED", "শেষ হয়েছে"],
              ["", "সব"],
            ]}
          />
          <label className={s.dueToggle}>
            <input
              type="checkbox"
              checked={dueOnly}
              onChange={(e) => setDueOnly(e.target.checked)}
            />
            <span>শুধু বকেয়া ভাড়াটিয়া</span>
          </label>
        </div>

        <div className={s.filterBar}>
          <div className={s.searchWrap}>
            <Search size={15} aria-hidden />
            <input
              className={s.searchInput}
              type="search"
              placeholder="নাম, মোবাইল বা ইমেইল দিয়ে খুঁজুন…"
              aria-label="নাম, মোবাইল বা ইমেইল দিয়ে খুঁজুন"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className={s.tenancySelects}>
            <select
              aria-label="ভাড়ার ধরন"
              className={s.statusSelect}
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="">সব ধরন (সিট/রুম/ফ্ল্যাট)</option>
              <option value="seat">সিট</option>
              <option value="room">রুম</option>
              <option value="flat">ফুল ফ্ল্যাট</option>
            </select>

            <select
              aria-label="বিল্ডিং"
              className={s.statusSelect}
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
            >
              <option value="">সব বিল্ডিং</option>
              {(buildings.data ?? []).map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <section className={p.panel}>
        {list.error ? (
          <LoadError onRetry={list.reload} />
        ) : list.items.length === 0 ? (
          list.loading ? (
            <Loading />
          ) : (
            <p className={p.empty}>কোনো ভাড়াটিয়া নেই।</p>
          )
        ) : (
          <div className={s.tableWrap}>
            <table className={s.tenancyTable}>
              <thead>
                <tr>
                  <th>ভাড়াটিয়া</th>
                  <th>আবাসন</th>
                  <th>ভাড়া ও বকেয়া</th>
                  <th>স্ট্যাটাস</th>
                  <th>ভাড়াটিয়ার তথ্য</th>
                  <th>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {list.items.map((t) => (
                  <TenancyRow
                    key={t.id}
                    t={t}
                    onChanged={(u) =>
                      list.setItems((prev) =>
                        status && u.status !== status
                          ? prev.filter((x) => x.id !== u.id)
                          : prev.map((x) => (x.id === u.id ? u : x)),
                      )
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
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
