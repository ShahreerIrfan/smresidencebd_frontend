import { FeatureItem } from "./FeatureItem";
import { features } from "./why-choose-us.data";
import s from "./why-choose-us.module.css";

export function FeatureGrid() {
  return (
    <ul className={s.features}>
      {features.map((feature) => (
        <FeatureItem key={feature.title} feature={feature} />
      ))}
    </ul>
  );
}
