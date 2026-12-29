"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth/client";
import p from "../../dashboard/pages/pages.module.css";
import { Field } from "../../dashboard/pages/Ui";
import { kindName, offerTitle, type PublicOffer } from "../../properties/api";
import type { TargetRef } from "./types";

type Props = {
  value: Pick<TargetRef, "kind" | "id"> | null;
  onChange: (v: Pick<TargetRef, "kind" | "id"> | null) => void;
  label?: string;
};

/** Pick one of the places that can be rented right now (same list the website shows). */
export function TargetPicker({ value, onChange, label = "কোন আবাসন" }: Props) {
  const [offers, setOffers] = useState<PublicOffer[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api
      .get<PublicOffer[]>("/properties/")
      .then(setOffers)
      .catch(() => setFailed(true));
  }, []);

  if (failed)
    return <p className={p.formError}>খালি আবাসনের তালিকা আনা যায়নি।</p>;

  return (
    <Field label={label}>
      <select
        value={value ? `${value.kind}:${value.id}` : ""}
        onChange={(e) => {
          const [kind, id] = e.target.value.split(":");
          onChange(
            e.target.value
              ? { kind: kind as TargetRef["kind"], id: Number(id) }
              : null,
          );
        }}
      >
        <option value="">
          {offers === null
            ? "লোড হচ্ছে…"
            : offers.length === 0
              ? "এখন কোনো খালি আবাসন নেই"
              : "বাছাই করুন"}
        </option>
        {(offers ?? []).map((o) => (
          <option key={`${o.kind}:${o.id}`} value={`${o.kind}:${o.id}`}>
            [{kindName[o.kind]}] {offerTitle(o)} — ৳{Number(o.rent)}
          </option>
        ))}
      </select>
    </Field>
  );
}
