export type Role = "ADMIN" | "CUSTOMER";

export const roleHome: Record<Role, string> = {
  ADMIN: "/admin",
  CUSTOMER: "/dashboard",
};

/** Where a signed-in user belongs. Unknown roles fall back to the resident area. */
export function homeFor(role: string | undefined | null): string {
  return role === "ADMIN" ? roleHome.ADMIN : roleHome.CUSTOMER;
}

/** Which role owns a path, or null for public pages. */
export function areaOwner(path: string): Role | null {
  const first = path.split(/[/?#]/)[1];
  if (first === "admin") return "ADMIN";
  if (first === "dashboard") return "CUSTOMER";
  return null;
}

export const DEFAULT_AFTER_LOGIN = "/dashboard";

/**
 * Where to go after login. Only same-site relative paths are allowed, so
 * `?next=` cannot redirect off-site, and a path inside the other role's area
 * (an admin asking for /dashboard, say) is replaced by the user's own home.
 */
export function safeNext(
  value: string | undefined | null,
  role?: string | null,
): string {
  const home = role ? homeFor(role) : DEFAULT_AFTER_LOGIN;
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\") ||
    value.startsWith("/login")
  ) {
    return home;
  }
  const owner = areaOwner(value);
  if (role && owner && owner !== role) return home;
  return value;
}
