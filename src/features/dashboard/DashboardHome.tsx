"use client";

import { useDashboard } from "./DashboardProvider";
import s from "./dashboard.module.css";

/** Placeholder body; the cards and panels arrive in step 4. */
export function DashboardHome() {
  const { loading, error, reload } = useDashboard();

  if (loading) return <p className={s.note}>লোড হচ্ছে…</p>;
  if (error)
    return (
      <div className={s.note} role="alert">
        তথ্য আনা যায়নি।{" "}
        <button type="button" onClick={() => void reload()}>
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  return <p className={s.note}>ড্যাশবোর্ডের কার্ড ও তথ্য পরের ধাপে যোগ হবে।</p>;
}
