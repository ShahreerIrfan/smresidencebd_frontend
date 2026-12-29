import { Bed, Building2, House } from "lucide-react";
import fullFlat from "../../../../public/images/property-types/full-flat.webp";
import sharedSeat from "../../../../public/images/property-types/shared-seat.webp";
import singleRoom from "../../../../public/images/property-types/single-room.webp";
import type {
  PropertyTypeItem,
  PropertyTypeSlug,
} from "./property-types.types";

const listingKind: Record<PropertyTypeSlug, string> = {
  seat: "seat",
  "single-room": "room",
  "full-flat": "flat",
};

export function propertyListingHref(type: PropertyTypeSlug) {
  return `/properties?kind=${listingKind[type]}`;
}

export const propertyTypesHeading = {
  eyebrow: "আপনার প্রয়োজন, আপনার পছন্দ",
  title: "কেমন বাসা খুঁজছেন?",
  subtitle: "আপনার জীবনযাত্রা ও বাজেট অনুযায়ী বেছে নিন সঠিক আবাসন।",
};

export const propertyTypes: PropertyTypeItem[] = [
  {
    slug: "seat",
    title: "সিট",
    description: "শিক্ষার্থী ও কর্মজীবীদের জন্য সাশ্রয়ী আবাসন।",
    cta: "সিট দেখুন",
    href: propertyListingHref("seat"),
    icon: Bed,
    image: sharedSeat,
    imageAlt: "পড়ার টেবিলসহ দুটি আলাদা খাটের শেয়ার করা ঘর",
  },
  {
    slug: "single-room",
    title: "সিঙ্গেল রুম",
    description: "নিজের মতো থাকার জন্য ব্যক্তিগত ও আরামদায়ক রুম।",
    cta: "রুম দেখুন",
    href: propertyListingHref("single-room"),
    icon: House,
    image: singleRoom,
    imageAlt: "কাঠের খাট ও বইয়ের তাকসহ আলাদা শোবার ঘর",
  },
  {
    slug: "full-flat",
    title: "সম্পূর্ণ ফ্ল্যাট",
    description: "পরিবারের জন্য সুন্দর ও স্বাচ্ছন্দ্যময় বাসস্থান।",
    cta: "ফ্ল্যাট দেখুন",
    href: propertyListingHref("full-flat"),
    icon: Building2,
    image: fullFlat,
    imageAlt: "সোফা ও খাবার টেবিলসহ ফ্ল্যাটের বসার ঘর",
  },
];
