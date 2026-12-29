import Link from "next/link";
import { LogIn, UserPlus } from "lucide-react";
import { authRoutes } from "./navigation.data";
import s from "./header.module.css";

export function AuthButtons({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className={s.auth}>
      <Link href={authRoutes.login} className={s.login} onClick={onNavigate}>
        <LogIn size={18} strokeWidth={1.8} aria-hidden="true" />
        লগইন
      </Link>
      <Link
        href={authRoutes.register}
        className={s.register}
        onClick={onNavigate}
      >
        <UserPlus size={18} strokeWidth={1.8} aria-hidden="true" />
        নিবন্ধন
      </Link>
    </div>
  );
}
