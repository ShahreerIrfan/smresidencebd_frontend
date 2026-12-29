import Link from "next/link";
import type { FooterLink } from "./footer.data";
import s from "./footer.module.css";

export function FooterLinkList({ links }: { links: FooterLink[] }) {
  return (
    <ul className={s.linkList}>
      {links.map(({ label, href, icon: Icon }) => (
        <li key={label}>
          <Link href={href}>
            <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
