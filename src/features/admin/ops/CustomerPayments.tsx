"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { formatDate, formatMoney, formatMonth, toBn } from "@/lib/format";
import { api } from "@/lib/auth/client";
import { Loading, LoadError, MoreButton } from "../../dashboard/pages/Ui";
import { usePaged } from "../../dashboard/pages/usePaged";
import { errorText } from "../adminApi";
import { BillBreakdown } from "./BillBreakdown";
import s from "./CustomerPayments.module.css";
import { paymentMethods, paymentStatus } from "./labels";
import { Message } from "./StatusTabs";
import type { AdminPayment, PaymentSummary } from "./types";

const FILTERS = ["", "PENDING", "CONFIRMED", "REJECTED"] as const;
type Filter = (typeof FILTERS)[number];

function CopyId({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked; the ID is still selectable on screen.
    }
  }
  return (
    <button
      type="button"
      className={s.copy}
      onClick={() => void copy()}
      aria-label={`ট্রানজেকশন আইডি ${value} কপি করুন`}
    >
      <code>{value}</code>
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}

function PaymentCard({
  payment: x,
  busy,
  onAct,
}: {
  payment: AdminPayment;
  busy: boolean;
  onAct: (action: "confirm" | "reject") => void;
}) {
  const label = paymentStatus[x.status]?.[0] ?? x.status;
  return (
    <li className={`${s.card} ${s[x.status]}`}>
      <div className={s.who}>
        <span className={s.avatar} aria-hidden="true">
          {x.resident.name.trim().charAt(0).toUpperCase()}
        </span>
        <div className={s.whoText}>
          <p className={s.name}>{x.resident.name}</p>
          <p className={s.meta}>{x.target}</p>
          {x.resident.mobile && (
            <a className={s.meta} href={`tel:${x.resident.mobile}`}>
              {x.resident.mobile}
            </a>
          )}
        </div>
      </div>

      <div className={s.details}>
        <div className={s.chips}>
          <span className={`${s.method} ${s[`m${x.method}`] ?? ""}`}>
            {paymentMethods[x.method] ?? x.method}
          </span>
          {x.transaction_id && <CopyId value={x.transaction_id} />}
        </div>
        <p className={s.meta}>
          {formatMonth(x.period)}-এর বিল · জমা {formatDate(x.paid_at)}
        </p>
        {x.note && <p className={s.note}>{x.note}</p>}
      </div>

      <div className={s.money}>
        <p className={s.amount}>{formatMoney(x.amount)}</p>
        <span className={s.status}>{label}</span>
      </div>

      <div className={s.bill}>
        <BillBreakdown
          total={x.bill.amount}
          extraTotal={x.bill.extra_bills_amount}
          extras={x.bill.extra_bills_detail}
          advanceCovered={x.bill.advance_covered}
        />
        <p className={s.meta}>
          {Number(x.bill.balance) > 0
            ? `এই বিলে এখনো বাকি ${formatMoney(x.bill.balance)}`
            : "এই বিলে কোনো বাকি নেই"}
        </p>
      </div>

      <div className={s.actions}>
        {x.status !== "CONFIRMED" && (
          <button
            type="button"
            className={s.confirm}
            disabled={busy}
            onClick={() => onAct("confirm")}
          >
            <Check size={16} /> নিশ্চিত করুন
          </button>
        )}
        {x.status !== "REJECTED" && (
          <button
            type="button"
            className={s.reject}
            disabled={busy}
            onClick={() => onAct("reject")}
          >
            <X size={16} /> বাতিল করুন
          </button>
        )}
      </div>
    </li>
  );
}

export function CustomerPayments() {
  const [status, setStatus] = useState<Filter>("");
  const list = usePaged<AdminPayment>(
    `/admin/payments/?source=customer${status ? `&status=${status}` : ""}`,
  );
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadSummary = useCallback(async () => {
    try {
      setSummary(
        await api.get<PaymentSummary>(
          "/admin/payments/summary/?source=customer",
        ),
      );
    } catch {
      // The list shows its own error; the totals just stay blank.
      setSummary(null);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSummary();
  }, [loadSummary]);

  async function act(payment: AdminPayment, action: "confirm" | "reject") {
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
      await Promise.all([list.reload(), loadSummary()]);
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setBusyId(null);
    }
  }

  const stat = (key: Filter) => {
    if (!summary) return { count: null, total: null };
    const rows = key ? [summary[key]] : Object.values(summary);
    return {
      count: rows.reduce((n, r) => n + r.count, 0),
      total: rows.reduce((n, r) => n + Number(r.total), 0),
    };
  };

  return (
    <section className={s.wrap}>
      <div className={s.stats} role="group" aria-label="স্ট্যাটাস অনুযায়ী">
        {FILTERS.map((key) => {
          const { count, total } = stat(key);
          return (
            <button
              key={key}
              type="button"
              aria-pressed={key === status}
              className={`${s.stat} ${s[key || "ALL"]}`}
              onClick={() => setStatus(key)}
            >
              <span className={s.statLabel}>
                {key ? paymentStatus[key][0] : "সব পেমেন্ট"}
              </span>
              <strong>{count === null ? "–" : `${toBn(count)}টি`}</strong>
              <span className={s.statTotal}>
                {total === null ? " " : formatMoney(total)}
              </span>
            </button>
          );
        })}
      </div>

      <Message text={message} />
      {list.error ? (
        <LoadError onRetry={list.reload} />
      ) : list.items.length === 0 ? (
        list.loading ? (
          <Loading />
        ) : (
          <p className={s.empty}>কাস্টমারের জমা দেওয়া কোনো পেমেন্ট নেই।</p>
        )
      ) : (
        <ul className={s.list}>
          {list.items.map((x) => (
            <PaymentCard
              key={x.id}
              payment={x}
              busy={busyId !== null}
              onAct={(action) => void act(x, action)}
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
  );
}
