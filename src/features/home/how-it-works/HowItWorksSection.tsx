import { HowItWorksCTA } from "./HowItWorksCTA";
import { HowItWorksHeading } from "./HowItWorksHeading";
import { ProcessStepCard } from "./ProcessStepCard";
import { processSteps } from "./how-it-works.data";
import s from "./how-it-works.module.css";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className={s.section}
      aria-labelledby="how-it-works-title"
    >
      <div className={s.inner}>
        <HowItWorksHeading />
        <ol className={s.steps}>
          {processSteps.map((step, index) => (
            <ProcessStepCard
              key={step.title}
              step={step}
              isLast={index === processSteps.length - 1}
            />
          ))}
        </ol>
        <HowItWorksCTA />
      </div>
    </section>
  );
}
