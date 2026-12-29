"use client";

import { DashboardHomeView } from "./home/DashboardHomeView";
import { useDashboard } from "./DashboardProvider";
import s from "./dashboard.module.css";

export function DashboardHome() {
  const { data, loading, error, reload } = useDashboard();

  if (data) return <DashboardHomeView data={data} />;
  if (loading) return <p className={s.note}>লোড হচ্ছে…</p>;
  return (
    <div className={s.note} role="alert">
      {error ? "তথ্য আনা যায়নি।" : "কোনো তথ্য পাওয়া যায়নি।"}{" "}
      <button type="button" onClick={() => void reload()}>
        আবার চেষ্টা করুন
      </button>
    </div>
  );
}
