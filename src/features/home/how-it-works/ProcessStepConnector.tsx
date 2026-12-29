import { ChevronRight } from "lucide-react";
import s from "./how-it-works.module.css";

export function ProcessStepConnector() {
  return (
    <span className={s.connector} aria-hidden="true">
      <ChevronRight size={14} strokeWidth={3} />
    </span>
  );
}
