import Link from "next/link";
import { Header } from "@/features/header/Header";
import s from "./legal.module.css";

/**
 * Shell for the Terms / Privacy pages. The legal text itself is written and
 * supplied by the business; until `children` is passed, a notice is shown.
 */
export function LegalPage({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className={s.page}>
        <h1 className={s.title}>{title}</h1>
        {children ?? (
          <p className={s.notice}>
            এই পেজের লেখা শীঘ্রই প্রকাশ করা হবে। প্রয়োজনে ম্যানেজমেন্টের সাথে যোগাযোগ
            করুন।
          </p>
        )}
        <Link href="/" className={s.back}>
          হোমে ফিরে যান
        </Link>
      </main>
    </>
  );
}
