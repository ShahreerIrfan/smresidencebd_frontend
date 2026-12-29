import Image from "next/image";
import { whyChooseUsImage } from "./why-choose-us.data";
import s from "./why-choose-us.module.css";

export function WhyChooseUsImage() {
  return (
    <Image
      src={whyChooseUsImage.src}
      alt={whyChooseUsImage.alt}
      sizes="(max-width: 900px) 92vw, 40vw"
      className={s.image}
      loading="lazy"
    />
  );
}
