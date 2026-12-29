import type { ReactNode } from "react";
import { Footer } from "@/features/footer/Footer";

export default function PublicLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <>
      {children}
      <Footer />
    </>
  );
}
