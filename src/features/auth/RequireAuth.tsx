"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { authRoutes } from "../header/navigation.data";
import { useAuth } from "./AuthProvider";

/** Renders children only for a signed-in user; otherwise sends them to /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "anonymous") {
      router.replace(
        `${authRoutes.login}?next=${encodeURIComponent(pathname + window.location.search)}`,
      );
    }
  }, [status, router, pathname]);

  if (status !== "authenticated") return null;
  return <>{children}</>;
}
