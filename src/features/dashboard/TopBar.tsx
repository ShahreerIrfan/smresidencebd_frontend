import {
  Bell,
  Building2,
  ChevronDown,
  CircleHelp,
  ExternalLink,
  Menu,
} from "lucide-react";
import Link from "next/link";
import s from "./dashboard.module.css";

type Props = {
  title: string;
  subtitle?: string;
  room: string | null;
  hasUnread: boolean;
  residentActions?: boolean;
  onOpenMenu: () => void;
  menuOpen: boolean;
};

export function TopBar({
  title,
  subtitle,
  room,
  hasUnread,
  residentActions = true,
  onOpenMenu,
  menuOpen,
}: Props) {
  return (
    <header className={s.topBar}>
      <button
        type="button"
        className={s.menuButton}
        onClick={onOpenMenu}
        aria-label="মেনু খুলুন"
        aria-expanded={menuOpen}
        aria-controls="dashboard-sidebar"
      >
        <Menu size={24} aria-hidden="true" />
      </button>

      <div className={s.heading}>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>

      {!residentActions && (
        <div className={s.actions}>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={s.iconButton}
            aria-label="ওয়েবসাইট দেখুন"
            title="ওয়েবসাইট দেখুন"
          >
            <ExternalLink size={20} strokeWidth={1.8} aria-hidden="true" />
          </Link>
        </div>
      )}

      {residentActions && (
        <div className={s.actions}>
          <Link
            href="/dashboard/notices"
            className={s.iconButton}
            aria-label={hasUnread ? "নতুন নোটিশ আছে" : "নোটিশ"}
          >
            <Bell size={22} strokeWidth={1.7} aria-hidden="true" />
            {hasUnread && <span className={s.dot} aria-hidden="true" />}
          </Link>
          <Link
            href="/#faq"
            className={s.iconButton}
            aria-label="সাহায্য ও সাধারণ জিজ্ঞাসা"
          >
            <CircleHelp size={22} strokeWidth={1.7} aria-hidden="true" />
          </Link>
          {room && (
            <Link href="/dashboard/residence" className={s.roomChip}>
              <Building2 size={22} strokeWidth={1.6} aria-hidden="true" />
              <span>{room}</span>
              <ChevronDown size={18} aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
