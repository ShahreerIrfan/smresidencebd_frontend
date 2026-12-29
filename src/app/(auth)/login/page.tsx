import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/LoginForm";
import { safeNext } from "@/features/auth/safe-next";

export const metadata: Metadata = {
  title: "লগইন | এস এম রেসিডেন্স",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return <LoginForm next={safeNext(next)} />;
}
