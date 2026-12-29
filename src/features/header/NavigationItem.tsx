import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./navigation.data";
import s from "./header.module.css";

type Props = { item: NavItem; active: boolean; onNavigate?: () => void };

export function NavigationItem({ item, active, onNavigate }: Props) {
  const Icon = item.icon;
  const pathname = usePathname();
  const onHome = pathname === "/";
  // Section links only scroll on the homepage; elsewhere they go there first.
  const href =
    !onHome && item.href.startsWith("#") ? `/${item.href}` : item.href;
  // The scroll-spy only knows the homepage; other pages match by path.
  const isCurrent = onHome
    ? active
    : item.href !== "/" &&
      !item.href.startsWith("#") &&
      pathname.startsWith(item.href);
  return (
    <Link
      href={href}
      className={s.navLink}
      aria-current={isCurrent ? "page" : undefined}
      data-active={isCurrent}
      onClick={onNavigate}
    >
      <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
      <span>{item.label}</span>
    </Link>
  );
}
