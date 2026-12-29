import { ArrowRight } from "lucide-react";
import { howItWorksCta } from "./how-it-works.data";
import s from "./how-it-works.module.css";

export function HowItWorksCTA() {
  return (
    <div className={s.ctaWrap}>
      <a href={howItWorksCta.href} className={s.cta}>
        {howItWorksCta.label}
        <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
      </a>
    </div>
  );
}
