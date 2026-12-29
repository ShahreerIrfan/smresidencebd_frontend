import type { Metadata } from "next";
import { LegalPage } from "@/features/legal/LegalPage";

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি | এস এম রেসিডেন্স",
  robots: { index: false },
};

export default function PrivacyPage() {
  return <LegalPage title="গোপনীয়তা নীতি" />;
}
