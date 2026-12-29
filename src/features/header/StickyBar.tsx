"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ActiveSectionProvider } from "./ActiveSection";
import s from "./header.module.css";

export function StickyBar({ children }: { children: ReactNode }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      setScrolled(!entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinel} className={s.sentinel} aria-hidden="true" />
      <div className={s.mainBar} data-scrolled={scrolled}>
        <ActiveSectionProvider>{children}</ActiveSectionProvider>
      </div>
    </>
  );
}
