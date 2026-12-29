"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { authRoutes } from "@/features/header/navigation.data";
import { DashboardShell } from "../dashboard/DashboardShell";
import { adminNav } from "./admin.data";

/** The admin panel reuses the resident shell with its own menu. */
export function AdminFrame({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace(authRoutes.login);
  }

  return (
    <DashboardShell
      user={{
        name: user?.full_name ?? "",
        role: user?.role ?? "ADMIN",
        avatar: user?.avatar ?? null,
      }}
      room={null}
      unreadNotices={0}
      onLogout={handleLogout}
      nav={adminNav}
      titles={{}}
      homePath="/admin"
      homeTitle="অ্যাডমিন প্যানেল"
      homeSubtitle="বিল্ডিং, ফ্ল্যাট, রুম ও সিটের ভাড়া এবং অবস্থা এক জায়গা থেকে পরিচালনা করুন।"
      residentActions={false}
    >
      {children}
    </DashboardShell>
  );
}
