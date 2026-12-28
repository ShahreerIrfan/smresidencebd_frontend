import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/noto-serif-bengali/wght.css";
import "@fontsource-variable/noto-sans-bengali/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "এস এম রেসিডেন্স | নির্মাণাধীন",
  description: "এস এম রেসিডেন্সের নতুন ওয়েবসাইট তৈরির কাজ চলছে।",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
