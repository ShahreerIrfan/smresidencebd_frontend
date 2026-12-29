import type { ReactNode } from "react";
import { AuthProvider } from "@/features/auth/AuthProvider";

export default function AuthLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <AuthProvider>{children}</AuthProvider>;
}
