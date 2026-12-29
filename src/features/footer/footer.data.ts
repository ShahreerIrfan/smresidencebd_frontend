import { FileText, Headset, type LucideIcon } from "lucide-react";
import { navItems, siteContact } from "../header/navigation.data";

export type FooterLink = {
  label: string;
  href: string;
  icon: LucideIcon;
};

// Targets that are not built yet are left out instead of linking to a 404.
// Add the route here when the page exists.
const pendingTargets = new Set(["/properties", "#contact"]);

const toFooterHref = (href: string) =>
  href.startsWith("#") ? `/${href}` : href;

function fromNav(labels: string[]): FooterLink[] {
  return navItems
    .filter((item) => labels.includes(item.label))
    .filter((item) => !pendingTargets.has(item.href))
    .map((item) => ({
      label: item.label,
      href: toFooterHref(item.href),
      icon: item.icon,
    }));
}

export const quickLinks = fromNav([
  "হোম",
  "বাসা দেখুন",
  "আবাসনের ধরন",
  "আমাদের বিশেষত্ব",
  "আমাদের কথা",
]);

// Terms, privacy and help-centre pages do not exist yet; set `href` once they do.
const plannedSupport: {
  label: string;
  href: string | null;
  icon: LucideIcon;
}[] = [
  { label: "নিয়ম ও শর্তাবলি", href: null, icon: FileText },
  { label: "গোপনীয়তা নীতি", href: null, icon: FileText },
  { label: "সহায়তা কেন্দ্র", href: null, icon: Headset },
];

export const supportLinks: FooterLink[] = [
  ...fromNav(["সাধারণ জিজ্ঞাসা"]),
  ...plannedSupport.flatMap((item) =>
    item.href ? [{ label: item.label, href: item.href, icon: item.icon }] : [],
  ),
];

export const footerBrand = {
  description: "নিরাপদ, স্বচ্ছ ও আধুনিক আবাসন ব্যবস্থাপনা সমাধান।",
};

export const footerContact = siteContact;
