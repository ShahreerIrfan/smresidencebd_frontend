"use client";

import { useState, useCallback } from "react";
import Link from "next/link";

const navLinks = [
  { href: "/", label: "হোম" },
  { href: "/properties", label: "প্রপার্টি" },
  { href: "/apply", label: "ভাড়ার আবেদন" },
  { href: "/contact", label: "যোগাযোগ" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const close = useCallback(() => setOpen(false), []);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="brand flex items-center gap-3" onClick={close}>
          <span className="mark" aria-hidden="true">
            ⌂
          </span>
          <span>এস এম রেসিডেন্স</span>
        </Link>

        <nav className="nav-desktop" aria-label="প্রধান নেভিগেশন">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions-desktop">
          <Link href="/login" className="btn-text">
            লগইন
          </Link>
          <Link href="/register" className="btn-primary">
            রেজিস্ট্রেশন
          </Link>
        </div>

        <button
          className="hamburger"
          onClick={toggle}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
          type="button"
        >
          <span className={`hamburger-bar ${open ? "hamburger-open" : ""}`} />
        </button>
      </div>

      {open && (
        <nav className="mobile-menu" id="mobile-menu" aria-label="মোবাইল নেভিগেশন">
          <div className="mobile-menu-links">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className="mobile-link" onClick={close}>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="mobile-menu-actions">
            <Link href="/login" className="btn-text mobile-btn" onClick={close}>
              লগইন
            </Link>
            <Link href="/register" className="btn-primary mobile-btn" onClick={close}>
              রেজিস্ট্রেশন
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
