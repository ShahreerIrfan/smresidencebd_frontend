import { Building2, CalendarDays, Check, Coins, Wallet } from "lucide-react";
import { formatDate, formatMoney } from "@/lib/format";
import type { DashboardData } from "../types";
import { roomLabel } from "../types";
import s from "./home.module.css";
import { rentStatusLabel, rentStatusTone } from "./rent-status";

export function StatCards({ data }: { data: DashboardData }) {
  const { tenancy, rent } = data;
  const tone = rent ? rentStatusTone[rent.status] : "neutral";

  return (
    <ul className={s.stats}>
      <li className={s.stat}>
        <span className={`${s.statIcon} ${s.iconGreen}`}>
          <Building2 size={30} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div>
          <p className={s.statLabel}>বর্তমান আবাসন</p>
          <p className={s.statValue}>{roomLabel(tenancy) ?? "—"}</p>
        </div>
      </li>

      <li className={s.stat}>
        <span className={`${s.statIcon} ${s.iconGreen}`}>
          <Wallet size={30} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div>
          <p className={s.statLabel}>ভাড়ার অবস্থা</p>
          <p className={`${s.statValue} ${s[`tone_${tone}`]}`}>
            {rent ? rentStatusLabel[rent.status] : "—"}
            {rent?.status === "PAID" && (
              <Check size={18} strokeWidth={3} aria-hidden="true" />
            )}
          </p>
        </div>
      </li>

      <li className={s.stat}>
        <span className={`${s.statIcon} ${s.iconGold}`}>
          <CalendarDays size={30} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div>
          <p className={s.statLabel}>পরবর্তী ভাড়া</p>
          <p className={s.statValue}>
            {rent ? formatDate(rent.next_due_date) : "—"}
          </p>
        </div>
      </li>

      <li className={s.stat}>
        <span className={`${s.statIcon} ${s.iconGold}`}>
          <Coins size={30} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div>
          <p className={s.statLabel}>বকেয়া</p>
          <p
            className={`${s.statValue} ${
              rent && Number(rent.outstanding) > 0 ? s.tone_bad : ""
            }`}
          >
            {formatMoney(rent?.outstanding)}
          </p>
        </div>
      </li>
    </ul>
  );
}
