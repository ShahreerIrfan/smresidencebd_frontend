"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { authRoutes } from "@/features/header/navigation.data";
import { dashboardNav } from "./dashboard.data";
import { DashboardShell } from "./DashboardShell";
import { useDashboard } from "./DashboardProvider";
import { roomLabel } from "./types";

/** Connects auth + dashboard data to the presentational shell. */
export function DashboardFrame({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { data } = useDashboard();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace(authRoutes.login);
  }

  const profile = data?.user ?? user;
  const nav = dashboardNav.filter(
    (item) => !item.seatOnly || data?.tenancy?.kind === "seat",
  );
  return (
    <DashboardShell
      user={{
        name: profile?.full_name ?? "",
        role: profile?.role ?? "CUSTOMER",
        avatar: data?.user.avatar ?? null,
      }}
      room={roomLabel(data?.tenancy ?? null)}
      unreadNotices={data?.unread_notice_count ?? 0}
      nav={nav}
      onLogout={handleLogout}
    >
      {children}
    </DashboardShell>
  );
}
