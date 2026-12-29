import { LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import logo from "../../../public/images/footer/footer-logo.svg";
import { toBn } from "@/lib/format";
import { roleLabels, type DashboardNavItem } from "./dashboard.data";
import s from "./dashboard.module.css";

type Props = {
  pathname: string;
  name: string;
  role: string;
  avatar: string | null;
  unreadNotices: number;
  nav: DashboardNavItem[];
  onNavigate: () => void;
  onLogout: () => void;
  loggingOut: boolean;
};

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar({
  pathname,
  name,
  role,
  avatar,
  unreadNotices,
  nav,
  onNavigate,
  onLogout,
  loggingOut,
}: Props) {
  return (
    <div className={s.sidebarInner}>
      <Link
        href="/"
        className={s.sideLogo}
        aria-label="এস এম রেসিডেন্স — হোম"
        onClick={onNavigate}
      >
        <Image src={logo} alt="এস এম রেসিডেন্স" preload />
      </Link>

      <div className={s.userCard}>
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt="" className={s.avatar} />
        ) : (
          <span className={s.avatar} aria-hidden="true">
            {name.trim().charAt(0) || "?"}
          </span>
        )}
        <div className={s.userText}>
          <strong>{name || (role === "ADMIN" ? "অ্যাডমিন" : "আবাসিক")}</strong>
          <span className={s.rolePill}>{roleLabels[role] ?? role}</span>
        </div>
      </div>

      <nav aria-label="ড্যাশবোর্ড মেনু" className={s.nav}>
        <ul>
          {nav.map(({ label, href, icon: Icon, badge, exact }) => {
            const active = isActive(pathname, href, exact);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={active ? `${s.navLink} ${s.navActive}` : s.navLink}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                >
                  <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                  <span>{label}</span>
                  {badge === "notices" && unreadNotices > 0 && (
                    <span
                      className={s.badge}
                      aria-label={`${toBn(unreadNotices)}টি অপঠিত`}
                    >
                      {toBn(unreadNotices)}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        className={s.logout}
        onClick={onLogout}
        disabled={loggingOut}
      >
        <LogOut size={22} strokeWidth={1.7} aria-hidden="true" />
        <span>{loggingOut ? "অপেক্ষা করুন…" : "লগআউট"}</span>
      </button>
    </div>
  );
}
