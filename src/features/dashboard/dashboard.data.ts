import {
  Bell,
  Building2,
  ClipboardCheck,
  LayoutDashboard,
  Settings,
  User,
  Utensils,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Shows the unread-notice count next to the label. */
  badge?: "notices";
  /** Heading shown in the top bar when the page does not set its own. */
  title: string;
  /** Match only this exact path for the active state. */
  exact?: boolean;
  /** Show only to residents renting a seat. */
  seatOnly?: boolean;
};

export const dashboardNav: DashboardNavItem[] = [
  {
    label: "ড্যাশবোর্ড",
    href: "/dashboard",
    icon: LayoutDashboard,
    title: "ড্যাশবোর্ড",
    exact: true,
  },
  {
    label: "আমার আবাসন",
    href: "/dashboard/residence",
    icon: Building2,
    title: "আমার আবাসন",
  },
  {
    label: "আমার মিল",
    href: "/dashboard/meals",
    icon: Utensils,
    title: "আমার মিল",
    seatOnly: true,
  },
  {
    label: "ভাড়া ও পেমেন্ট",
    href: "/dashboard/payments",
    icon: Wallet,
    title: "ভাড়া ও পেমেন্ট",
  },
  {
    label: "সেবা অনুরোধ",
    href: "/dashboard/service-requests",
    icon: ClipboardCheck,
    title: "সেবা অনুরোধ",
  },
  {
    label: "নোটিশ ও ঘোষণা",
    href: "/dashboard/notices",
    icon: Bell,
    badge: "notices",
    title: "নোটিশ ও ঘোষণা",
  },
  {
    label: "প্রোফাইল",
    href: "/dashboard/profile",
    icon: User,
    title: "প্রোফাইল",
  },
  {
    label: "নিরাপত্তা ও সেটিংস",
    href: "/dashboard/settings",
    icon: Settings,
    title: "নিরাপত্তা ও সেটিংস",
  },
];

export const roleLabels: Record<string, string> = {
  CUSTOMER: "আবাসিক (Resident)",
  ADMIN: "অ্যাডমিন",
};

/** Pages that are reachable but not in the sidebar. */
export const extraTitles: Record<string, string> = {
  "/dashboard/applications": "নতুন আবেদন",
};
