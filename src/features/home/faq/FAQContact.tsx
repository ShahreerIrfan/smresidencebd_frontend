import { ArrowRight, MessagesSquare } from "lucide-react";
import { faqContact } from "./faq.data";
import s from "./faq.module.css";

export function FAQContact() {
  return (
    <div className={s.contact}>
      <div className={s.contactRow}>
        <span className={s.contactIcon} aria-hidden="true">
          <MessagesSquare size={34} strokeWidth={1.6} />
        </span>
        <div>
          <h3>{faqContact.title}</h3>
          <p>{faqContact.text}</p>
        </div>
      </div>
      <a href={faqContact.href} className={s.cta}>
        {faqContact.cta}
        <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
      </a>
    </div>
  );
}
