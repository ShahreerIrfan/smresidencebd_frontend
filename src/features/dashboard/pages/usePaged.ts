"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/auth/client";

type Page<T> = { count: number; next: string | null; results: T[] };

/** Loads a paginated DRF list page by page and appends. */
export function usePaged<T>(path: string) {
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(
    async (n: number) => {
      setLoading(true);
      setError(false);
      try {
        const data = await api.get<Page<T>>(
          `${path}${path.includes("?") ? "&" : "?"}page=${n}`,
        );
        setItems((prev) =>
          n === 1 ? data.results : [...prev, ...data.results],
        );
        setPage(n);
        setHasNext(Boolean(data.next));
      } catch {
        setError(true);
      } finally {
        setLoading(false);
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
