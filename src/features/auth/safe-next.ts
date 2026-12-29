export const DEFAULT_AFTER_LOGIN = "/dashboard";

/** Only allow same-site relative paths, so `?next=` cannot redirect off-site. */
export function safeNext(value: string | undefined | null): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\") ||
    value.startsWith("/login")
  ) {
    return DEFAULT_AFTER_LOGIN;
  }
  return value;
}
