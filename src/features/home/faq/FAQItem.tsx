import { ChevronDown, ChevronUp } from "lucide-react";
import s from "./faq.module.css";
import type { FaqEntry } from "./faq.types";

type Props = {
  entry: FaqEntry;
  open: boolean;
  onToggle: () => void;
};

export function FAQItem({ entry, open, onToggle }: Props) {
  const triggerId = `faq-trigger-${entry.id}`;
  const panelId = `faq-panel-${entry.id}`;
  const Chevron = open ? ChevronUp : ChevronDown;

  return (
    <div className={s.item} data-open={open}>
      <h3>
        <button
          type="button"
          id={triggerId}
          className={s.trigger}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          data-faq-trigger
        >
          <span>{entry.question}</span>
          <Chevron size={22} strokeWidth={2} aria-hidden="true" />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        className={s.panel}
        inert={!open}
      >
        <div className={s.panelInner}>
          <p>{entry.answer}</p>
        </div>
      </div>
    </div>
  );
}
