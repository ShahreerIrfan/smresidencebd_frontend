import { FAQAccordion } from "./FAQAccordion";
import { FAQContact } from "./FAQContact";
import { FAQHeading } from "./FAQHeading";
import s from "./faq.module.css";

export function FAQSection() {
  return (
    <section id="faq" className={s.section} aria-labelledby="faq-title">
      <div className={s.bgTop} aria-hidden="true" />
      <div className={s.bgBottom} aria-hidden="true" />
      <div className={s.inner}>
        <div className={s.areaHeading}>
          <FAQHeading />
        </div>
        <div className={s.areaAccordion}>
          <FAQAccordion />
        </div>
        <div className={s.areaContact}>
          <FAQContact />
        </div>
      </div>
    </section>
  );
}
