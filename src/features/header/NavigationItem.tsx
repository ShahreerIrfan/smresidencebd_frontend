import Link from "next/link";
import type { NavItem } from "./navigation.data";
import s from "./header.module.css";

type Props = { item: NavItem; active: boolean; onNavigate?: () => void };

export function NavigationItem({ item, active, onNavigate }: Props) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={s.navLink}
      aria-current={active ? "page" : undefined}
      data-active={active}
      onClick={onNavigate}
    >
      <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
      <span>{item.label}</span>
    </Link>
  );
}
