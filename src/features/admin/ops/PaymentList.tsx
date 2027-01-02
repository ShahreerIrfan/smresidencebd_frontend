"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, ChevronDown, Copy, Plus, X } from "lucide-react";
import { formatDate, formatMoney, formatMonth, toBn } from "@/lib/format";
import { api } from "@/lib/auth/client";
import { Loading, LoadError, MoreButton } from "../../dashboard/pages/Ui";
import { usePaged } from "../../dashboard/pages/usePaged";
import { errorText } from "../adminApi";
import { AddPaymentDialog } from "./AddPaymentDialog";
import { BillBreakdown } from "./BillBreakdown";
import { paymentMethods, paymentStatus } from "./labels";
import s from "./PaymentList.module.css";
import { Message } from "./StatusTabs";
import type { AdminPayment, PaymentSummary } from "./types";

const FILTERS = ["", "PENDING", "CONFIRMED", "REJECTED"] as const;
type Filter = (typeof FILTERS)[number];
type Action = "confirm" | "reject";

function Actions({
  payment,
  busy,
  onAct,
}: {
  payment: AdminPayment;
  busy: boolean;
  onAct: (action: Action) => void;
}) {
  return (
    <>
      {payment.status !== "CONFIRMED" && (
        <button
          type="button"
          className={`${s.icon} ${s.yes}`}
          disabled={busy}
          onClick={() => onAct("confirm")}
          title="নিশ্চিত করুন"
          aria-label={`${payment.resident.name}-এর পেমেন্ট নিশ্চিত করুন`}
        >
          <Check size={17} />
        </button>
      )}
      {payment.status !== "REJECTED" && (
        <button
          type="button"
          className={`${s.icon} ${s.no}`}
          disabled={busy}
          onClick={() => onAct("reject")}
          title="বাতিল করুন"
          aria-label={`${payment.resident.name}-এর পেমেন্ট বাতিল করুন`}
        >
          <X size={17} />
        </button>
      )}
    </>
  );
}

function Row({
  payment: x,
  busy,
  onAct,
}: {
  payment: AdminPayment;
  busy: boolean;
  onAct: (action: Action) => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const method = paymentMethods[x.method] ?? x.method;

  async function copy() {
    try {
      await navigator.clipboard.writeText(x.transaction_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked; the ID is still selectable on screen.
    }
  }

  return (
    <li className={`${s.item} ${s[x.status]}`}>
      <div className={s.row}>
        <div className={s.who}>
          <span className={s.avatar} aria-hidden="true">
            {x.resident.name.trim().charAt(0).toUpperCase()}
          </span>
          <div className={s.lines}>
            <p className={s.name}>
              {x.resident.name}
              {x.by_admin && <span className={s.office}>অফিস</span>}
            </p>
            <p className={s.sub}>
              {[x.target, x.resident.mobile].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>

        <div className={`${s.lines} ${s.pay}`}>
          <p className={s.sub}>
            <span className={`${s.method} ${s[`m${x.method}`] ?? ""}`}>
              {method}
            </span>
            {x.transaction_id && (
              <button
                type="button"
                className={s.copy}
                onClick={() => void copy()}
                aria-label={`ট্রানজেকশন আইডি ${x.transaction_id} কপি করুন`}
              >
                <code>{x.transaction_id}</code>
                {copied ? <Check size={12} /> : <Copy size={12} />}
              </button>
            )}
          </p>
          <p className={s.sub}>
            {formatMonth(x.period)} · {formatDate(x.paid_at)}
          </p>
        </div>

        <p className={s.amount}>{formatMoney(x.amount)}</p>
        <span className={s.status}>
          {paymentStatus[x.status]?.[0] ?? x.status}
        </span>
        <div className={s.actions}>
          <Actions payment={x} busy={busy} onAct={onAct} />
        </div>
        <button
          type="button"
          className={s.icon}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="বিলের বিস্তারিত"
          title="বিলের বিস্তারিত"
        >
          <ChevronDown size={18} className={open ? s.flip : undefined} />
        </button>
      </div>

      {open && (
        <div className={s.detail}>
          <BillBreakdown
            total={x.bill.amount}
            extraTotal={x.bill.extra_bills_amount}
            extras={x.bill.extra_bills_detail}
            advanceCovered={x.bill.advance_covered}
          />
          <div className={s.info}>
            <p>
              {Number(x.bill.balance) > 0
                ? `এই বিলে এখনো বাকি ${formatMoney(x.bill.balance)}`
                : "এই বিলে কোনো বাকি নেই"}
            </p>
            {/* repeated here for narrow screens, where the row hides them */}
            <p className={s.narrow}>
              {method}
              {x.transaction_id ? ` · ${x.transaction_id}` : ""} ·{" "}
              {formatDate(x.paid_at)}
            </p>
            {x.note && <p>নোট: {x.note}</p>}
            <div className={`${s.narrow} ${s.narrowActions}`}>
              <Actions payment={x} busy={busy} onAct={onAct} />
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

export function PaymentList() {
  const [status, setStatus] = useState<Filter>("");
  const list = usePaged<AdminPayment>(
    `/admin/payments/${status ? `?status=${status}` : ""}`,
  );
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  const loadSummary = useCallback(async () => {
    try {
      setSummary(await api.get<PaymentSummary>("/admin/payments/summary/"));
    } catch {
      // The list shows its own error; the counts just stay blank.
      setSummary(null);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSummary();
  }, [loadSummary]);

  const refresh = () => Promise.all([list.reload(), loadSummary()]);

  async function act(payment: AdminPayment, action: Action) {
    if (
      action === "reject" &&
      !window.confirm(
        `${payment.resident.name}-এর ${formatMoney(payment.amount)} পেমেন্টটি বাতিল করবেন?`,
      )
    )
      return;
    setMessage(null);
    setBusyId(payment.id);
    try {
      await api.post(`/admin/payments/${payment.id}/${action}/`);
      // Reload so the row moves between filters and page offsets stay right.
      await refresh();
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setBusyId(null);
    }
  }

  const stat = (key: Filter) => {
    if (!summary) return null;
    const rows = key ? [summary[key]] : Object.values(summary);
    return {
      count: rows.reduce((n, r) => n + r.count, 0),
      total: rows.reduce((n, r) => n + Number(r.total), 0),
    };
  };

  return (
    <section className={s.wrap}>
      <div className={s.toolbar}>
        <div className={s.filters} role="group" aria-label="স্ট্যাটাস অনুযায়ী">
          {FILTERS.map((key) => {
            const data = stat(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={key === status}
                className={`${s.filter} ${s[key || "ALL"]}`}
                title={data ? formatMoney(data.total) : undefined}
                onClick={() => setStatus(key)}
              >
                {key ? paymentStatus[key][0] : "সব"}
                {data && <span>{toBn(data.count)}</span>}
              </button>
            );
          })}
        </div>
        <button type="button" className={s.add} onClick={() => setAdding(true)}>
          <Plus size={18} /> কাস্টম বিল যোগ করুন
        </button>
      </div>
      {stat(status) && (
        <p className={s.totalLine}>
          মোট: <strong>{formatMoney(stat(status)!.total)}</strong>
        </p>
      )}

      <Message text={message} />
      <div className={s.card}>
        {list.error ? (
          <LoadError onRetry={list.reload} />
        ) : list.items.length === 0 ? (
          list.loading ? (
            <Loading />
          ) : (
            <p className={s.empty}>কোনো পেমেন্ট নেই।</p>
          )
        ) : (
          <ul>
            {list.items.map((x) => (
              <Row
                key={x.id}
                payment={x}
                busy={busyId !== null}
                onAct={(action) => void act(x, action)}
              />
            ))}
          </ul>
        )}
      </div>
      <MoreButton
        hasNext={list.hasNext}
        loading={list.loading}
        onClick={list.loadMore}
      />

      {adding && (
        <AddPaymentDialog
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            void refresh();
          }}
        />
      )}
    </section>
  );
}
