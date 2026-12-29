import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/noto-serif-bengali/wght.css";
import "@fontsource-variable/noto-sans-bengali/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "এস এম রেসিডেন্স | ঢাকায় নিরাপদ আবাসন",
  description: "ঢাকায় যাচাইকৃত সিট, রুম ও ফ্ল্যাট ভাড়ার বিশ্বস্ত ঠিকানা — এস এম রেসিডেন্স।",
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
