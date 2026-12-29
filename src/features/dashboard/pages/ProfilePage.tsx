"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { fieldErrors, generalError } from "@/lib/api-errors";
import { api } from "@/lib/auth/client";
import { useDashboard } from "../DashboardProvider";
import type { Profile } from "./api-types";
import {
  documentTypes,
  joinAddress,
  occupationTypes,
  roomTypes,
} from "./labels";
import s from "./pages.module.css";
import { Field, Loading, LoadError } from "./Ui";

export function ProfilePage() {
  const { reload: reloadDashboard } = useDashboard();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    setFailed(false);
    try {
      const data = await api.get<Profile>("/me/profile/");
      setProfile(data);
      setFullName(data.full_name);
      setMobile(data.mobile ?? "");
    } catch {
      setFailed(true);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setGeneral(null);
    setSaved(false);
    try {
      const body = new FormData();
      body.set("full_name", fullName.trim());
      body.set("mobile", mobile.trim());
      const file = fileRef.current?.files?.[0];
      if (file) body.set("avatar", file);
      const data = await api.request<Profile>("/me/profile/", {
        method: "PATCH",
        body,
      });
      setProfile(data);
      setMobile(data.mobile ?? "");
      if (fileRef.current) fileRef.current.value = "";
      setSaved(true);
      void reloadDashboard(); // name/avatar in the sidebar
    } catch (err) {
      const f = fieldErrors(err);
      setErrors(f);
      if (Object.keys(f).length === 0) setGeneral(generalError(err));
    } finally {
      setBusy(false);
    }
  }

  if (failed) return <LoadError onRetry={() => void load()} />;
  if (!profile) return <Loading />;
  const cp = profile.customer_profile;

  return (
    <div className={s.stack}>
      <section className={s.panel} aria-labelledby="profile-title">
        <h2 id="profile-title" className={s.panelTitle}>
          আমার তথ্য
        </h2>
        <form className={s.form} onSubmit={save}>
          {saved && (
            <p className={s.success} role="status">
              তথ্য সংরক্ষণ করা হয়েছে।
            </p>
          )}
          {general && (
            <p className={s.formError} role="alert">
              {general}
            </p>
          )}
          <div className={s.avatarRow}>
            {profile.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatar} alt="" className={s.avatarBig} />
            ) : (
              <span className={s.avatarBig} aria-hidden="true">
                {profile.full_name.trim().charAt(0) || "?"}
              </span>
            )}
            <Field label="প্রোফাইল ছবি (সর্বোচ্চ ২ MB)" error={errors.avatar}>
              <input ref={fileRef} type="file" accept="image/*" />
            </Field>
          </div>
          <div className={s.grid2}>
            <Field label="পূর্ণ নাম" error={errors.full_name}>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </Field>
            <Field label="মোবাইল নম্বর" error={errors.mobile}>
              <input
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                inputMode="tel"
                placeholder="01XXXXXXXXX"
              />
            </Field>
            <Field label="ইমেইল (পরিবর্তনযোগ্য নয়)">
              <input value={profile.email} disabled />
            </Field>
          </div>
          <button type="submit" className={s.button} disabled={busy}>
            {busy ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
          </button>
        </form>
      </section>

      {cp && (
        <section className={s.panel} aria-labelledby="details-title">
          <h2 id="details-title" className={s.panelTitle}>
            নিবন্ধনের তথ্য
          </h2>
          <dl className={s.facts}>
            <div>
              <dt>আবাসনের ধরন</dt>
              <dd>{roomTypes[cp.rental_preference] ?? cp.rental_preference}</dd>
            </div>
            <div>
              <dt>পরিচয়পত্র</dt>
              <dd>
                {documentTypes[cp.document_type] ?? cp.document_type} —{" "}
                {cp.document_number_masked}
              </dd>
            </div>
            <div>
              <dt>স্থায়ী ঠিকানা</dt>
              <dd>
                {joinAddress(
                  cp.permanent_address,
                  cp.permanent_upazila,
                  cp.permanent_district,
                )}
              </dd>
            </div>
            <div>
              <dt>বর্তমান ঠিকানা</dt>
              <dd>
                {joinAddress(
                  cp.current_address,
                  cp.current_upazila,
                  cp.current_district,
                )}
              </dd>
            </div>
            <div>
              <dt>পেশা</dt>
              <dd>
                {occupationTypes[cp.occupation_type] ?? cp.occupation_type}
                {cp.institution ? ` — ${cp.institution}` : ""}
              </dd>
            </div>
            <div>
              <dt>জরুরি যোগাযোগ</dt>
              <dd>
                {cp.emergency_contact_name} ({cp.emergency_contact_relationship}
                ) — {cp.emergency_contact_mobile}
              </dd>
            </div>
          </dl>
          <p className={s.muted} style={{ marginTop: 12 }}>
            এই তথ্য বদলাতে চাইলে ম্যানেজমেন্টের সাথে যোগাযোগ করুন।
          </p>
        </section>
      )}
    </div>
  );
}
