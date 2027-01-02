"use client";

import { Plus, Trash2 } from "lucide-react";
import s from "./admin.module.css";
import type { ExtraBill } from "./types";

const PRESETS = [
  "কারেন্ট বিল",
  "পানি বিল",
  "গ্যাস বিল",
  "ইন্টারনেট বিল",
  "সার্ভিস চার্জ",
  "অন্যান্য বিল",
];

export function ExtraBillsEditor({
  bills,
  onChange,
}: {
  bills: ExtraBill[];
  onChange: (next: ExtraBill[]) => void;
}) {
  function addBill(name = "") {
    onChange([...bills, { name, amount: "" }]);
  }

  function update(idx: number, patch: Partial<ExtraBill>) {
    onChange(bills.map((b, i) => (i === idx ? { ...b, ...patch } : b)));
  }

  function remove(idx: number) {
    onChange(bills.filter((_, i) => i !== idx));
  }

  return (
    <div className={s.billsBox}>
      <div className={s.billsHead}>
        <strong>অতিরিক্ত বিল (ঐচ্ছিক)</strong>
        <div className={s.billPresets}>
          {PRESETS.map((label) => (
            <button
              key={label}
              type="button"
              className={s.billPresetBtn}
              onClick={() => addBill(label === "অন্যান্য বিল" ? "" : label)}
            >
              <Plus size={12} aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </div>

      {bills.length === 0 ? (
        <p className={s.billsEmpty}>
          কোনো অতিরিক্ত বিল যোগ করা হয়নি (বিল ছাড়াও ভাড়া দেওয়া যাবে)।
        </p>
      ) : (
        <div className={s.billsList}>
          {bills.map((bill, idx) => (
            <div key={idx} className={s.billRow}>
              <input
                type="text"
                placeholder="বিলের নাম (যেমন: কারেন্ট বিল)"
                value={bill.name}
                required
                onChange={(e) => update(idx, { name: e.target.value })}
              />
              <input
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                placeholder="টাকা (৳)"
                value={bill.amount}
                required
                onChange={(e) => update(idx, { amount: e.target.value })}
              />
              <button
                type="button"
                className={s.iconDeleteBtn}
                aria-label="বিল মুছুন"
                onClick={() => remove(idx)}
              >
                <Trash2 size={14} aria-hidden />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
