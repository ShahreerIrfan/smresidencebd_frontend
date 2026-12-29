import { FileText, TriangleAlert, Wallet, Wrench } from "lucide-react";
import Link from "next/link";
import s from "./home.module.css";

const actions = [
  {
    label: "ভাড়া পরিশোধ",
    href: "/dashboard/payments",
    icon: Wallet,
    tint: "tintGreen",
  },
  {
    label: "সেবা অনুরোধ",
    href: "/dashboard/service-requests",
    icon: Wrench,
    tint: "tintPurple",
  },
  {
    label: "অভিযোগ/সমস্যা",
    href: "/dashboard/service-requests",
    icon: TriangleAlert,
    tint: "tintOrange",
  },
  {
    label: "নতুন আবেদন",
    href: "/dashboard/applications",
    icon: FileText,
    tint: "tintLilac",
  },
] as const;

export function QuickActions() {
  return (
    <section className={s.card} aria-labelledby="quick-actions-title">
      <h2 id="quick-actions-title" className={s.cardTitle}>
        দ্রুত কার্যক্রম
      </h2>
      <ul className={s.actionGrid}>
        {actions.map(({ label, href, icon: Icon, tint }) => (
          <li key={label}>
            <Link href={href} className={`${s.action} ${s[tint]}`}>
              <Icon size={38} strokeWidth={1.5} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
