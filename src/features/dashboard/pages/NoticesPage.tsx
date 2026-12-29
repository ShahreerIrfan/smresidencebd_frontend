"use client";

import { useState } from "react";
import { api } from "@/lib/auth/client";
import { formatDate } from "@/lib/format";
import { useDashboard } from "../DashboardProvider";
import type { NoticeItem } from "./api-types";
import s from "./pages.module.css";
import { Loading, LoadError, MoreButton } from "./Ui";
import { usePaged } from "./usePaged";

export function NoticesPage() {
  const list = usePaged<NoticeItem>("/me/notices/");
  const { reload: reloadDashboard } = useDashboard();
  const [openId, setOpenId] = useState<number | null>(null);

  async function toggle(n: NoticeItem) {
    const opening = openId !== n.id;
    setOpenId(opening ? n.id : null);
    if (opening && !n.is_read) {
      try {
        await api.post(`/me/notices/${n.id}/read/`);
        list.setItems((prev) =>
          prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)),
        );
        void reloadDashboard(); // refresh the unread badge
      } catch {
        // Reading still works; the badge just updates next time.
      }
    }
  }

  return (
    <section className={s.panel} aria-labelledby="all-notices-title">
      <h2 id="all-notices-title" className={s.panelTitle}>
        সব নোটিশ ও ঘোষণা
      </h2>
      {list.error ? (
        <LoadError onRetry={list.reload} />
      ) : list.items.length === 0 ? (
        list.loading ? (
          <Loading />
        ) : (
          <p className={s.empty}>এখন কোনো নোটিশ নেই।</p>
        )
      ) : (
        <ul>
          {list.items.map((n) => (
            <li key={n.id} className={s.listItem}>
              <button
                type="button"
                className={s.noticeButton}
                onClick={() => void toggle(n)}
                aria-expanded={openId === n.id}
              >
                <p className={s.itemTitle}>
                  {!n.is_read && (
                    <span className={s.unreadDot} aria-label="নতুন" />
                  )}
                  {n.title}
                </p>
                <p className={s.itemMeta}>{formatDate(n.published_at)}</p>
              </button>
              {openId === n.id && <p className={s.itemBody}>{n.body}</p>}
            </li>
          ))}
        </ul>
      )}
      <MoreButton
        hasNext={list.hasNext}
        loading={list.loading}
        onClick={list.loadMore}
      />
    </section>
  );
}
