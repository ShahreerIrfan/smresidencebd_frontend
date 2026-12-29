import { Building2 } from "lucide-react";
import { whyChooseUsHeading } from "./why-choose-us.data";
import s from "./why-choose-us.module.css";

export function WhyChooseUsHeading() {
  return (
    <div className={s.heading}>
      <p className={s.eyebrow}>
        <Building2 size={22} strokeWidth={1.7} aria-hidden="true" />
        {whyChooseUsHeading.eyebrow}
      </p>
      <h2 id="why-choose-us-title">
        <span>{whyChooseUsHeading.lineOne}</span>
        <span className={s.accent}>{whyChooseUsHeading.lineTwo}</span>
      </h2>
      <p className={s.description}>{whyChooseUsHeading.description}</p>
    </div>
  );
}
