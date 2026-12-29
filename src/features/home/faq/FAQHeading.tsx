import { MessagesSquare } from "lucide-react";
import { faqHeading } from "./faq.data";
import s from "./faq.module.css";

export function FAQHeading() {
  return (
    <div className={s.heading}>
      <p className={s.eyebrow}>
        <span>
          <MessagesSquare size={18} strokeWidth={1.8} aria-hidden="true" />
          {faqHeading.eyebrow}
        </span>
      </p>
      <h2 id="faq-title">
        <span>{faqHeading.lineOne}</span>
        <span className={s.accent}>{faqHeading.lineTwo}</span>
      </h2>
      <p className={s.description}>{faqHeading.description}</p>
    </div>
  );
}
