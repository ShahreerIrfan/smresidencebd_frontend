import { Layers } from "lucide-react";
import { howItWorksHeading } from "./how-it-works.data";
import s from "./how-it-works.module.css";

export function HowItWorksHeading() {
  return (
    <div className={s.heading}>
      <p className={s.eyebrow}>
        <Layers size={18} strokeWidth={1.8} aria-hidden="true" />
        {howItWorksHeading.eyebrow}
      </p>
      <h2 id="how-it-works-title">
        {howItWorksHeading.titleStart}
        <span className={s.accent}>{howItWorksHeading.titleAccent}</span>
      </h2>
      <p className={s.description}>{howItWorksHeading.description}</p>
    </div>
  );
}
