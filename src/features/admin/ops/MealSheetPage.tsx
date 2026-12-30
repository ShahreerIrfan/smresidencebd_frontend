"use client";

import Link from "next/link";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Save,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { formatMoney, toBn } from "@/lib/format";
import { api } from "@/lib/auth/client";
import p from "../../dashboard/pages/pages.module.css";
import { Loading, LoadError } from "../../dashboard/pages/Ui";
import { errorText, useApi } from "../adminApi";
import s from "../admin.module.css";
import type { MealSheet } from "./types";

function currentMonthStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function cellToneClass(val: number | undefined): string {
  if (val === undefined) return "";
  if (val === 0) return s.mealVal0;
  if (val === 1) return s.mealVal1;
  if (val === 2) return s.mealVal2;
  return s.mealVal3;
}

function MealCell({
  value,
  label,
  onSave,
}: {
  value: number | undefined;
  label: string;
  onSave: (nextVal: number | null) => void;
}) {
  const initial = value === undefined ? "" : String(value);
  const [text, setText] = useState(initial);

  function commit() {
    if (text === initial) return;
    if (text.trim() === "") {
      onSave(null);
      return;
    }
    const n = Number(text);
    if (!Number.isInteger(n) || n < 0 || n > 20) {
      setText(initial);
      return;
    }
    onSave(n);
  }

  return (
    <input
      type="number"
      min={0}
      max={20}
      aria-label={label}
      className={`${s.mealCellInput} ${cellToneClass(value)}`}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          (e.currentTarget as HTMLInputElement).blur();
        }
      }}
    />
  );
}

export function MealSheetPage({ id }: { id: number }) {
  const [month, setMonth] = useState(currentMonthStr);
  const sheet = useApi<MealSheet>(
    `/admin/meals/hostels/${id}/?month=${encodeURIComponent(month)}`,
  );
  const [override, setOverride] = useState<{
    month: string;
    data: MealSheet;
  } | null>(null);
  const [priceDraft, setPriceDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const data =
    override && override.month === month ? override.data : sheet.data;

  const reloadSheet = sheet.reload;
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        setOverride(null);
        void reloadSheet();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reloadSheet]);

  if (sheet.error) return <LoadError onRetry={() => void sheet.reload()} />;
  if (!data) return <Loading />;

  const hostelTitle =
    data.hostel.hostel_name || `ফ্ল্যাট ${data.hostel.unit_number}`;
  const priceNum = Number(data.meal_price) || 0;
  const priceValue = priceDraft ?? String(priceNum);

  function changeMonth(next: string) {
    setMonth(next);
    setPriceDraft(null);
    setNotice(null);
    setError(null);
  }

  async function savePrice(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.patch<MealSheet>(
        `/admin/meals/hostels/${id}/`,
        {
          month,
          meal_price: priceValue || "0",
        },
      );
      setOverride({ month, data: updated });
      setPriceDraft(null);
      setNotice("প্রতি মিলের দাম সংরক্ষিত হয়েছে।");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  async function saveCell(
    residentId: number,
    dateStr: string,
    count: number | null,
  ) {
    setError(null);
    setNotice(null);
    try {
      const updated = await api.patch<MealSheet>(
        `/admin/meals/hostels/${id}/`,
        {
          month,
          entries: [{ resident_id: residentId, date: dateStr, count }],
        },
      );
      setOverride({ month, data: updated });
    } catch (err) {
      setError(errorText(err));
      void sheet.reload();
    }
  }

  const memberTotals = data.members.map((m) => {
    const map = data.entries[String(m.id)] ?? {};
    return data.dates.reduce((sum, d) => sum + (map[d] ?? 0), 0);
  });
  const grandTotalMeals = memberTotals.reduce((a, b) => a + b, 0);

  return (
    <div className={p.stack}>
      <nav className={s.breadcrumb} aria-label="ব্রেডক্রাম্ব">
        <Link href="/admin/meal-management">মিল ম্যানেজমেন্ট</Link>
        <ChevronRight size={15} aria-hidden />
        <span>{hostelTitle}</span>
      </nav>

      <section className={s.buildingHero}>
        <div className={s.heroInfo}>
          <div className={s.heroTitleRow}>
            <h2 className={s.heroTitle}>{hostelTitle}</h2>
          </div>
          <p className={s.heroAddress}>
            <Building2 size={15} aria-hidden />
            <span>
              {data.hostel.building_name}
              {data.hostel.block ? ` · ব্লক ${data.hostel.block}` : ""} · ফ্ল্যাট{" "}
              {data.hostel.unit_number} · {toBn(data.hostel.floor)} তলা
            </span>
          </p>
        </div>

        <div className={s.mealControls}>
          <div className={s.monthNav}>
            <button
              type="button"
              className={s.editButton}
              aria-label="আগের মাস"
              onClick={() => changeMonth(shiftMonth(month, -1))}
            >
              <ChevronLeft size={16} aria-hidden />
            </button>
            <input
              type="month"
              aria-label="মাস নির্বাচন"
              className={s.statusSelect}
              value={month}
              onChange={(e) => {
                if (e.target.value) changeMonth(e.target.value);
              }}
            />
            <button
              type="button"
              className={s.editButton}
              aria-label="পরের মাস"
              onClick={() => changeMonth(shiftMonth(month, 1))}
            >
              <ChevronRight size={16} aria-hidden />
            </button>
          </div>

          <form onSubmit={savePrice} className={s.mealPriceForm}>
            <label className={s.rentLabel}>
              প্রতি মিলের দাম (৳)
              <input
                type="number"
                min={0}
                step="0.01"
                className={s.rentInput}
                value={priceValue}
                onChange={(e) => setPriceDraft(e.target.value)}
              />
            </label>
            <button type="submit" className={p.button} disabled={saving}>
              <Save size={15} aria-hidden />
              {saving ? "সংরক্ষণ…" : "সংরক্ষণ"}
            </button>
          </form>
          <button
            type="button"
            className={s.editButton}
            title="সর্বশেষ মিল ডেটা আনুন"
            onClick={() => {
              setOverride(null);
              void sheet.reload();
            }}
          >
            <RefreshCw size={15} aria-hidden />
            রিফ্রেশ
          </button>
        </div>
      </section>

      {error && (
        <p className={p.formError} role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className={p.success} role="status">
          {notice}
        </p>
      )}

      <div className={s.kpiGrid}>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>যুক্ত মেম্বার</span>
          <strong className={s.kpiValue}>{toBn(data.members.length)}</strong>
        </div>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>প্রতি মিলের দাম</span>
          <strong className={s.kpiValue}>{formatMoney(priceNum)}</strong>
        </div>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>মাসের মোট মিল</span>
          <strong className={s.kpiValue}>{toBn(grandTotalMeals)}</strong>
        </div>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>মোট মিল বিল</span>
          <strong className={s.kpiValue}>
            {formatMoney(grandTotalMeals * priceNum)}
          </strong>
        </div>
      </div>

      <section className={p.panel}>
        {data.members.length === 0 ? (
          <p className={p.empty}>
            এই হোস্টেলে এখনো কোনো ভাড়াটিয়া (মেম্বার) যুক্ত নেই। বিল্ডিং ও
            আবাসন থেকে সিটে কাস্টমার যোগ করলে এখানে মেম্বার কলাম দেখা যাবে।
          </p>
        ) : (
          <div className={s.mealSheetWrap}>
            <table className={s.mealTable}>
              <thead>
                <tr>
                  <th className={s.mealDateCol}>Date</th>
                  {data.members.map((m) => (
                    <th key={m.id} title={m.seat_label || m.name}>
                      <div>{m.name}</div>
                      {m.seat_label && (
                        <small className={s.mealSeatSub}>{m.seat_label}</small>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.dates.map((d) => (
                  <tr key={d}>
                    <td className={s.mealDateCol}>{d}</td>
                    {data.members.map((m) => {
                      const val = data.entries[String(m.id)]?.[d];
                      return (
                        <td key={m.id}>
                          <MealCell
                            key={`${m.id}-${d}-${val ?? "empty"}`}
                            value={val}
                            label={`${d} - ${m.name}`}
                            onSave={(nextVal) => void saveCell(m.id, d, nextVal)}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className={s.mealSummaryRow}>
                  <td className={s.mealDateCol}>মোট মিল</td>
                  {memberTotals.map((total, idx) => (
                    <td key={data.members[idx].id}>{toBn(total)}</td>
                  ))}
                </tr>
                <tr className={s.mealSummaryRow}>
                  <td className={s.mealDateCol}>মোট বিল (৳)</td>
                  {memberTotals.map((total, idx) => (
                    <td key={data.members[idx].id}>
                      {formatMoney(total * priceNum)}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
