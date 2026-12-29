import { Headset, Laptop, ShieldCheck, Wallet } from "lucide-react";
import courtyard from "../../../../public/images/why-choose-us/apartment-courtyard.webp";
import type { Feature } from "./why-choose-us.types";

export const whyChooseUsHeading = {
  eyebrow: "আমাদের বিশেষত্ব",
  lineOne: "শুধু বাসা নয়,",
  lineTwo: "নিশ্চিন্ত জীবন",
  description: "আপনার আবাসন অভিজ্ঞতা হোক সহজ, নিরাপদ ও স্বাচ্ছন্দ্যময়।",
};

export const whyChooseUsImage = {
  src: courtyard,
  alt: "গাছ ও সবুজ ঝোপে ঘেরা আধুনিক অ্যাপার্টমেন্ট ভবনের বারান্দা ও হাঁটার পথ",
};

export const features: Feature[] = [
  {
    icon: ShieldCheck,
    title: "নিরাপদ আবাসন",
    description: "নিরাপত্তা ও বিশ্বাসযোগ্যতায় গুরুত্ব।",
  },
  {
    icon: Wallet,
    title: "স্বচ্ছ ভাড়া ব্যবস্থাপনা",
    description: "ভাড়া ও অন্যান্য খরচের সুস্পষ্ট হিসাব।",
  },
  {
    icon: Laptop,
    title: "সহজ অনলাইন আবেদন",
    description: "ঘরে বসেই পছন্দের বাসার জন্য আবেদন।",
  },
  {
    icon: Headset,
    title: "নির্ভরযোগ্য সহায়তা",
    description: "আবাসন সংক্রান্ত প্রয়োজনে পাশে থাকার প্রতিশ্রুতি।",
  },
];
