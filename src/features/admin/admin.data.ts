import {
  Bell,
  Building2,
  ClipboardCheck,
  ClipboardList,
  KeyRound,
  LayoutDashboard,
  Sparkles,
  Utensils,
  Wallet,
} from "lucide-react";
import type { DashboardNavItem } from "../dashboard/dashboard.data";

export const adminNav: DashboardNavItem[] = [
  {
    label: "ওভারভিউ",
    href: "/admin",
    icon: LayoutDashboard,
    title: "ওভারভিউ",
    exact: true,
  },
  {
    label: "আবেদন",
    href: "/admin/applications",
    icon: ClipboardList,
    title: "ভাড়ার আবেদন",
  },
  {
    label: "ভাড়াটিয়া",
    href: "/admin/tenancies",
    icon: KeyRound,
    title: "ভাড়াটিয়া ও চুক্তি",
  },
  {
    label: "ভাড়া ও পেমেন্ট",
    href: "/admin/payments",
    icon: Wallet,
    title: "ভাড়া ও পেমেন্ট",
  },
  {
    label: "বিল্ডিং ও আবাসন",
    href: "/admin/buildings",
    icon: Building2,
    title: "বিল্ডিং ও আবাসন",
  },
  {
    label: "মিল ম্যানেজমেন্ট",
    href: "/admin/meal-management",
    icon: Utensils,
    title: "মিল ম্যানেজমেন্ট",
  },
  {
    label: "সেবা অনুরোধ",
    href: "/admin/service-requests",
    icon: ClipboardCheck,
    title: "সেবা অনুরোধ ও অভিযোগ",
  },
  {
    label: "নোটিশ",
    href: "/admin/notices",
    icon: Bell,
    title: "নোটিশ ও ঘোষণা",
  },
  {
    label: "সুবিধাসমূহ",
    href: "/admin/amenities",
    icon: Sparkles,
    title: "সুবিধাসমূহ",
  },
];
