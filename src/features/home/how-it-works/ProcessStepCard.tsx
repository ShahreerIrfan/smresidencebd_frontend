import { ProcessStepConnector } from "./ProcessStepConnector";
import s from "./how-it-works.module.css";
import type { ProcessStep } from "./how-it-works.types";

type Props = { step: ProcessStep; isLast: boolean };

export function ProcessStepCard({ step, isLast }: Props) {
  const Icon = step.icon;

  return (
    <li className={s.step}>
      <span className={s.number} aria-hidden="true">
        {step.number}
      </span>
      <span className={s.iconBox} aria-hidden="true">
        <Icon size={30} strokeWidth={1.7} />
      </span>
      <div className={s.text}>
        <h3>{step.title}</h3>
        <p>{step.description}</p>
      </div>
      {!isLast && <ProcessStepConnector />}
    </li>
  );
}
