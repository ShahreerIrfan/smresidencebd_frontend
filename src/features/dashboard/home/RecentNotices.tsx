import { ArrowRight, Megaphone } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { DashboardNotice } from "../types";
import s from "./home.module.css";

export function RecentNotices({ notices }: { notices: DashboardNotice[] }) {
  return (
    <section className={s.card} aria-labelledby="notices-title">
      <div className={s.cardHead}>
        <h2 id="notices-title" className={s.cardTitle}>
          <Megaphone size={26} strokeWidth={1.6} aria-hidden="true" />
          সাম্প্রতিক নোটিশ
        </h2>
        <Link href="/dashboard/notices" className={s.textLink}>
          সব দেখুন <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {notices.length === 0 ? (
        <p className={s.empty}>এখন কোনো নোটিশ নেই।</p>
      ) : (
        <ul className={s.noticeList}>
          {notices.map((n) => (
            <li key={n.id}>
              <Link href="/dashboard/notices" className={s.notice}>
                <span className={s.noticeIcon}>
                  <Megaphone size={22} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className={s.noticeText}>
                  <strong className={n.is_read ? undefined : s.unread}>
                    {n.title}
                    {!n.is_read && <span className={s.srOnly}> (নতুন)</span>}
                  </strong>
                  <time dateTime={n.published_at}>
                    {formatDate(n.published_at)}
                  </time>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
