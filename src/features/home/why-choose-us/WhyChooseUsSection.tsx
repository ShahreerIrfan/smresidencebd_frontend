import { FeatureGrid } from "./FeatureGrid";
import { WhyChooseUsHeading } from "./WhyChooseUsHeading";
import { WhyChooseUsImage } from "./WhyChooseUsImage";
import s from "./why-choose-us.module.css";

export function WhyChooseUsSection() {
  return (
    <section
      id="about"
      className={s.section}
      aria-labelledby="why-choose-us-title"
    >
      <div className={s.inner}>
        <WhyChooseUsImage />
        <div className={s.content}>
          <WhyChooseUsHeading />
          <FeatureGrid />
        </div>
      </div>
    </section>
  );
}
