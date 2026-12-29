"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import logo from "../../../public/images/logo.svg";
import { ApiError } from "@/lib/auth/api-client";
import { useAuth } from "./AuthProvider";
import s from "./login.module.css";
import { safeNext } from "./safe-next";

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401)
      return "ইমেইল বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।";
    if (error.status === 429)
      return "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।";
    return "লগইন করা যায়নি। একটু পরে আবার চেষ্টা করুন।";
  }
  return "সার্ভারের সাথে সংযোগ করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।";
}

export function LoginForm({
  next,
  notice,
}: {
  next?: string;
  notice?: string;
}) {
  const { login, status, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in (session restored from the cookie): skip the form.
  useEffect(() => {
    if (status === "authenticated" && user)
      router.replace(safeNext(next, user.role));
  }, [status, user, next, router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const signedIn = await login(email.trim(), password);
      router.replace(safeNext(next, signedIn.role));
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <main className={s.page}>
      <div className={s.card}>
        <Link href="/" className={s.logo} aria-label="এস এম রেসিডেন্স — হোম">
          <Image src={logo} alt="এস এম রেসিডেন্স" preload />
        </Link>

        <h1 className={s.title}>স্বাগতম</h1>
        <p className={s.subtitle}>আপনার অ্যাকাউন্টে লগইন করুন</p>

        <form onSubmit={onSubmit} className={s.form} noValidate>
          {notice === "password" && !error && (
            <p role="status" className={s.notice}>
              পাসওয়ার্ড বদলানো হয়েছে। নতুন পাসওয়ার্ড দিয়ে লগইন করুন।
            </p>
          )}
          {error && (
            <p role="alert" className={s.error}>
              {error}
            </p>
          )}

          <label className={s.field}>
            <span>ইমেইল</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label className={s.field}>
            <span>পাসওয়ার্ড</span>
            <div className={s.passwordWrap}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className={s.toggle}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"}
              >
                {showPassword ? (
                  <EyeOff size={20} aria-hidden="true" />
                ) : (
                  <Eye size={20} aria-hidden="true" />
                )}
              </button>
            </div>
          </label>

          <button
            type="submit"
            className={s.submit}
            disabled={submitting || !email || !password}
          >
            {submitting ? (
              <>
                <Loader2 size={20} className={s.spin} aria-hidden="true" />
                অপেক্ষা করুন…
              </>
            ) : (
              "লগইন"
            )}
          </button>
        </form>

        <p className={s.switch}>
          নতুন আবাসিক? <Link href={`/register`}>অ্যাকাউন্ট খুলুন</Link>
        </p>

        <Link href="/" className={s.back}>
          ← হোমে ফিরে যান
        </Link>
      </div>
    </main>
  );
}
