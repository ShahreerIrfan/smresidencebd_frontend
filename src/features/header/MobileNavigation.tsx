"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { useActiveHref } from "./ActiveSection";
import { AuthButtons } from "./AuthButtons";
import { NavigationItem } from "./NavigationItem";
import { SocialLinks } from "./SocialLinks";
import { navItems } from "./navigation.data";
import s from "./header.module.css";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const active = useActiveHref();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const drawer = drawerRef.current;
    const focusables = () =>
      Array.from(
        drawer?.querySelectorAll<HTMLElement>("a[href], button") ?? [],
      );
    focusables()[0]?.focus();
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      } else if (event.key === "Tab") {
        const items = focusables();
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        className={s.menuButton}
        aria-label="মেনু খুলুন"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
      >
        <Menu size={26} aria-hidden="true" />
      </button>

      <div className={s.drawerRoot} data-open={open}>
        <div className={s.backdrop} onClick={close} aria-hidden="true" />
        <div
          id="mobile-menu"
          ref={drawerRef}
          className={s.drawer}
          role="dialog"
          aria-modal="true"
          aria-label="প্রধান মেনু"
          inert={!open}
        >
          <button
            type="button"
            className={s.closeButton}
            aria-label="মেনু বন্ধ করুন"
            onClick={close}
          >
            <X size={24} aria-hidden="true" />
          </button>
          <nav aria-label="মোবাইল মেনু">
            <ul>
              {navItems.map((item) => (
                <li key={item.href}>
                  <NavigationItem
                    item={item}
                    active={active === item.href}
                    onNavigate={() => setOpen(false)}
                  />
                </li>
              ))}
            </ul>
          </nav>
          <AuthButtons onNavigate={() => setOpen(false)} />
          <SocialLinks className={s.drawerSocial} />
        </div>
      </div>
    </>
  );
}
