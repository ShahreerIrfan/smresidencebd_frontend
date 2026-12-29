import type { Metadata } from "next";
import { LegalPage } from "@/features/legal/LegalPage";

export const metadata: Metadata = {
  title: "নিয়ম ও শর্তাবলি | এস এম রেসিডেন্স",
  robots: { index: false },
};

export default function TermsPage() {
  return <LegalPage title="নিয়ম ও শর্তাবলি" />;
}
