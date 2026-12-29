import { Mail, MapPin, Phone } from "lucide-react";
import { SocialLinks, hasSocialLinks } from "./SocialLinks";
import { siteContact } from "./navigation.data";
import s from "./header.module.css";

export function TopBar() {
  const items = [
    siteContact.phone && {
      key: "phone",
      icon: <Phone size={16} aria-hidden="true" />,
      text: siteContact.phone,
      href: `tel:${siteContact.phone.replace(/[^\d+]/g, "")}`,
    },
    siteContact.email && {
      key: "email",
      icon: <Mail size={16} aria-hidden="true" />,
      text: siteContact.email,
      href: `mailto:${siteContact.email}`,
    },
    siteContact.location && {
      key: "location",
      icon: <MapPin size={16} aria-hidden="true" />,
      text: siteContact.location,
    },
  ].filter((item) => item !== "" && item !== undefined) as {
    key: string;
    icon: React.ReactNode;
    text: string;
    href?: string;
  }[];

  return (
    <div className={s.topBar}>
      <div className={s.topInner}>
        <ul className={s.contactList}>
          {items.map((item) => (
            <li key={item.key}>
              {item.icon}
              {item.href ? <a href={item.href}>{item.text}</a> : item.text}
            </li>
          ))}
        </ul>
        {hasSocialLinks() && (
          <div className={s.follow}>
            <span>আমাদের অনুসরণ করুন</span>
            <SocialLinks />
          </div>
        )}
      </div>
    </div>
  );
}
