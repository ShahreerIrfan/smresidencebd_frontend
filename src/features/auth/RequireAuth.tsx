"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { authRoutes } from "../header/navigation.data";
import { useAuth } from "./AuthProvider";
import { homeFor, type Role } from "./safe-next";

/**
 * Renders children only for a signed-in user (of the given role, if any).
 * Anonymous visitors go to /login; the wrong role goes to its own home.
 */
export function RequireAuth({
  children,
  role,
}: {
  children: ReactNode;
  role?: Role;
}) {
  const { status, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "authenticated" && role && user && user.role !== role) {
      router.replace(homeFor(user.role));
      return;
    }
    if (status === "anonymous") {
      router.replace(
        `${authRoutes.login}?next=${encodeURIComponent(pathname + window.location.search)}`,
      );
    }
  }, [status, user, role, router, pathname]);

  if (status !== "authenticated") return null;
  if (role && user?.role !== role) return null;
  return <>{children}</>;
}
