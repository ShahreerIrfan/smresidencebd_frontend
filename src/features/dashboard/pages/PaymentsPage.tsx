"use client";

import { useState, type FormEvent } from "react";
import { fieldErrors, generalError } from "@/lib/api-errors";
import { api } from "@/lib/auth/client";
import { formatDate, formatMoney, formatMonth } from "@/lib/format";
import type { Charge, Payment } from "./api-types";
import {
  chargeStatus,
  chargeTone,
  paymentMethod,
  paymentStatus,
  paymentTone,
} from "./labels";
import s from "./pages.module.css";
import { Field, Loading, LoadError, MoreButton, Pill } from "./Ui";
import { usePaged } from "./usePaged";

export function PaymentsPage() {
  const charges = usePaged<Charge>("/me/charges/");
  const payments = usePaged<Payment>("/me/payments/");
  const [paying, setPaying] = useState<Charge | null>(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("BKASH");
  const [txn, setTxn] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  function startPay(c: Charge) {
    setPaying(c);
    setAmount(c.balance);
    setMethod("BKASH");
    setTxn("");
    setNote("");
    setErrors({});
    setGeneral(null);
    setDone(null);
  }

  async function submitPay(e: FormEvent) {
    e.preventDefault();
    if (!paying) return;
    setBusy(true);
    setErrors({});
    setGeneral(null);
    setDone(null);
    try {
      const created = await api.post<Payment>("/me/payments/", {
        charge: paying.id,
        amount,
        method,
        transaction_id: txn.trim(),
        note: note.trim(),
      });
      payments.setItems((prev) => [created, ...prev]);
      setPaying(null);
      setDone(
        "পেমেন্ট অনুরোধ জমা হয়েছে। অ্যাডমিন যাচাই করে অনুমোদন করলে বকেয়া সমন্বয় হবে।",
      );
    } catch (err) {
      setErrors(fieldErrors(err));
      setGeneral(generalError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={s.stack}>
      <section className={s.panel} aria-labelledby="charges-title">
        <h2 id="charges-title" className={s.panelTitle}>
          মাসিক ভাড়ার বিল
        </h2>
        <p className={s.note}>
          প্রতি মাসের ১০ তারিখের মধ্যে সিট/ফ্ল্যাটের ভাড়া ও অন্যান্য বিল পরিশোধ
          করতে হবে।
        </p>
        {done && (
          <p className={s.success} role="status">
            {done}
          </p>
        )}
        {charges.error ? (
          <LoadError onRetry={charges.reload} />
        ) : charges.items.length === 0 ? (
          charges.loading ? (
            <Loading />
          ) : (
            <p className={s.empty}>এখনো কোনো বিল তৈরি হয়নি।</p>
          )
        ) : (
          <table className={s.table}>
            <thead>
              <tr>
                <th>মাস</th>
                <th className={s.num}>পরিমাণ</th>
                <th className={s.num}>পরিশোধিত</th>
                <th className={s.num}>বাকি</th>
                <th>শেষ তারিখ</th>
                <th>অবস্থা</th>
                <th>পরিশোধ</th>
              </tr>
            </thead>
            <tbody>
              {charges.items.map((c) => (
                <tr key={c.id}>
                  <td data-label="মাস">
                    <div>{formatMonth(c.period)}</div>
                    {c.advance_covered && (
                      <small className={s.muted}>
                        অ্যাডভান্স সমন্বিত (মূল ভাড়া ৳০)
                      </small>
                    )}
                  </td>
                  <td data-label="পরিমাণ" className={s.num}>
                    <div>{formatMoney(c.amount)}</div>
                    {(c.extra_bills_detail ?? []).length > 0 && (
                      <small className={s.muted}>
                        {(c.extra_bills_detail ?? [])
                          .map((b) => `${b.name}: ${formatMoney(b.amount)}`)
                          .join(" · ")}
                      </small>
                    )}
                  </td>
                  <td data-label="পরিশোধিত" className={s.num}>
                    {formatMoney(c.paid_amount)}
                  </td>
                  <td data-label="বাকি" className={s.num}>
                    {formatMoney(c.balance)}
                  </td>
                  <td data-label="শেষ তারিখ">{formatDate(c.due_date)}</td>
                  <td data-label="অবস্থা">
                    <Pill tone={chargeTone[c.status]}>
                      {chargeStatus[c.status] ?? c.status}
                    </Pill>
                  </td>
                  <td data-label="পরিশোধ">
                    {Number(c.balance) > 0 ? (
                      <button
                        type="button"
                        className={s.button}
                        style={{ minHeight: 34, padding: "0 14px", fontSize: 14 }}
                        onClick={() => startPay(c)}
                      >
                        পে বিল
                      </button>
                    ) : (
                      <span className={s.muted}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {paying && (
          <form
            onSubmit={submitPay}
            className={s.form}
            style={{
              marginTop: 18,
              paddingTop: 18,
              borderTop: "1px dashed rgba(13, 36, 25, 0.2)",
            }}
          >
            <h3 className={s.panelTitle} style={{ fontSize: 18 }}>
              পে বিল — {formatMonth(paying.period)} (বাকি{" "}
              {formatMoney(paying.balance)})
            </h3>
            {general && (
              <p className={s.formError} role="alert">
                {errors.non_field_errors ?? general}
              </p>
            )}
            <div className={s.grid2}>
              <Field label="পরিমাণ (৳)" error={errors.amount}>
                <input
                  inputMode="decimal"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </Field>
              <Field label="পেমেন্ট মাধ্যম" error={errors.method}>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                >
                  <option value="BKASH">বিকাশ (bKash)</option>
                  <option value="NAGAD">নগদ (Nagad)</option>
                  <option value="CASH">ক্যাশ (Cash)</option>
                  <option value="BANK">ব্যাংক ট্রান্সফার</option>
                  <option value="OTHER">অন্যান্য</option>
                </select>
              </Field>
              <Field
                label={
                  method === "BKASH" || method === "NAGAD"
                    ? "ট্রানজেকশন আইডি"
                    : "ট্রানজেকশন / রেফারেন্স আইডি (ঐচ্ছিক)"
                }
                error={errors.transaction_id}
              >
                <input
                  required={method === "BKASH" || method === "NAGAD"}
                  placeholder="যেমন: 9A7B6C5D4E"
                  value={txn}
                  onChange={(e) => setTxn(e.target.value)}
                />
              </Field>
              <Field label="মন্তব্য (ঐচ্ছিক)" error={errors.note}>
                <input
                  placeholder="যেমন: রকেট বা ব্যক্তিগত নোট"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </Field>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" className={s.button} disabled={busy}>
                {busy ? "জমা হচ্ছে…" : "পেমেন্ট জমা দিন"}
              </button>
              <button
                type="button"
                className={s.ghost}
                disabled={busy}
                onClick={() => setPaying(null)}
              >
                বাতিল
              </button>
            </div>
          </form>
        )}
        <MoreButton
          hasNext={charges.hasNext}
          loading={charges.loading}
          onClick={charges.loadMore}
        />
      </section>

      <section className={s.panel} aria-labelledby="payments-title">
        <h2 id="payments-title" className={s.panelTitle}>
          পেমেন্ট ইতিহাস
        </h2>
        {payments.error ? (
          <LoadError onRetry={payments.reload} />
        ) : payments.items.length === 0 ? (
          payments.loading ? (
            <Loading />
          ) : (
            <p className={s.empty}>এখনো কোনো পেমেন্ট রেকর্ড নেই।</p>
          )
        ) : (
          <table className={s.table}>
            <thead>
              <tr>
                <th>তারিখ</th>
                <th>মাস</th>
                <th>মাধ্যম</th>
                <th>ট্রানজেকশন আইডি</th>
                <th className={s.num}>পরিমাণ</th>
                <th>অবস্থা</th>
              </tr>
            </thead>
            <tbody>
              {payments.items.map((p) => (
                <tr key={p.id}>
                  <td data-label="তারিখ">{formatDate(p.paid_at)}</td>
                  <td data-label="মাস">{formatMonth(p.period)}</td>
                  <td data-label="মাধ্যম">
                    {paymentMethod[p.method] ?? p.method}
                  </td>
                  <td data-label="ট্রানজেকশন আইডি">{p.transaction_id || "—"}</td>
                  <td data-label="পরিমাণ" className={s.num}>
                    {formatMoney(p.amount)}
                  </td>
                  <td data-label="অবস্থা">
                    <Pill tone={paymentTone[p.status]}>
                      {paymentStatus[p.status] ?? p.status}
                    </Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <MoreButton
          hasNext={payments.hasNext}
          loading={payments.loading}
          onClick={payments.loadMore}
        />
      </section>
    </div>
  );
}
