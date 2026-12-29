import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { RequireAuth } from "@/features/auth/RequireAuth";
import { DashboardFrame } from "@/features/dashboard/DashboardFrame";
import { DashboardProvider } from "@/features/dashboard/DashboardProvider";

export const metadata: Metadata = {
  title: "ড্যাশবোর্ড | এস এম রেসিডেন্স",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <AuthProvider>
      <RequireAuth role="CUSTOMER">
        <DashboardProvider>
          <DashboardFrame>{children}</DashboardFrame>
        </DashboardProvider>
      </RequireAuth>
    </AuthProvider>
  );
}
