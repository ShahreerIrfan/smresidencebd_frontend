import p from "../../dashboard/pages/pages.module.css";
import s from "../admin.module.css";

/** Filter chips. `value` of "" means "all". */
export function StatusTabs({
  options,
  value,
  onChange,
}: {
  options: [string, string][];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className={s.tabs} role="tablist">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={v === value}
          className={v === value ? `${s.tab} ${s.tabOn}` : s.tab}
          onClick={() => onChange(v)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function Message({ text }: { text: string | null }) {
  return text ? (
    <p className={p.formError} role="alert">
      {text}
    </p>
  ) : null;
}
