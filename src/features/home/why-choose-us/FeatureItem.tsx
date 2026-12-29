import s from "./why-choose-us.module.css";
import type { Feature } from "./why-choose-us.types";

export function FeatureItem({ feature }: { feature: Feature }) {
  const Icon = feature.icon;

  return (
    <li className={s.feature}>
      <span className={s.iconBox} aria-hidden="true">
        <Icon size={26} strokeWidth={1.7} />
      </span>
      <div>
        <h3>{feature.title}</h3>
        <p>{feature.description}</p>
      </div>
    </li>
  );
}
