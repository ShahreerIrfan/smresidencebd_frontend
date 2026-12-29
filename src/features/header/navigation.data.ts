import {
  Building2,
  House,
  Info,
  LayoutGrid,
  MessageCircleQuestion,
  Phone,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

// "#id" items scroll to a homepage section. Targets that do not exist yet
// (the listing page, the contact section) are noted in the README of this change.
export const navItems: NavItem[] = [
  { label: "হোম", href: "/", icon: House },
  { label: "বাসা দেখুন", href: "/properties", icon: Building2 },
  { label: "আবাসনের ধরন", href: "#properties", icon: LayoutGrid },
  { label: "আমাদের বিশেষত্ব", href: "#about", icon: ShieldCheck },
  { label: "আমাদের কথা", href: "#how-it-works", icon: Info },
  { label: "সাধারণ জিজ্ঞাসা", href: "#faq", icon: MessageCircleQuestion },
  { label: "যোগাযোগ", href: "#contact", icon: Phone },
];

export const authRoutes = {
  login: "/login",
  register: "/register",
};

// TEMPORARY defaults: replace the email and the two social links with the real
// ones (here, or through the NEXT_PUBLIC_* variables). The phone stays hidden until set.
export const siteContact = {
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@smresidencebd.com",
  location: process.env.NEXT_PUBLIC_CONTACT_LOCATION || "মহাখালী, ঢাকা",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/",
  instagram:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/",
  youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
  emergencyPhone: process.env.NEXT_PUBLIC_EMERGENCY_PHONE || "",
  emergencyAllDay: process.env.NEXT_PUBLIC_EMERGENCY_24_7 === "true",
};
