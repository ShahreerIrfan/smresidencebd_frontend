import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import s from "./property-types.module.css";
import type { PropertyTypeItem } from "./property-types.types";

export function PropertyTypeCard({ item }: { item: PropertyTypeItem }) {
  const Icon = item.icon;

  return (
    <article className={s.card}>
      <div className={s.media}>
        <Image
          src={item.image}
          alt={item.imageAlt}
          sizes="(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 460px"
          className={s.photo}
          loading="lazy"
        />
        <span className={s.iconBox} aria-hidden="true">
          <Icon size={30} strokeWidth={1.6} />
        </span>
      </div>

      <div className={s.body}>
        <svg
          className={s.curve}
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path d="M200 40C150 60 120 110 110 200" />
          <path d="M200 70C170 90 150 130 146 200" />
        </svg>

        <h3>{item.title}</h3>
        <p>{item.description}</p>

        <Link href={item.href} className={s.cta}>
          <span>{item.cta}</span>
          <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
        </Link>

        <span className={s.arrow} aria-hidden="true">
          <ArrowRight size={24} strokeWidth={2} />
        </span>
      </div>
    </article>
  );
}
