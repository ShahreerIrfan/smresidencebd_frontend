import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminFrame } from "@/features/admin/AdminFrame";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { RequireAuth } from "@/features/auth/RequireAuth";

export const metadata: Metadata = {
  title: "অ্যাডমিন | এস এম রেসিডেন্স",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <AuthProvider>
      <RequireAuth role="ADMIN">
        <AdminFrame>{children}</AdminFrame>
      </RequireAuth>
    </AuthProvider>
  );
}
