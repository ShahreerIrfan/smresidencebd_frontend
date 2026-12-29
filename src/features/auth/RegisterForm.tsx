"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import logo from "../../../public/images/logo.svg";
import { fieldErrors, generalError } from "@/lib/api-errors";
import { useAuth } from "./AuthProvider";
import s from "./login.module.css";

const roomOptions = [
  ["SEAT", "সিট"],
  ["ROOM", "রুম"],
  ["FULL_FLAT", "ফুল ফ্ল্যাট"],
] as const;

const documentOptions = [
  ["NID", "জাতীয় পরিচয়পত্র (NID)"],
  ["PASSPORT", "পাসপোর্ট"],
  ["BIRTH_REG", "জন্মনিবন্ধন"],
] as const;

type Values = {
  full_name: string;
  email: string;
  password: string;
  mobile: string;
  rental_preference: string;
  document_type: string;
  document_number: string;
  permanent_address: string;
  current_address: string;
  same_as_permanent: boolean;
  occupation: string;
  emergency_contact_name: string;
  emergency_contact_relationship: string;
  emergency_contact_mobile: string;
  accept: boolean;
};

const initial: Values = {
  full_name: "",
  email: "",
  password: "",
  mobile: "",
  rental_preference: "ROOM",
  document_type: "NID",
  document_number: "",
  permanent_address: "",
  current_address: "",
  same_as_permanent: false,
  occupation: "",
  emergency_contact_name: "",
  emergency_contact_relationship: "",
  emergency_contact_mobile: "",
  accept: false,
};

function Field({
  label,
  error,
  full,
  children,
}: {
  label: string;
  error?: string;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`${s.field} ${full ? s.full : ""}`}>
      <span>{label}</span>
      {children}
      {error && <span className={s.fieldError}>{error}</span>}
    </label>
  );
}

export function RegisterForm() {
  const { register, status } = useAuth();
  const router = useRouter();
  const [v, setV] = useState<Values>(initial);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);

  const set =
    <K extends keyof Values>(key: K) =>
    (value: Values[K]) =>
      setV((prev) => ({ ...prev, [key]: value }));
  const text =
    (key: Exclude<keyof Values, "same_as_permanent" | "accept">) =>
    (e: { target: { value: string } }) =>
      set(key)(e.target.value);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErrors({});
    setGeneral(null);
    const { accept, ...rest } = v;
    try {
      await register({
        ...rest,
        email: v.email.trim(),
        full_name: v.full_name.trim(),
        accept_terms: accept,
        accept_privacy: accept,
      });
      router.replace("/dashboard");
    } catch (err) {
      const f = fieldErrors(err);
      // The two consent flags share one checkbox.
      if (f.accept_terms || f.accept_privacy)
        f.accept = "চালিয়ে যেতে সম্মতি দিতে হবে।";
      setErrors(f);
      setGeneral(generalError(err));
      setBusy(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <main className={s.page}>
      <div className={`${s.card} ${s.wide}`}>
        <Link href="/" className={s.logo} aria-label="এস এম রেসিডেন্স — হোম">
          <Image src={logo} alt="এস এম রেসিডেন্স" preload />
        </Link>
        <h1 className={s.title}>নতুন অ্যাকাউন্ট খুলুন</h1>
        <p className={s.subtitle}>আবাসিক হিসেবে নিবন্ধন করুন</p>

        <form onSubmit={onSubmit} className={s.form}>
          {general && (
            <p role="alert" className={s.error}>
              {general}
            </p>
          )}

          <h2 className={s.section}>ব্যক্তিগত তথ্য</h2>
          <div className={s.grid}>
            <Field label="পূর্ণ নাম" error={errors.full_name}>
              <input
                value={v.full_name}
                onChange={text("full_name")}
                autoComplete="name"
                required
              />
            </Field>
            <Field label="মোবাইল নম্বর" error={errors.mobile}>
              <input
                value={v.mobile}
                onChange={text("mobile")}
                inputMode="tel"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
              />
            </Field>
            <Field label="ইমেইল" error={errors.email}>
              <input
                type="email"
                value={v.email}
                onChange={text("email")}
                autoComplete="email"
                required
              />
            </Field>
            <Field label="পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" error={errors.password}>
              <input
                type="password"
                value={v.password}
                onChange={text("password")}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </Field>
            <Field label="যে ধরনের আবাসন চান" error={errors.rental_preference}>
              <select
                value={v.rental_preference}
                onChange={text("rental_preference")}
              >
                {roomOptions.map(([val, l]) => (
                  <option key={val} value={val}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="পেশা (ঐচ্ছিক)" error={errors.occupation}>
              <input value={v.occupation} onChange={text("occupation")} />
            </Field>
          </div>

          <h2 className={s.section}>পরিচয়পত্র</h2>
          <div className={s.grid}>
            <Field label="পরিচয়পত্রের ধরন" error={errors.document_type}>
              <select value={v.document_type} onChange={text("document_type")}>
                {documentOptions.map(([val, l]) => (
                  <option key={val} value={val}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="পরিচয়পত্রের নম্বর" error={errors.document_number}>
              <input
                value={v.document_number}
                onChange={text("document_number")}
                required
              />
            </Field>
          </div>

          <h2 className={s.section}>ঠিকানা</h2>
          <div className={s.grid}>
            <Field label="স্থায়ী ঠিকানা" error={errors.permanent_address} full>
              <textarea
                value={v.permanent_address}
                onChange={text("permanent_address")}
                required
              />
            </Field>
            <label className={`${s.check} ${s.full}`}>
              <input
                type="checkbox"
                checked={v.same_as_permanent}
                onChange={(e) => set("same_as_permanent")(e.target.checked)}
              />
              <span>বর্তমান ঠিকানা স্থায়ী ঠিকানার মতোই</span>
            </label>
            {!v.same_as_permanent && (
              <Field
                label="বর্তমান ঠিকানা (ঐচ্ছিক)"
                error={errors.current_address}
                full
              >
                <textarea
                  value={v.current_address}
                  onChange={text("current_address")}
                />
              </Field>
            )}
          </div>

          <h2 className={s.section}>জরুরি যোগাযোগ</h2>
          <div className={s.grid}>
            <Field label="নাম" error={errors.emergency_contact_name}>
              <input
                value={v.emergency_contact_name}
                onChange={text("emergency_contact_name")}
                required
              />
            </Field>
            <Field label="সম্পর্ক" error={errors.emergency_contact_relationship}>
              <input
                value={v.emergency_contact_relationship}
                onChange={text("emergency_contact_relationship")}
                placeholder="যেমন: বাবা, ভাই"
                required
              />
            </Field>
            <Field label="মোবাইল নম্বর" error={errors.emergency_contact_mobile}>
              <input
                value={v.emergency_contact_mobile}
                onChange={text("emergency_contact_mobile")}
                inputMode="tel"
                placeholder="01XXXXXXXXX"
                required
              />
            </Field>
          </div>

          <label className={s.check}>
            <input
              type="checkbox"
              checked={v.accept}
              onChange={(e) => set("accept")(e.target.checked)}
              required
            />
            <span>
              আমি নিয়ম ও শর্তাবলি এবং গোপনীয়তা নীতিতে সম্মত আছি।
              {errors.accept && (
                <>
                  <br />
                  <span className={s.fieldError}>{errors.accept}</span>
                </>
              )}
            </span>
          </label>

          <button type="submit" className={s.submit} disabled={busy}>
            {busy ? "অপেক্ষা করুন…" : "অ্যাকাউন্ট খুলুন"}
          </button>
        </form>

        <p className={s.switch}>
          আগেই অ্যাকাউন্ট আছে? <Link href="/login">লগইন করুন</Link>
        </p>
      </div>
    </main>
  );
}
