import type { ReactNode } from "react";
import s from "./pages.module.css";

export function Pill({
  tone,
  children,
}: {
  tone?: string;
  children: ReactNode;
}) {
  return (
    <span className={`${s.pill} ${s[tone ?? "neutral"]}`}>{children}</span>
  );
}

export function Loading() {
  return <p className={s.empty}>লোড হচ্ছে…</p>;
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <p className={s.formError} role="alert">
      তথ্য আনা যায়নি।{" "}
      <button
        type="button"
        onClick={onRetry}
        style={{ textDecoration: "underline" }}
      >
        আবার চেষ্টা করুন
      </button>
    </p>
  );
}

export function MoreButton({
  hasNext,
  loading,
  onClick,
}: {
  hasNext: boolean;
  loading: boolean;
  onClick: () => void;
}) {
  if (!hasNext) return null;
  return (
    <button
      type="button"
      className={s.ghost}
      onClick={onClick}
      disabled={loading}
    >
      {loading ? "লোড হচ্ছে…" : "আরও দেখুন"}
    </button>
  );
}

type FieldProps = {
  label: string;
  error?: string;
  children: ReactNode;
};

export function Field({ label, error, children }: FieldProps) {
  return (
    <label className={s.field}>
      <span>{label}</span>
      {children}
      {error && <span className={s.fieldError}>{error}</span>}
    </label>
  );
}
