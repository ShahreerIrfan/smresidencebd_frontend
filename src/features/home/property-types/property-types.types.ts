import type { LucideIcon } from "lucide-react";
import type { StaticImageData } from "next/image";

export type PropertyTypeSlug = "seat" | "single-room" | "full-flat";

export type PropertyTypeItem = {
  slug: PropertyTypeSlug;
  title: string;
  description: string;
  cta: string;
  href: string;
  icon: LucideIcon;
  image: StaticImageData;
  imageAlt: string;
};
