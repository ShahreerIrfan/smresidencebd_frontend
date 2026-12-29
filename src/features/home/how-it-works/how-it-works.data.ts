import { CalendarCheck, ClipboardList, KeyRound, Search } from "lucide-react";
import type { ProcessStep } from "./how-it-works.types";

export const howItWorksHeading = {
  eyebrow: "সহজ ও ঝামেলামুক্ত প্রক্রিয়া",
  titleStart: "নতুন ঠিকানা, মাত্র ",
  titleAccent: "চারটি ধাপে",
  description: "বাসা খোঁজা থেকে নতুন বাসায় ওঠা — সবকিছু এখন আরও সহজ।",
};

export const howItWorksCta = {
  label: "আজই বাসা খুঁজুন",
  // The listing page does not exist yet; this scrolls to the property types section.
  href: "#properties",
};

export const processSteps: ProcessStep[] = [
  {
    number: "০১",
    icon: Search,
    title: "বাসা খুঁজুন",
    description: "আপনার পছন্দ ও বাজেট অনুযায়ী বাসা বেছে নিন।",
  },
  {
    number: "০২",
    icon: ClipboardList,
    title: "আবেদন করুন",
    description: "প্রয়োজনীয় তথ্য দিয়ে অনলাইনে আবেদন করুন।",
  },
  {
    number: "০৩",
    icon: CalendarCheck,
    title: "বাসা দেখে নিন",
    description: "সুবিধাজনক সময়ে সরাসরি বাসা পরিদর্শন করুন।",
  },
  {
    number: "০৪",
    icon: KeyRound,
    title: "নতুন বাসায় উঠুন",
    description: "প্রয়োজনীয় আনুষ্ঠানিকতা শেষে শুরু করুন নতুন জীবন।",
  },
];
