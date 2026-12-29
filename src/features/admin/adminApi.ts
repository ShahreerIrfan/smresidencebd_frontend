"use client";

import { useCallback, useEffect, useState } from "react";
import { fieldErrors, generalError } from "@/lib/api-errors";
import { api } from "@/lib/auth/client";
import { ApiError } from "@/lib/auth/api-client";

/** A readable message for a failed admin request (409 carries its own text). */
export function errorText(err: unknown): string {
  if (err instanceof ApiError && err.data && typeof err.data === "object") {
    const detail = (err.data as Record<string, unknown>).detail;
    if (typeof detail === "string") return detail;
  }
  const [first] = Object.entries(fieldErrors(err));
  if (first) return `${first[0]}: ${first[1]}`;
  return generalError(err);
}

/** GET a path once, with reload. */
export function useApi<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      setData(await api.get<T>(path));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { data, loading, error, reload: load };
}

/** Empty string -> null, otherwise the trimmed text. */
export const orNull = (v: string) => (v.trim() === "" ? null : v.trim());
