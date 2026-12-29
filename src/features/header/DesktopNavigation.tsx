"use client";

import { useActiveHref } from "./ActiveSection";
import { NavigationItem } from "./NavigationItem";
import { navItems } from "./navigation.data";
import s from "./header.module.css";

export function DesktopNavigation() {
  const active = useActiveHref();
  return (
    <nav aria-label="প্রধান মেনু" className={s.desktopNav}>
      <ul>
        {navItems.map((item) => (
          <li key={item.href}>
            <NavigationItem item={item} active={active === item.href} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
