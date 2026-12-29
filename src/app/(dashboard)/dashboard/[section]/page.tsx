import { notFound } from "next/navigation";
import { dashboardNav } from "@/features/dashboard/dashboard.data";
import s from "@/features/dashboard/dashboard.module.css";

// Sections that are in the menu but not built yet. A real page placed at
// dashboard/<section>/page.tsx takes precedence over this one automatically.
export default async function SectionPlaceholder({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const href = `/dashboard/${section}`;
  const title =
    dashboardNav.find((n) => n.href === href)?.title ??
    (section === "applications" ? "নতুন আবেদন" : null);
  if (!title) notFound();
  return <p className={s.note}>“{title}” পেজটি শীঘ্রই যোগ করা হবে।</p>;
}
