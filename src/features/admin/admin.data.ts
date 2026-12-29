import { Building2, LayoutDashboard, Sparkles } from "lucide-react";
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
    label: "বিল্ডিং ও আবাসন",
    href: "/admin/buildings",
    icon: Building2,
    title: "বিল্ডিং ও আবাসন",
  },
  {
    label: "সুবিধাসমূহ",
    href: "/admin/amenities",
    icon: Sparkles,
    title: "সুবিধাসমূহ",
  },
];
