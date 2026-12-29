"use client";

import { useState, type FormEvent } from "react";
import { fieldErrors } from "@/lib/api-errors";
import { api } from "@/lib/auth/client";
import p from "../dashboard/pages/pages.module.css";
import { Field } from "../dashboard/pages/Ui";
import { errorText, orNull } from "./adminApi";
import s from "./admin.module.css";
import type { Amenity, Building } from "./types";

type Props = {
  amenities: Amenity[];
  initial?: Building;
  onSaved: (b: Building) => void;
};

const blank = {
  name: "",
  address: "",
  area: "মহাখালী",
  landmark: "",
  map_lat: "",
  map_lng: "",
  total_floors: "",
  description: "",
  is_active: true,
  amenities: [] as number[],
};

/** Create or edit a building. */
export function BuildingForm({ amenities, initial, onSaved }: Props) {
  const [v, setV] = useState(
    initial
      ? {
          ...initial,
          map_lat: initial.map_lat ?? "",
          map_lng: initial.map_lng ?? "",
          total_floors: initial.total_floors?.toString() ?? "",
        }
      : blank,
  );
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const text =
    (
      key:
        | "name"
        | "address"
        | "area"
        | "landmark"
        | "map_lat"
        | "map_lng"
        | "total_floors"
        | "description",
    ) =>
    (e: { target: { value: string } }) =>
      setV((prev) => ({ ...prev, [key]: e.target.value }));

  function toggle(id: number) {
    setV((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(id)
        ? prev.amenities.filter((x) => x !== id)
        : [...prev.amenities, id],
    }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErrors({});
    setMessage(null);
    setSaved(false);
    const body = {
      name: v.name.trim(),
      address: v.address.trim(),
      area: v.area.trim(),
      landmark: v.landmark.trim(),
      map_lat: orNull(v.map_lat),
      map_lng: orNull(v.map_lng),
      total_floors: v.total_floors === "" ? null : Number(v.total_floors),
      description: v.description,
      is_active: v.is_active,
      amenities: v.amenities,
    };
    try {
      const saved = initial
        ? await api.patch<Building>(`/admin/buildings/${initial.id}/`, body)
        : await api.post<Building>("/admin/buildings/", body);
      setSaved(true);
      onSaved(saved);
      if (!initial) setV(blank);
    } catch (err) {
      setErrors(fieldErrors(err));
      setMessage(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={p.form}>
      {message && (
        <p className={p.formError} role="alert">
          {message}
        </p>
      )}
      {saved && <p className={p.success}>সংরক্ষণ হয়েছে।</p>}
      <div className={p.grid2}>
        <Field label="বিল্ডিংয়ের নাম" error={errors.name}>
          <input value={v.name} onChange={text("name")} required />
        </Field>
        <Field label="এলাকা" error={errors.area}>
          <input value={v.area} onChange={text("area")} required />
        </Field>
        <Field label="ঠিকানা" error={errors.address}>
          <input value={v.address} onChange={text("address")} required />
        </Field>
        <Field label="নিকটস্থ পরিচিত স্থান (ঐচ্ছিক)" error={errors.landmark}>
          <input value={v.landmark} onChange={text("landmark")} />
        </Field>
        <Field label="ম্যাপ — অক্ষাংশ (ঐচ্ছিক)" error={errors.map_lat}>
          <input
            value={v.map_lat}
            onChange={text("map_lat")}
            inputMode="decimal"
            placeholder="23.7781"
          />
        </Field>
        <Field label="ম্যাপ — দ্রাঘিমাংশ (ঐচ্ছিক)" error={errors.map_lng}>
          <input
            value={v.map_lng}
            onChange={text("map_lng")}
            inputMode="decimal"
            placeholder="90.4000"
          />
        </Field>
        <Field label="মোট তলা (ঐচ্ছিক)" error={errors.total_floors}>
          <input
            type="number"
            min={1}
            value={v.total_floors}
            onChange={text("total_floors")}
          />
        </Field>
      </div>
      <Field label="বিবরণ (ঐচ্ছিক)" error={errors.description}>
        <textarea value={v.description} onChange={text("description")} />
      </Field>

      {amenities.length > 0 && (
        <fieldset className={s.amenityBox}>
          <legend>সুবিধা</legend>
          {amenities.map((a) => (
            <label key={a.id} className={s.check}>
              <input
                type="checkbox"
                checked={v.amenities.includes(a.id)}
                onChange={() => toggle(a.id)}
              />
              {a.name}
            </label>
          ))}
        </fieldset>
      )}

      {initial && (
        <label className={s.check}>
          <input
            type="checkbox"
            checked={v.is_active}
            onChange={(e) =>
              setV((prev) => ({ ...prev, is_active: e.target.checked }))
            }
          />
          সক্রিয় (বন্ধ করলে ওয়েবসাইটে কোনো আবাসন দেখাবে না)
        </label>
      )}

      <button className={p.button} disabled={busy}>
        {busy
          ? "সংরক্ষণ হচ্ছে…"
          : initial
            ? "পরিবর্তন সংরক্ষণ করুন"
            : "বিল্ডিং যোগ করুন"}
      </button>
    </form>
  );
}
