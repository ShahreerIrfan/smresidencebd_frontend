"use client";

import { useState, type FormEvent } from "react";
import { formatDate, formatMoney, formatMonth } from "@/lib/format";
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
import { BillBreakdown } from "./BillBreakdown";
import { CustomerPayments } from "./CustomerPayments";
import { chargeStatus, paymentMethods } from "./labels";
import { Message, StatusTabs } from "./StatusTabs";
import type { AdminCharge } from "./types";

function PayForm({
  charge,
  onPaid,
}: {
  charge: AdminCharge;
  onPaid: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(String(Number(charge.balance)));
  const [method, setMethod] = useState("CASH");
  const [txn, setTxn] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await api.post("/admin/payments/", {
        charge: charge.id,
        amount,
        method,
        transaction_id: txn.trim(),
      });
      setOpen(false);
      onPaid();
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  if (Number(charge.balance) <= 0) return null;
  if (!open)
    return (
      <button type="button" className={p.ghost} onClick={() => setOpen(true)}>
        পেমেন্ট নিন
      </button>
    );
  return (
    <form onSubmit={submit} className={p.form} style={{ marginTop: 8 }}>
      <Message text={message} />
      <div className={p.grid2}>
        <Field label="পরিমাণ (৳)">
          <input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </Field>
        <Field label="মাধ্যম">
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            {Object.entries(paymentMethods).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="ট্রানজেকশন আইডি (ঐচ্ছিক)">
        <input value={txn} onChange={(e) => setTxn(e.target.value)} />
      </Field>
      <div style={{ display: "flex", gap: 10 }}>
        <button className={p.button} disabled={busy}>
          সংরক্ষণ করুন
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

function Bills() {
  const now = new Date();
  const [month, setMonth] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
  );
  const list = usePaged<AdminCharge>(
    `/admin/charges/?month=${month}&page_size=100`,
  );
  const [message, setMessage] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function generate() {
    setMessage(null);
    setNote(null);
    try {
      const r = await api.post<{ created: number }>(
        "/admin/charges/generate/",
        { month },
      );
      setNote(
        r.created
          ? `${r.created}টি নতুন বিল তৈরি হয়েছে।`
          : "এই মাসের সব বিল আগেই তৈরি আছে।",
      );
      await list.reload();
    } catch (err) {
      setMessage(errorText(err));
    }
  }

  return (
    <section className={p.panel}>
      <h2 className={p.panelTitle}>মাসিক ভাড়ার বিল</h2>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "flex-end",
        }}
      >
        <Field label="মাস">
          <input
            type="month"
            value={month}
            onChange={(e) => e.target.value && setMonth(e.target.value)}
          />
        </Field>
        <button
          type="button"
          className={p.button}
          onClick={() => void generate()}
        >
          এই মাসের বিল তৈরি করুন
        </button>
      </div>
      <Message text={message} />
      {note && <p className={p.success}>{note}</p>}
      {list.error ? (
        <LoadError onRetry={list.reload} />
      ) : list.items.length === 0 ? (
        list.loading ? (
          <Loading />
        ) : (
          <p className={p.empty}>এই মাসের কোনো বিল নেই। উপরের বাটনে চাপুন।</p>
        )
      ) : (
        <ul>
          {list.items.map((c) => {
            const [label, tone] = chargeStatus[c.status] ?? [
              c.status,
              "neutral",
            ];
            return (
              <li key={c.id} className={p.listItem}>
                <div className={p.itemHead}>
                  <div>
                    <p className={p.itemTitle}>{c.resident.name}</p>
                    <p className={p.itemMeta}>
                      {c.target} · {formatMonth(c.period)} · শেষ তারিখ{" "}
                      {formatDate(c.due_date)}
                    </p>
                  </div>
                  <Pill tone={tone}>{label}</Pill>
                </div>
                <div style={{ marginTop: 8 }}>
                  <BillBreakdown
                    total={c.amount}
                    extraTotal={c.extra_bills_amount}
                    extras={c.extra_bills_detail}
                    advanceCovered={c.advance_covered}
                  />
                </div>
                <p className={p.itemBody}>
                  বিল {formatMoney(c.amount)} · পরিশোধ{" "}
                  {formatMoney(c.paid_amount)} · বাকি{" "}
                  <strong>{formatMoney(c.balance)}</strong>
                </p>
                <PayForm charge={c} onPaid={list.reload} />
              </li>
            );
          })}
        </ul>
      )}
      <MoreButton
        hasNext={list.hasNext}
        loading={list.loading}
        onClick={list.loadMore}
      />
    </section>
  );
}

export function PaymentsAdminPage() {
  const [view, setView] = useState("payments");
  return (
    <div className={p.stack}>
      <StatusTabs
        value={view}
        onChange={setView}
        options={[
          ["payments", "কাস্টমার পেমেন্ট"],
          ["bills", "মাসিক বিল"],
        ]}
      />
      {view === "payments" ? <CustomerPayments /> : <Bills />}
    </div>
  );
}
