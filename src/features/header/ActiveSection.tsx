"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { navItems } from "./navigation.data";

const ActiveHrefContext = createContext("/");

export const useActiveHref = () => useContext(ActiveHrefContext);

const sectionIds = navItems
  .map((item) => item.href)
  .filter((href) => href.startsWith("#"))
  .map((href) => href.slice(1));

export function ActiveSectionProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState("/");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = "/";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = `#${id}`;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <ActiveHrefContext.Provider value={active}>
      {children}
    </ActiveHrefContext.Provider>
  );
}
