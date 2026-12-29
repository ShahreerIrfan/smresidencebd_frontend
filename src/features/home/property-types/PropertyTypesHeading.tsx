import { House } from "lucide-react";
import s from "./property-types.module.css";
import { propertyTypesHeading } from "./property-types.data";

export function PropertyTypesHeading() {
  return (
    <div className={s.heading}>
      <div className={s.mark} aria-hidden="true">
        <span />
        <House size={34} strokeWidth={2} fill="currentColor" />
        <span />
      </div>
      <p className={s.eyebrow}>{propertyTypesHeading.eyebrow}</p>
      <h2 id="property-types-title">{propertyTypesHeading.title}</h2>
      <p className={s.subtitle}>{propertyTypesHeading.subtitle}</p>
    </div>
  );
}
