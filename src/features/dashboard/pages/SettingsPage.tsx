"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { fieldErrors, generalError } from "@/lib/api-errors";
import { api } from "@/lib/auth/client";
import { useAuth } from "@/features/auth/AuthProvider";
import s from "./pages.module.css";
import { Field } from "./Ui";

export function SettingsPage() {
  const { logout } = useAuth();
  const router = useRouter();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setGeneral(null);
    if (newPassword !== confirm) {
      setErrors({ confirm: "দুটি পাসওয়ার্ড মিলছে না।" });
      return;
    }
    setBusy(true);
    try {
      await api.post("/me/change-password/", {
        old_password: oldPassword,
        new_password: newPassword,
      });
      // The server revoked every refresh token, so sign in again.
      await logout();
      router.replace("/login?notice=password");
    } catch (err) {
      const f = fieldErrors(err);
      setErrors(f);
      if (Object.keys(f).length === 0) setGeneral(generalError(err));
      setBusy(false);
    }
  }

  return (
    <section className={s.panel} aria-labelledby="password-title">
      <h2 id="password-title" className={s.panelTitle}>
        পাসওয়ার্ড পরিবর্তন
      </h2>
      <form className={s.form} onSubmit={submit} style={{ maxWidth: 460 }}>
        {general && (
          <p className={s.formError} role="alert">
            {general}
          </p>
        )}
        <Field label="বর্তমান পাসওয়ার্ড" error={errors.old_password}>
          <input
            type="password"
            autoComplete="current-password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
          />
        </Field>
        <Field label="নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" error={errors.new_password}>
          <input
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            required
          />
        </Field>
        <Field label="নতুন পাসওয়ার্ড আবার লিখুন" error={errors.confirm}>
          <input
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </Field>
        <p className={s.muted}>
          পাসওয়ার্ড বদলালে সব ডিভাইস থেকে লগআউট হয়ে যাবে, তাই নতুন পাসওয়ার্ড দিয়ে
          আবার লগইন করতে হবে।
        </p>
        <button type="submit" className={s.button} disabled={busy}>
          {busy ? "অপেক্ষা করুন…" : "পাসওয়ার্ড বদলান"}
        </button>
      </form>
    </section>
  );
}
