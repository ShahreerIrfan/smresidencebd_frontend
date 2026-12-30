"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { fieldErrors, generalError } from "@/lib/api-errors";
import { api } from "@/lib/auth/client";
import type { OfferKind } from "./api";
import s from "./properties.module.css";

const ROOM_TYPE_MAP = {
  seat: "SEAT",
  room: "ROOM",
  flat: "FULL_FLAT",
} as const;

export function PropertyApplyBox({
  kind,
  id,
}: {
  kind: OfferKind;
  id: number;
}) {
  const { user, status } = useAuth();
  const [open, setOpen] = useState(false);
  const [moveIn, setMoveIn] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (status === "loading") {
    return (
      <div className={s.applyWrap}>
        <button type="button" className={s.apply} disabled>
          আবেদন করুন
        </button>
      </div>
    );
  }

  if (status !== "authenticated" || !user) {
    const nextUrl = encodeURIComponent(`/properties/${kind}/${id}`);
    return (
      <div className={s.applyWrap}>
        <Link href={`/login?next=${nextUrl}`} className={s.apply}>
          আবেদন করুন
        </Link>
        <p className={s.hint}>
          আবেদন করতে লগইন করা লাগবে। অ্যাকাউন্ট না থাকলে লগইন পেজ থেকে নতুন
          অ্যাকাউন্ট খুলতে পারবেন।
        </p>
      </div>
    );
  }

  if (user.role === "ADMIN") {
    return (
      <div className={s.applyWrap}>
        <p className={s.hint}>
          অ্যাডমিন অ্যাকাউন্ট থেকে আবেদন করা যায় না।{" "}
          <Link href="/admin/applications" className={s.applyLink}>
            আবেদনগুলো দেখুন →
          </Link>
        </p>
      </div>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post("/me/applications/", {
        room_type: ROOM_TYPE_MAP[kind],
        [kind]: id,
        desired_move_in: moveIn || null,
        message: message.trim(),
      });
      setDone(true);
      setOpen(false);
      setMoveIn("");
      setMessage("");
    } catch (err) {
      const f = fieldErrors(err);
      setError(f.non_field_errors ?? generalError(err));
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className={s.applyWrap}>
        <div className={s.applySuccess} role="status">
          <p>
            আপনার আবেদন জমা হয়েছে। ম্যানেজমেন্ট অনুমোদন করলে আপনার ড্যাশবোর্ডে
            বুকড আবাসন দেখতে পাবেন।
          </p>
          <Link href="/dashboard/applications" className={s.applyLink}>
            আবেদনের অবস্থা দেখুন →
          </Link>
        </div>
      </div>
    );
  }

  if (!open) {
    return (
      <div className={s.applyWrap}>
        <button
          type="button"
          className={s.apply}
          onClick={() => setOpen(true)}
        >
          আবেদন করুন
        </button>
      </div>
    );
  }

  return (
    <div className={s.applyWrap}>
      <form className={s.applyForm} onSubmit={submit}>
        <h3>আবেদন জমা দিন</h3>
        {error && (
          <p className={s.applyError} role="alert">
            {error}
          </p>
        )}
        <label className={s.applyField}>
          <span>কবে থেকে উঠতে চান (ঐচ্ছিক)</span>
          <input
            type="date"
            value={moveIn}
            onChange={(e) => setMoveIn(e.target.value)}
          />
        </label>
        <label className={s.applyField}>
          <span>কিছু বলার থাকলে লিখুন (ঐচ্ছিক)</span>
          <textarea
            rows={3}
            placeholder="যেমন: আপনার পেশা বা কোনো প্রশ্ন"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
        <div className={s.applyActions}>
          <button type="submit" className={s.applySubmit} disabled={busy}>
            {busy ? "জমা হচ্ছে…" : "আবেদন নিশ্চিত করুন"}
          </button>
          <button
            type="button"
            className={s.applyCancel}
            disabled={busy}
            onClick={() => {
              setOpen(false);
              setError(null);
            }}
          >
            বাতিল
          </button>
        </div>
      </form>
    </div>
  );
}
