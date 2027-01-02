"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { api } from "@/lib/auth/client";
import p from "../../dashboard/pages/pages.module.css";
import { Field } from "../../dashboard/pages/Ui";
import { errorText, orNull, useApi } from "../adminApi";
import d from "../ops/AddPaymentDialog.module.css";
import { paymentMethods } from "../ops/labels";
import { Message } from "../ops/StatusTabs";
import type { Building } from "../types";
import { categories, type Entry, type Kind } from "./finance.data";

function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(
    new Date(),
  );
}

export function EntryDialog({
  kind,
  entry,
  onClose,
  onSaved,
}: {
  kind: Kind;
  /** Set when editing an existing entry. */
  entry: Entry | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const buildings = useApi<{ results: Building[] } | Building[]>(
    "/admin/buildings/?page_size=100",
  );
  const rows = Array.isArray(buildings.data)
    ? buildings.data
    : (buildings.data?.results ?? []);

  const [category, setCategory] = useState(
    entry?.category ?? Object.keys(categories[kind])[0],
  );
  const [amount, setAmount] = useState(
    entry ? String(Number(entry.amount)) : "",
  );
  const [date, setDate] = useState(entry?.date ?? today());
  const [method, setMethod] = useState(entry?.method ?? "CASH");
  const [building, setBuilding] = useState(String(entry?.building ?? ""));
  const [note, setNote] = useState(entry?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const body = {
      kind,
      category,
      amount,
      date,
      method,
      building: orNull(building),
      note: note.trim(),
    };
    try {
      if (entry) await api.patch(`/admin/entries/${entry.id}/`, body);
      else await api.post("/admin/entries/", body);
      onSaved();
    } catch (err) {
      setMessage(errorText(err));
      setBusy(false);
    }
  }

  const title = `${kind === "EXPENSE" ? "খরচ" : "অন্য আয়"} ${entry ? "সম্পাদনা" : "যোগ করুন"}`;

  return (
    <dialog
      ref={ref}
      className={d.dialog}
      onClose={onClose}
      aria-labelledby="entry-title"
    >
      <div className={d.head}>
        <h2 id="entry-title">{title}</h2>
        <button type="button" onClick={onClose} aria-label="বন্ধ করুন">
          <X size={20} />
        </button>
      </div>
      <form onSubmit={submit} className={`${p.form} ${d.body}`}>
        <Field label="খাত">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {Object.entries(categories[kind]).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <div className={p.grid2}>
          <Field label="পরিমাণ (৳)">
            <input
              type="number"
              min="0.01"
              step="0.01"
              autoFocus
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </Field>
          <Field label="তারিখ">
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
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
          <Field label="বিল্ডিং (ঐচ্ছিক)">
            <select
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
            >
              <option value="">সব / সাধারণ</option>
              {rows.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="নোট (ঐচ্ছিক)">
          <input
            maxLength={255}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
        <Message text={message} />
        <button className={p.button} disabled={busy}>
          {busy ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
        </button>
      </form>
    </dialog>
  );
}
