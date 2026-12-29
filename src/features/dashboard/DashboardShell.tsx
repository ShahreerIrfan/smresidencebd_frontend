"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  dashboardNav,
  extraTitles,
  type DashboardNavItem,
} from "./dashboard.data";
import s from "./dashboard.module.css";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export type ShellUser = {
  name: string;
  role: string;
  avatar: string | null;
};

type Props = {
  user: ShellUser;
  room: string | null;
  unreadNotices: number;
  onLogout: () => Promise<void> | void;
  children: ReactNode;
  /** Defaults to the resident menu; the admin panel passes its own. */
  nav?: DashboardNavItem[];
  titles?: Record<string, string>;
  homePath?: string;
  /** Heading on the home page; defaults to the resident greeting. */
  homeTitle?: string;
  homeSubtitle?: string;
  /** Bell and help shortcuts in the top bar are resident features. */
  residentActions?: boolean;
};

/** Pure layout: sidebar, top bar and mobile drawer. Data comes in as props. */
export function DashboardShell({
  user,
  room,
  unreadNotices,
  onLogout,
  children,
  nav = dashboardNav,
  titles = extraTitles,
  homePath = "/dashboard",
  homeTitle,
  homeSubtitle,
  residentActions = true,
}: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);
  const asideRef = useRef<HTMLElement>(null);

  // Close the drawer after navigating (adjust state during render, not in an effect).
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  // Escape closes the drawer; the page behind does not scroll while it is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    asideRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setLoggingOut(false);
    }
  }

  const isHome = pathname === homePath;
  const current = nav.find(
    (n) =>
      !n.exact && (pathname === n.href || pathname.startsWith(`${n.href}/`)),
  );
  const title = isHome
    ? (homeTitle ?? `স্বাগতম, ${user.name || "আবাসিক"} 👋`)
    : (current?.title ?? titles[pathname] ?? "ড্যাশবোর্ড");
  const subtitle = isHome
    ? (homeSubtitle ??
      "আপনার আবাসনের তথ্য, ভাড়া, সেবা এবং গুরুত্বপূর্ণ আপডেট এক জায়গায়।")
    : undefined;

  return (
    <div className={s.shell}>
      <aside
        id="dashboard-sidebar"
        ref={asideRef}
        className={open ? `${s.sidebar} ${s.sidebarOpen}` : s.sidebar}
      >
        <Sidebar
          pathname={pathname}
          name={user.name}
          role={user.role}
          avatar={user.avatar}
          unreadNotices={unreadNotices}
          nav={nav}
          onNavigate={() => setOpen(false)}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />
      </aside>
      {open && (
        <div
          className={s.backdrop}
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className={s.main}>
        <TopBar
          title={title}
          subtitle={subtitle}
          room={room}
          hasUnread={unreadNotices > 0}
          residentActions={residentActions}
          onOpenMenu={() => setOpen(true)}
          menuOpen={open}
        />
        <main className={s.content}>{children}</main>
      </div>
    </div>
  );
}
