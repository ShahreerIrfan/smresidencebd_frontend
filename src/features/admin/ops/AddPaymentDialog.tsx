"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { formatMoney, formatMonth } from "@/lib/format";
import { api } from "@/lib/auth/client";
import p from "../../dashboard/pages/pages.module.css";
import { Field, Loading } from "../../dashboard/pages/Ui";
import { errorText } from "../adminApi";
import s from "./AddPaymentDialog.module.css";
import { BillBreakdown } from "./BillBreakdown";
import { paymentMethods } from "./labels";
import { Message } from "./StatusTabs";
import type { Resident, ResidentDues } from "./types";

function CustomerSearch({ onPick }: { onPick: (r: Resident) => void }) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ q: string; rows: Resident[] } | null>(
    null,
  );
  const [message, setMessage] = useState<string | null>(null);
  const q = query.trim();

  useEffect(() => {
    let stale = false;
    const timer = setTimeout(async () => {
      try {
        const data = await api.get<{ results: Resident[] }>(
          `/admin/residents/?q=${encodeURIComponent(q)}`,
        );
        if (stale) return;
        setMessage(null);
        setFound({ q, rows: data.results });
      } catch (err) {
        if (!stale) setMessage(errorText(err));
      }
    }, 250);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [q]);

  return (
    <div>
      <div className={s.search}>
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="নাম, ইমেইল বা ফোন দিয়ে খুঁজুন…"
          aria-label="কাস্টমার খুঁজুন"
        />
      </div>
      <Message text={message} />
      {found?.q !== q ? (
        !message && <Loading />
      ) : found.rows.length === 0 ? (
        <p className={p.empty}>কোনো কাস্টমার পাওয়া যায়নি।</p>
      ) : (
        <ul className={s.results}>
          {found.rows.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => onPick(r)}>
                <strong>{r.full_name || r.email}</strong>
                <span>{[r.mobile, r.email].filter(Boolean).join(" · ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DuesForm({
  resident,
  onSaved,
}: {
  resident: Resident;
  onSaved: () => void;
}) {
  const [dues, setDues] = useState<ResidentDues | null>(null);
  const [chargeId, setChargeId] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("CASH");
  const [txn, setTxn] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let stale = false;
    api
      .get<ResidentDues>(`/admin/residents/${resident.id}/dues/`)
      .then((d) => {
        if (stale) return;
        setDues(d);
        const first =
          d.charges.find((c) => c.period === d.current_period) ?? d.charges[0];
        if (first) {
          setChargeId(first.id);
          setAmount(String(Number(first.balance)));
        }
      })
      .catch((err) => {
        if (!stale) setMessage(errorText(err));
      });
    return () => {
      stale = true;
    };
  }, [resident.id]);

  if (!dues) return message ? <Message text={message} /> : <Loading />;

  const charge = dues.charges.find((c) => c.id === chargeId);
  const current = dues.charges.find((c) => c.period === dues.current_period);
  const totalDue = dues.charges.reduce((n, c) => n + Number(c.balance), 0);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!charge) return;
    setBusy(true);
    setMessage(null);
    try {
      await api.post("/admin/payments/", {
        charge: charge.id,
        amount,
        method,
        transaction_id: txn.trim(),
        note: note.trim(),
      });
      onSaved();
    } catch (err) {
      setMessage(errorText(err));
      setBusy(false);
    }
  }

  return (
    <>
      <div className={s.due}>
        <div>
          <span>এই মাসের বাকি</span>
          <strong>{formatMoney(current?.balance ?? 0)}</strong>
        </div>
        <div>
          <span>সব মিলিয়ে বাকি</span>
          <strong>{formatMoney(totalDue)}</strong>
        </div>
      </div>
      {Number(dues.pending_amount) > 0 && (
        <p className={s.warn}>
          এই কাস্টমারের {formatMoney(dues.pending_amount)} পেমেন্ট যাচাই বাকি আছে।
          একই টাকা দুবার যোগ করবেন না।
        </p>
      )}
      {!charge ? (
        <p className={p.empty}>এই কাস্টমারের কোনো বাকি বিল নেই।</p>
      ) : (
        <form onSubmit={submit} className={p.form}>
          <Field label="কোন মাসের বিল">
            <select
              value={charge.id}
              onChange={(e) => {
                const next = dues.charges.find(
                  (c) => c.id === Number(e.target.value),
                )!;
                setChargeId(next.id);
                setAmount(String(Number(next.balance)));
              }}
            >
              {dues.charges.map((c) => (
                <option key={c.id} value={c.id}>
                  {formatMonth(c.period)} — {c.target} — বাকি{" "}
                  {formatMoney(c.balance)}
                </option>
              ))}
            </select>
          </Field>
          <BillBreakdown
            total={charge.amount}
            extraTotal={charge.extra_bills_amount}
            extras={charge.extra_bills_detail}
            advanceCovered={charge.advance_covered}
          />
          <div className={p.grid2}>
            <Field label="পরিমাণ (৳)">
              <input
                type="number"
                min="0.01"
                step="0.01"
                max={charge.balance}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </Field>
            <Field label="মাধ্যম">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                {Object.entries(paymentMethods).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          {method !== "CASH" && (
            <Field label="ট্রানজেকশন আইডি (ঐচ্ছিক)">
              <input value={txn} onChange={(e) => setTxn(e.target.value)} />
            </Field>
          )}
          <Field label="নোট (ঐচ্ছিক)">
            <input
              value={note}
              maxLength={255}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>
          <Message text={message} />
          <button className={p.button} disabled={busy}>
            {busy ? "সংরক্ষণ হচ্ছে…" : "পেমেন্ট যোগ করুন"}
          </button>
        </form>
      )}
    </>
  );
}

export function AddPaymentDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [resident, setResident] = useState<Resident | null>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      onClose={onClose}
      aria-labelledby="add-payment-title"
    >
      <div className={s.head}>
        <h2 id="add-payment-title">কাস্টম বিল যোগ করুন</h2>
        <button type="button" onClick={onClose} aria-label="বন্ধ করুন">
          <X size={20} />
        </button>
      </div>
      <div className={s.body}>
        {resident ? (
          <>
            <div className={s.picked}>
              <div>
                <strong>{resident.full_name || resident.email}</strong>
                <span>
                  {[resident.mobile, resident.email]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </div>
              <button type="button" onClick={() => setResident(null)}>
                পরিবর্তন
              </button>
            </div>
            <DuesForm key={resident.id} resident={resident} onSaved={onSaved} />
          </>
        ) : (
          <CustomerSearch onPick={setResident} />
        )}
      </div>
    </dialog>
  );
}
