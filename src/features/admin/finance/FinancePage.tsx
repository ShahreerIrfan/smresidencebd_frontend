"use client";

import { useState } from "react";
import {
  Download,
  Minus,
  Pencil,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { formatDate, formatMoney, formatMonth } from "@/lib/format";
import { api } from "@/lib/auth/client";
import { Loading, LoadError } from "../../dashboard/pages/Ui";
import { errorText, useApi } from "../adminApi";
import { paymentMethods } from "../ops/labels";
import { Message } from "../ops/StatusTabs";
import { EntryDialog } from "./EntryDialog";
import { exportCsv } from "./exportCsv";
import {
  categoryLabel,
  type Entry,
  type Finance,
  type Kind,
  type Total,
} from "./finance.data";
import s from "./FinancePage.module.css";
import { TrendChart } from "./TrendChart";

/** "YYYY-MM" for this month and the 23 before it. */
function months(): string[] {
  const now = new Date();
  return Array.from({ length: 24 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
}

function Breakdown({
  title,
  rows,
  label,
  tone,
  empty,
}: {
  title: string;
  rows: Total[];
  label: (key: string) => string;
  tone: string;
  empty: string;
}) {
  const total = rows.reduce((n, r) => n + Number(r.amount), 0);
  return (
    <section className={s.panel}>
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className={s.empty}>{empty}</p>
      ) : (
        <ul className={s.breakdown}>
          {rows.map((r) => (
            <li key={r.key}>
              <div>
                <span>{label(r.key)}</span>
                <strong>{formatMoney(r.amount)}</strong>
              </div>
              <span className={s.track}>
                <i
                  className={tone}
                  style={{ width: `${(Number(r.amount) / total) * 100}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function FinancePage() {
  const [options] = useState(months);
  const [month, setMonth] = useState(options[0]);
  const { data, error, reload } = useApi<Finance>(
    `/admin/finance/?month=${month}`,
  );
  const [dialog, setDialog] = useState<{
    kind: Kind;
    entry: Entry | null;
  } | null>(null);
  const [filter, setFilter] = useState<"" | Kind>("");
  const [message, setMessage] = useState<string | null>(null);

  // While another month loads, the old one is still in `data`.
  const current = data?.month.startsWith(month) ? data : null;

  async function edit(id: number) {
    setMessage(null);
    try {
      const entry = await api.get<Entry>(`/admin/entries/${id}/`);
      setDialog({ kind: entry.kind, entry });
    } catch (err) {
      setMessage(errorText(err));
    }
  }

  async function remove(id: number, what: string) {
    if (!window.confirm(`${what} মুছে ফেলবেন?`)) return;
    setMessage(null);
    try {
      await api.delete(`/admin/entries/${id}/`);
      await reload();
    } catch (err) {
      setMessage(errorText(err));
    }
  }

  const ledger = current?.ledger.filter((r) => !filter || r.kind === filter);
  const net = Number(current?.net ?? 0);

  return (
    <div className={s.page}>
      <div className={s.toolbar}>
        <select
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          aria-label="মাস"
        >
          {options.map((m) => (
            <option key={m} value={m}>
              {formatMonth(`${m}-01`)}
            </option>
          ))}
        </select>
        <div>
          <button
            type="button"
            className={s.primary}
            onClick={() => setDialog({ kind: "EXPENSE", entry: null })}
          >
            <Minus size={17} /> খরচ যোগ করুন
          </button>
          <button
            type="button"
            className={s.secondary}
            onClick={() => setDialog({ kind: "INCOME", entry: null })}
          >
            <Plus size={17} /> অন্য আয়
          </button>
        </div>
      </div>

      <Message text={message} />
      {error ? (
        <LoadError onRetry={reload} />
      ) : !current ? (
        <Loading />
      ) : (
        <>
          <div className={s.cards}>
            <article className={s.card}>
              <span>
                <TrendingUp size={18} aria-hidden="true" /> মোট আয়
              </span>
              <strong>{formatMoney(current.income)}</strong>
              <p>
                ভাড়া {formatMoney(current.rent_income)} · অন্যান্য{" "}
                {formatMoney(current.other_income)}
              </p>
            </article>
            <article className={s.card}>
              <span>
                <TrendingDown size={18} aria-hidden="true" /> মোট খরচ
              </span>
              <strong>{formatMoney(current.expense)}</strong>
              <p>এই মাসে লেখা সব খরচ</p>
            </article>
            <article className={`${s.card} ${net < 0 ? s.loss : s.profit}`}>
              <span>{net < 0 ? "নিট ক্ষতি" : "নিট লাভ"}</span>
              <strong>{formatMoney(Math.abs(net))}</strong>
              <p>আয় থেকে খরচ বাদ দিয়ে</p>
            </article>
          </div>

          <div className={s.strip}>
            <p>
              <span>ভাড়া বাকি (সব মাস মিলিয়ে)</span>
              <strong>{formatMoney(current.outstanding)}</strong>
            </p>
            <p>
              <span>জমা থাকা সিকিউরিটি ডিপোজিট (ফেরতযোগ্য)</span>
              <strong>{formatMoney(current.deposits)}</strong>
            </p>
          </div>

          <section className={s.panel}>
            <h2>শেষ ৬ মাসের আয় ও খরচ</h2>
            <TrendChart trend={current.trend} />
          </section>

          <div className={s.columns}>
            <Breakdown
              title="খরচের খাত"
              rows={current.expense_by_category}
              label={(k) => categoryLabel("EXPENSE", k)}
              tone={s.out}
              empty="এই মাসে কোনো খরচ লেখা হয়নি।"
            />
            <Breakdown
              title="আয়ের খাত"
              rows={current.income_by_category}
              label={(k) => categoryLabel("INCOME", k)}
              tone={s.in}
              empty="এই মাসে কোনো আয় নেই।"
            />
            <Breakdown
              title="টাকা কোন মাধ্যমে এসেছে"
              rows={current.income_by_method}
              label={(k) => paymentMethods[k] ?? k}
              tone={s.in}
              empty="এই মাসে কোনো আয় নেই।"
            />
          </div>

          <section className={s.panel}>
            <div className={s.ledgerHead}>
              <h2>লেনদেনের খাতা</h2>
              <div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as "" | Kind)}
                  aria-label="ধরন"
                >
                  <option value="">আয় ও খরচ</option>
                  <option value="INCOME">শুধু আয়</option>
                  <option value="EXPENSE">শুধু খরচ</option>
                </select>
                <button
                  type="button"
                  className={s.secondary}
                  disabled={!ledger?.length}
                  onClick={() => exportCsv(month, ledger!)}
                >
                  <Download size={16} /> CSV
                </button>
              </div>
            </div>
            {!ledger?.length ? (
              <p className={s.empty}>এই মাসে কোনো লেনদেন নেই।</p>
            ) : (
              <ul className={s.ledger}>
                {ledger.map((r) => {
                  const name = categoryLabel(r.kind, r.category);
                  const manual = r.id.startsWith("e");
                  const id = Number(r.id.slice(1));
                  const detail = [r.party, r.note].filter(Boolean).join(" · ");
                  return (
                    <li key={r.id}>
                      <span className={s.date}>{formatDate(r.date)}</span>
                      <div>
                        <p>{name}</p>
                        <span title={detail}>{detail}</span>
                      </div>
                      <span className={s.method}>
                        {paymentMethods[r.method] ?? r.method}
                      </span>
                      <strong
                        className={r.kind === "INCOME" ? s.plus : s.minus}
                      >
                        {r.kind === "INCOME" ? "+" : "−"}{" "}
                        {formatMoney(r.amount)}
                      </strong>
                      <span className={s.tools}>
                        {manual && (
                          <>
                            <button
                              type="button"
                              onClick={() => void edit(id)}
                              aria-label={`${name} সম্পাদনা`}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void remove(
                                  id,
                                  `${name} (${formatMoney(r.amount)})`,
                                )
                              }
                              aria-label={`${name} মুছুন`}
                            >
                              <Trash2 size={15} />
                            </button>
                          </>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      {dialog && (
        <EntryDialog
          kind={dialog.kind}
          entry={dialog.entry}
          onClose={() => setDialog(null)}
          onSaved={() => {
            setDialog(null);
            void reload();
          }}
        />
      )}
    </div>
  );
}
