"use client";

import { Clock, Lock, Utensils } from "lucide-react";
import { useEffect, useState } from "react";
import { generalError } from "@/lib/api-errors";
import { api } from "@/lib/auth/client";
import { formatDate, formatMoney, toBn } from "@/lib/format";
import s from "./pages.module.css";
import { Loading, LoadError, Pill } from "./Ui";

type CustomerMealData =
  | { eligible: false }
  | {
      eligible: true;
      hostel_name: string;
      building_name: string;
      seat_label: string;
      month: string;
      meal_price: string;
      today: string;
      tomorrow: string;
      can_edit_tomorrow: boolean;
      min_editable_date: string;
      cutoff_hour: number;
      dates: string[];
      entries: Record<string, number>;
    };

function currentMonthStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function CustomerMealsPage() {
  const [month, setMonth] = useState(currentMonthStr);
  const [data, setData] = useState<CustomerMealData | null>(null);
  const [error, setError] = useState(false);
  const [busyDate, setBusyDate] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api
      .get<CustomerMealData>(`/me/meals/?month=${encodeURIComponent(month)}`)
      .then((res) => {
        if (!cancelled) {
          setError(false);
          setData(res);
        }
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [month, reloadTick]);

  if (error)
    return (
      <LoadError
        onRetry={() => {
          setError(false);
          setReloadTick((t) => t + 1);
        }}
      />
    );
  if (!data) return <Loading />;

  if (!data.eligible) {
    return (
      <section className={s.panel}>
        <h2 className={s.panelTitle}>আমার মিল</h2>
        <p className={s.empty}>
          মিল সিস্টেম শুধুমাত্র হোস্টেল সিট ভাড়াটিয়াদের জন্য প্রযোজ্য। রুম বা
          পুরো ফ্ল্যাটের ভাড়াটিয়াদের জন্য মিল অপশন নেই।
        </p>
      </section>
    );
  }

  const priceNum = Number(data.meal_price) || 0;
  const totalMeals = data.dates.reduce(
    (sum, d) => sum + (data.entries[d] ?? 0),
    0,
  );
  const tomorrowVal = data.entries[data.tomorrow];

  async function setMeal(dateStr: string, count: number) {
    setBusyDate(dateStr);
    setFeedback(null);
    setErrMsg(null);
    try {
      const updated = await api.patch<CustomerMealData>("/me/meals/", {
        month,
        date: dateStr,
        count,
      });
      setData(updated);
      setFeedback(`${formatDate(dateStr)} এর মিল (${toBn(count)}টি) সংরক্ষিত হয়েছে।`);
    } catch (err) {
      setErrMsg(generalError(err));
    } finally {
      setBusyDate(null);
    }
  }

  return (
    <div className={s.stack}>
      <section className={s.panel}>
        <div className={s.mealTopRow}>
          <div>
            <h2 className={s.panelTitle}>
              <Utensils size={20} aria-hidden="true" /> {data.hostel_name}
            </h2>
            <p className={s.muted}>
              {data.building_name} · {data.seat_label}
            </p>
          </div>
          <label className={s.mealMonthPick}>
            <span>মাস:</span>
            <input
              type="month"
              value={month}
              onChange={(e) => {
                if (e.target.value) setMonth(e.target.value);
              }}
            />
          </label>
        </div>

        <div className={s.mealKpis}>
          <div className={s.mealKpiBox}>
            <span>প্রতি মিলের দাম</span>
            <strong>{formatMoney(priceNum)}</strong>
          </div>
          <div className={s.mealKpiBox}>
            <span>এই মাসের মোট মিল</span>
            <strong>{toBn(totalMeals)}টি</strong>
          </div>
          <div className={s.mealKpiBox}>
            <span>মোট মিল বিল</span>
            <strong>{formatMoney(totalMeals * priceNum)}</strong>
          </div>
        </div>
      </section>

      <section className={s.mealTomorrowCard}>
        <div className={s.mealTomorrowHead}>
          <div>
            <h3 className={s.panelTitle}>
              আগামীকালের মিল ({formatDate(data.tomorrow)})
            </h3>
            <p className={s.mealCutoffNote}>
              <Clock size={15} aria-hidden="true" />
              {data.can_edit_tomorrow
                ? "আজ রাত ১০:০০টার মধ্যে আগামীকালের মিল (১টি, ২টি বা ০টি) নির্ধারণ করতে পারবেন।"
                : "আজ রাত ১০:০০টা পেরিয়ে গেছে — আগামীকালের মিল আর পরিবর্তন করা যাবে না।"}
            </p>
          </div>
          <Pill tone={data.can_edit_tomorrow ? "good" : "bad"}>
            {data.can_edit_tomorrow ? "পরিবর্তনযোগ্য" : "সময় শেষ"}
          </Pill>
        </div>

        <div className={s.mealBtnRow}>
          {[0, 1, 2, 3].map((cnt) => {
            const active = tomorrowVal === cnt;
            return (
              <button
                key={cnt}
                type="button"
                disabled={!data.can_edit_tomorrow || busyDate === data.tomorrow}
                className={`${s.mealChoiceBtn} ${active ? s.mealChoiceOn : ""}`}
                onClick={() => void setMeal(data.tomorrow, cnt)}
              >
                {cnt === 0 ? "মিল বন্ধ (০)" : `${toBn(cnt)}টি মিল`}
              </button>
            );
          })}
        </div>
      </section>

      {feedback && (
        <p className={s.success} role="status">
          {feedback}
        </p>
      )}
      {errMsg && (
        <p className={s.formError} role="alert">
          {errMsg}
        </p>
      )}

      <section className={s.panel}>
        <h3 className={s.panelTitle}>মাসিক মিল তালিকা</h3>
        <div className={s.mealListWrap}>
          <table className={s.mealCustTable}>
            <thead>
              <tr>
                <th>তারিখ</th>
                <th>মিল সংখ্যা</th>
                <th>অবস্থা / পরিবর্তন</th>
              </tr>
            </thead>
            <tbody>
              {data.dates.map((d) => {
                const val = data.entries[d];
                const editable = d >= data.min_editable_date;
                return (
                  <tr key={d}>
                    <td>{formatDate(d)}</td>
                    <td>
                      {val === undefined ? (
                        <span className={s.muted}>নির্ধারিত নয়</span>
                      ) : (
                        <strong>{toBn(val)}টি</strong>
                      )}
                    </td>
                    <td>
                      {editable ? (
                        <div className={s.mealMiniBtns}>
                          {[0, 1, 2, 3].map((cnt) => (
                            <button
                              key={cnt}
                              type="button"
                              disabled={busyDate === d}
                              className={`${s.mealMiniBtn} ${val === cnt ? s.mealMiniBtnOn : ""}`}
                              onClick={() => void setMeal(d, cnt)}
                            >
                              {toBn(cnt)}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className={s.mealLockedTag}>
                          <Lock size={13} aria-hidden="true" /> লকড
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
