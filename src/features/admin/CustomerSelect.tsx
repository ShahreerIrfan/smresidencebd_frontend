"use client";

import { ChevronDown, Search, UserPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./admin.module.css";
import type { Resident } from "./ops/types";

export function CustomerSelect({
  customers,
  label,
  onSelect,
}: {
  customers: Resident[];
  label: string;
  onSelect: (customer: Resident) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();

    const onDocMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const q = query.trim().toLowerCase();
  const filtered = customers.filter((c) => {
    if (!q) return true;
    return (
      c.full_name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.mobile ?? "").toLowerCase().includes(q)
    );
  });

  async function pick(customer: Resident) {
    setBusy(true);
    try {
      const ok = await onSelect(customer);
      if (ok) {
        setOpen(false);
        setQuery("");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={rootRef} className={s.customerSelectWrap}>
      <button
        type="button"
        className={s.customerSelectBtn}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        disabled={busy}
        onClick={() => setOpen((x) => !x)}
      >
        <span className={s.customerSelectLabel}>
          <UserPlus size={14} aria-hidden />
          {busy ? "যোগ হচ্ছে…" : "কাস্টমার যোগ করুন"}
        </span>
        <ChevronDown size={15} aria-hidden />
      </button>

      {open && (
        <div className={s.customerMenu} role="listbox" aria-label={label}>
          <div className={s.customerSearchBox}>
            <Search size={14} aria-hidden />
            <input
              ref={searchRef}
              type="search"
              className={s.customerSearchInput}
              placeholder="নাম, ইমেইল বা ফোন দিয়ে খুঁজুন…"
              aria-label="কাস্টমার খুঁজুন"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className={s.customerList}>
            {filtered.length === 0 ? (
              <p className={s.customerEmpty}>কোনো কাস্টমার পাওয়া যায়নি</p>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="option"
                  aria-selected={false}
                  className={s.customerOption}
                  disabled={busy}
                  onClick={() => void pick(c)}
                >
                  <span className={s.customerOptionTop}>
                    <strong>{c.full_name || c.email}</strong>
                    {c.has_active_tenancy && (
                      <span className={s.customerBusyTag}>ভাড়ায় আছেন</span>
                    )}
                  </span>
                  <span className={s.customerOptionSub}>
                    {[c.email, c.mobile].filter(Boolean).join(" · ")}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
