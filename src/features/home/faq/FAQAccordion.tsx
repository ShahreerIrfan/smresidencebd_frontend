"use client";

import { useState, type KeyboardEvent } from "react";
import { FAQItem } from "./FAQItem";
import { faqs } from "./faq.data";
import s from "./faq.module.css";

export function FAQAccordion() {
  const [openId, setOpenId] = useState<string | null>(faqs[0].id);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const triggers = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        "[data-faq-trigger]",
      ),
    );
    const current = triggers.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    if (current === -1) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? triggers.length - 1
          : (current + (event.key === "ArrowDown" ? 1 : -1) + triggers.length) %
            triggers.length;
    triggers[next].focus();
  }

  return (
    <div className={s.accordion} onKeyDown={onKeyDown}>
      {faqs.map((entry) => (
        <FAQItem
          key={entry.id}
          entry={entry}
          open={openId === entry.id}
          onToggle={() => setOpenId(openId === entry.id ? null : entry.id)}
        />
      ))}
    </div>
  );
}
