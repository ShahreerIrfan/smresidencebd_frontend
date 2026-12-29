import type { DashboardData } from "../types";
import s from "./home.module.css";
import { QuickActions } from "./QuickActions";
import { RecentNotices } from "./RecentNotices";
import { RentSummaryCard } from "./RentSummaryCard";
import { ResidenceCard } from "./ResidenceCard";
import { StatCards } from "./StatCards";

export function DashboardHomeView({ data }: { data: DashboardData }) {
  return (
    <div className={s.page}>
      <StatCards data={data} />
      <div className={s.rowTwo}>
        <RentSummaryCard rent={data.rent} />
        <QuickActions />
      </div>
      <div className={s.rowThree}>
        <RecentNotices notices={data.notices} />
        <ResidenceCard tenancy={data.tenancy} />
      </div>
    </div>
  );
}
