"use client";

import Link from "next/link";
import { LayoutDashboard, LogIn, UserPlus } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { authRoutes } from "./navigation.data";
import s from "./header.module.css";

export function AuthButtons({ onNavigate }: { onNavigate?: () => void }) {
  const { user, status } = useAuth();

  if (status === "loading") {
    return <div className={s.auth} aria-hidden="true" />;
  }

  if (status === "authenticated" && user) {
    const dashboardHref = user.role === "ADMIN" ? "/admin" : "/dashboard";
    return (
      <div className={s.auth}>
        <Link
          href={dashboardHref}
          className={s.dashboard}
          aria-label="ড্যাশবোর্ড"
          title="ড্যাশবোর্ড"
          onClick={onNavigate}
        >
          <LayoutDashboard size={20} strokeWidth={1.8} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className={s.auth}>
      <Link href={authRoutes.login} className={s.login} onClick={onNavigate}>
        <LogIn size={18} strokeWidth={1.8} aria-hidden="true" />
        লগইন
      </Link>
      <Link
        href={authRoutes.register}
        className={s.register}
        onClick={onNavigate}
      >
        <UserPlus size={18} strokeWidth={1.8} aria-hidden="true" />
        নিবন্ধন
      </Link>
    </div>
  );
}
