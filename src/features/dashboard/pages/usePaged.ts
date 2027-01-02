"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/auth/client";

type Page<T> = { count: number; next: string | null; results: T[] };

/** Loads a paginated DRF list page by page and appends. */
export function usePaged<T>(path: string) {
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Only the newest request may write, so a slow old filter cannot overwrite it.
  const latest = useRef(0);

  const load = useCallback(
    async (n: number) => {
      setLoading(true);
      setError(false);
      const request = ++latest.current;
      try {
        const data = await api.get<Page<T>>(
          `${path}${path.includes("?") ? "&" : "?"}page=${n}`,
        );
        if (request !== latest.current) return;
        setItems((prev) =>
          n === 1 ? data.results : [...prev, ...data.results],
        );
        setPage(n);
        setHasNext(Boolean(data.next));
      } catch {
        if (request === latest.current) setError(true);
      } finally {
        if (request === latest.current) setLoading(false);
      }
    },
    [path],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(1);
  }, [load]);

  return {
    items,
    setItems,
    hasNext,
    loading,
    error,
    loadMore: () => load(page + 1),
    reload: () => load(1),
  };
}
