import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/anek-bangla/standard.css";
import "@fontsource/galada/400.css";
import { AuthProvider } from "@/features/auth/AuthProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "এস এম রেসিডেন্স | ঢাকায় সিট, রুম ও ফ্ল্যাট ভাড়া",
  description:
    "ধানমন্ডি, মিরপুর ও উত্তরায় সিট, রুম আর পুরো ফ্ল্যাট ভাড়া। খালি বাসা দেখুন, অনলাইনে আবেদন করুন।",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="bn">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
