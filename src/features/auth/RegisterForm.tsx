"use client";

import { Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import logo from "../../../public/images/logo.svg";
import { fieldErrors, generalError } from "@/lib/api-errors";
import { toBn } from "@/lib/format";
import { useAuth } from "./AuthProvider";
import s from "./login.module.css";
import {
  compact,
  stepOfFirstError,
  validateStep,
  type RegisterValues,
} from "./register-validation";

const rentalOptions = [
  ["SEAT", "সিট", "শেয়ার করা রুমে একটি সিট"],
  ["ROOM", "রুম", "একটি পুরো রুম"],
  ["FULL_FLAT", "ফুল ফ্ল্যাট", "পুরো ফ্ল্যাট"],
] as const;

const documentOptions = [
  ["NID", "জাতীয় পরিচয়পত্র (NID)", "NID নম্বর"],
  ["PASSPORT", "পাসপোর্ট", "পাসপোর্ট নম্বর"],
  ["BIRTH_REG", "জন্মনিবন্ধন", "জন্মনিবন্ধন নম্বর"],
] as const;

const occupationOptions = [
  ["STUDENT", "শিক্ষার্থী"],
  ["JOB", "চাকরিজীবী"],
  ["BUSINESS", "ব্যবসায়ী"],
  ["OTHER", "অন্যান্য"],
] as const;

const steps = ["অ্যাকাউন্ট", "ভাড়া ও পরিচয়", "জরুরি যোগাযোগ"];

const initial: RegisterValues = {
  full_name: "",
  mobile: "",
  email: "",
  password: "",
  rental_preference: "",
  document_type: "NID",
  document_number: "",
  permanent_address: "",
  permanent_upazila: "",
  permanent_district: "",
  same_as_permanent: true,
  current_address: "",
  current_upazila: "",
  current_district: "",
  occupation_type: "",
  institution: "",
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
  const [step, setStep] = useState(0);
  const [v, setV] = useState<RegisterValues>(initial);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);

  const set =
    <K extends keyof RegisterValues>(key: K) =>
    (value: RegisterValues[K]) =>
      setV((prev) => ({ ...prev, [key]: value }));
  const text =
    (key: Exclude<keyof RegisterValues, "same_as_permanent" | "accept">) =>
    (e: { target: { value: string } }) =>
      set(key)(e.target.value);

  function goTo(next: number) {
    setStep(next);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const found = validateStep(step, v);
    setErrors(found);
    setGeneral(null);
    if (Object.keys(found).length) return;
    if (step < steps.length - 1) return goTo(step + 1);

    setBusy(true);
    const { accept, ...rest } = v;
    try {
      await register({
        ...rest,
        full_name: v.full_name.trim(),
        email: v.email.trim(),
        mobile: compact(v.mobile),
        emergency_contact_mobile: compact(v.emergency_contact_mobile),
        document_number: compact(v.document_number).toUpperCase(),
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
      goTo(stepOfFirstError(f));
    }
  }

  const documentLabel =
    documentOptions.find(([val]) => val === v.document_type)?.[2] ??
    "পরিচয়পত্রের নম্বর";

  return (
    <main className={s.page}>
      <div className={`${s.card} ${s.wide}`}>
        <Link href="/" className={s.logo} aria-label="এস এম রেসিডেন্স — হোম">
          <Image src={logo} alt="এস এম রেসিডেন্স" preload />
        </Link>
        <h1 className={s.title}>নতুন অ্যাকাউন্ট খুলুন</h1>
        <p className={s.subtitle}>আবাসিক হিসেবে নিবন্ধন করুন</p>

        <div ref={top} className={s.scrollTarget} />
        <ol className={s.steps} aria-label="ধাপ">
          {steps.map((label, i) => (
            <li
              key={label}
              className={`${s.stepItem} ${i === step ? s.stepNow : ""} ${i < step ? s.stepDone : ""}`}
              aria-current={i === step ? "step" : undefined}
            >
              <span className={s.stepNum}>{toBn(i + 1)}</span>
              <span className={s.stepLabel}>{label}</span>
            </li>
          ))}
        </ol>

        <form onSubmit={onSubmit} className={s.form} noValidate>
          {general && (
            <p role="alert" className={s.error}>
              {general}
            </p>
          )}

          {step === 0 && (
            <div className={s.grid}>
              <Field
                label="পূর্ণ নাম (পরিচয়পত্র অনুযায়ী)"
                error={errors.full_name}
                full
              >
                <input
                  value={v.full_name}
                  onChange={text("full_name")}
                  autoComplete="name"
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
              <Field label="ইমেইল (লগইনে ব্যবহার হবে)" error={errors.email}>
                <input
                  type="email"
                  value={v.email}
                  onChange={text("email")}
                  autoComplete="email"
                />
              </Field>
              <Field
                label="পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)"
                error={errors.password}
                full
              >
                <div className={s.passwordWrap}>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={v.password}
                    onChange={text("password")}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className={s.toggle}
                    onClick={() => setShowPassword((x) => !x)}
                    aria-label={
                      showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={20} aria-hidden="true" />
                    ) : (
                      <Eye size={20} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </Field>
            </div>
          )}

          {step === 1 && (
            <>
              <fieldset className={s.rentalSet}>
                <legend className={s.legend}>কী ধরনের ভাড়া চান?</legend>
                <div className={s.rentalGrid}>
                  {rentalOptions.map(([val, label, hint]) => (
                    <label
                      key={val}
                      className={`${s.rentalCard} ${v.rental_preference === val ? s.rentalOn : ""}`}
                    >
                      <input
                        type="radio"
                        name="rental_preference"
                        value={val}
                        checked={v.rental_preference === val}
                        onChange={() => set("rental_preference")(val)}
                      />
                      <strong>{label}</strong>
                      <span>{hint}</span>
                    </label>
                  ))}
                </div>
                {errors.rental_preference && (
                  <span className={s.fieldError}>
                    {errors.rental_preference}
                  </span>
                )}
              </fieldset>

              <h2 className={s.section}>পরিচয়পত্র</h2>
              <div className={s.grid}>
                <Field label="পরিচয়পত্রের ধরন" error={errors.document_type}>
                  <select
                    value={v.document_type}
                    onChange={text("document_type")}
                  >
                    {documentOptions.map(([val, l]) => (
                      <option key={val} value={val}>
                        {l}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={documentLabel} error={errors.document_number}>
                  <input
                    value={v.document_number}
                    onChange={text("document_number")}
                    autoComplete="off"
                  />
                </Field>
              </div>

              <h2 className={s.section}>স্থায়ী ঠিকানা</h2>
              <div className={s.grid}>
                <Field
                  label="বাড়ি / রোড / গ্রাম"
                  error={errors.permanent_address}
                  full
                >
                  <input
                    value={v.permanent_address}
                    onChange={text("permanent_address")}
                  />
                </Field>
                <Field label="থানা / উপজেলা" error={errors.permanent_upazila}>
                  <input
                    value={v.permanent_upazila}
                    onChange={text("permanent_upazila")}
                  />
                </Field>
                <Field label="জেলা" error={errors.permanent_district}>
                  <input
                    value={v.permanent_district}
                    onChange={text("permanent_district")}
                  />
                </Field>
              </div>

              <h2 className={s.section}>বর্তমান ঠিকানা</h2>
              <div className={s.grid}>
                <label className={`${s.check} ${s.full}`}>
                  <input
                    type="checkbox"
                    checked={v.same_as_permanent}
                    onChange={(e) => set("same_as_permanent")(e.target.checked)}
                  />
                  <span>স্থায়ী ঠিকানার মতোই</span>
                </label>
                {!v.same_as_permanent && (
                  <>
                    <Field
                      label="বাড়ি / রোড / এলাকা"
                      error={errors.current_address}
                      full
                    >
                      <input
                        value={v.current_address}
                        onChange={text("current_address")}
                      />
                    </Field>
                    <Field label="থানা / উপজেলা" error={errors.current_upazila}>
                      <input
                        value={v.current_upazila}
                        onChange={text("current_upazila")}
                      />
                    </Field>
                    <Field label="জেলা" error={errors.current_district}>
                      <input
                        value={v.current_district}
                        onChange={text("current_district")}
                      />
                    </Field>
                  </>
                )}
              </div>

              <h2 className={s.section}>পেশা</h2>
              <div className={s.grid}>
                <Field label="পেশা" error={errors.occupation_type}>
                  <select
                    value={v.occupation_type}
                    onChange={text("occupation_type")}
                  >
                    <option value="">বাছাই করুন</option>
                    {occupationOptions.map(([val, l]) => (
                      <option key={val} value={val}>
                        {l}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label={
                    v.occupation_type === "STUDENT"
                      ? "শিক্ষাপ্রতিষ্ঠানের নাম (ঐচ্ছিক)"
                      : "কর্মস্থলের নাম (ঐচ্ছিক)"
                  }
                  error={errors.institution}
                >
                  <input value={v.institution} onChange={text("institution")} />
                </Field>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className={`${s.section} ${s.sectionFirst}`}>জরুরি যোগাযোগ</h2>
              <div className={s.grid}>
                <Field
                  label="ব্যক্তির পূর্ণ নাম"
                  error={errors.emergency_contact_name}
                  full
                >
                  <input
                    value={v.emergency_contact_name}
                    onChange={text("emergency_contact_name")}
                  />
                </Field>
                <Field
                  label="সম্পর্ক"
                  error={errors.emergency_contact_relationship}
                >
                  <input
                    value={v.emergency_contact_relationship}
                    onChange={text("emergency_contact_relationship")}
                    placeholder="যেমন: বাবা, ভাই"
                  />
                </Field>
                <Field
                  label="মোবাইল নম্বর"
                  error={errors.emergency_contact_mobile}
                >
                  <input
                    value={v.emergency_contact_mobile}
                    onChange={text("emergency_contact_mobile")}
                    inputMode="tel"
                    placeholder="01XXXXXXXXX"
                  />
                </Field>
              </div>

              <label className={s.check}>
                <input
                  type="checkbox"
                  checked={v.accept}
                  onChange={(e) => set("accept")(e.target.checked)}
                />
                <span>
                  আমি{" "}
                  <Link href="/terms" target="_blank">
                    নিয়ম ও শর্তাবলি
                  </Link>{" "}
                  এবং{" "}
                  <Link href="/privacy" target="_blank">
                    গোপনীয়তা নীতি
                  </Link>{" "}
                  পড়েছি এবং সম্মত আছি।
                  {errors.accept && (
                    <>
                      <br />
                      <span className={s.fieldError}>{errors.accept}</span>
                    </>
                  )}
                </span>
              </label>
            </>
          )}

          <div className={s.actions}>
            {step > 0 && (
              <button
                type="button"
                className={s.secondary}
                onClick={() => goTo(step - 1)}
                disabled={busy}
              >
                পেছনে
              </button>
            )}
            <button type="submit" className={s.submit} disabled={busy}>
              {busy
                ? "অপেক্ষা করুন…"
                : step < steps.length - 1
                  ? "পরের ধাপ"
                  : "অ্যাকাউন্ট খুলুন"}
            </button>
          </div>
        </form>

        <p className={s.switch}>
          আগেই অ্যাকাউন্ট আছে? <Link href="/login">লগইন করুন</Link>
        </p>
      </div>
    </main>
  );
}
