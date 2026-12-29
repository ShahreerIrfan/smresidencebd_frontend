"use client";

import { useEffect, useState, type FormEvent } from "react";
import { fieldErrors, generalError } from "@/lib/api-errors";
import { api } from "@/lib/auth/client";
import { apiUrl } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { Application } from "./api-types";
import { applicationStatus, applicationTone, roomTypes } from "./labels";
import s from "./pages.module.css";
import { Field, Loading, LoadError, MoreButton, Pill } from "./Ui";
import { usePaged } from "./usePaged";

type Offer = {
  kind: "seat" | "room" | "flat";
  id: number;
  building: string;
  block: string;
  flat_number: string;
  room_number: string | null;
  seat_number: string | null;
  rent: string;
};

const FIELD = { seat: "seat", room: "room", flat: "flat" } as const;
const KIND = { seat: "SEAT", room: "ROOM", flat: "FULL_FLAT" } as const;

/** "seat:12" -> {kind, id}; anything else -> null. */
function parseTarget(
  value?: string,
): { kind: Offer["kind"]; id: number } | null {
  const m = /^(seat|room|flat):(\d+)$/.exec(value ?? "");
  return m ? { kind: m[1] as Offer["kind"], id: Number(m[2]) } : null;
}

export function ApplicationsPage({ target }: { target?: string }) {
  const wanted = parseTarget(target);
  const list = usePaged<Application>("/me/applications/");
  const [offer, setOffer] = useState<Offer | null>(null);
  const [roomType, setRoomType] = useState("ROOM");
  const [moveIn, setMoveIn] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Coming from a listing page: pre-fill the chosen seat, room or flat.
  const wantedKind = wanted?.kind;
  const wantedId = wanted?.id;
  useEffect(() => {
    if (!wantedKind || !wantedId) return;
    let cancelled = false;
    fetch(apiUrl(`/properties/${wantedKind}/${wantedId}/`))
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Offer | null) => {
        if (cancelled || !data) return;
        setOffer(data);
        setRoomType(KIND[data.kind]);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [wantedKind, wantedId]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setGeneral(null);
    setDone(false);
    try {
      const created = await api.post<Application>("/me/applications/", {
        room_type: roomType,
        ...(offer ? { [FIELD[offer.kind]]: offer.id } : {}),
        desired_move_in: moveIn || null,
        message: message.trim(),
      });
      list.setItems((prev) => [created, ...prev]);
      setMessage("");
      setMoveIn("");
      setDone(true);
    } catch (err) {
      const f = fieldErrors(err);
      setErrors(f);
      setGeneral(generalError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={s.stack}>
      <section className={s.panel} aria-labelledby="apply-title">
        <h2 id="apply-title" className={s.panelTitle}>
          নতুন আবাসনের আবেদন
        </h2>
        <form className={s.form} onSubmit={submit}>
          {done && (
            <p className={s.success} role="status">
              আপনার আবেদন জমা হয়েছে। ম্যানেজমেন্ট শীঘ্রই যোগাযোগ করবে।
            </p>
          )}
          {general && (
            <p className={s.formError} role="alert">
              {errors.non_field_errors ?? general}
            </p>
          )}
          {offer && (
            <p className={s.note}>
              নির্বাচিত: <strong>{offer.building}</strong>
              {offer.block ? `, ব্লক ${offer.block}` : ""}, ফ্ল্যাট{" "}
              {offer.flat_number}
              {offer.room_number ? `, রুম ${offer.room_number}` : ""}
              {offer.seat_number ? `, সিট ${offer.seat_number}` : ""} —{" "}
              {formatMoney(offer.rent)}/মাস
            </p>
          )}
          <div className={s.grid2}>
            <Field label="আবাসনের ধরন" error={errors.room_type}>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                disabled={Boolean(offer)}
              >
                {Object.entries(roomTypes).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="কবে থেকে উঠতে চান" error={errors.desired_move_in}>
              <input
                type="date"
                value={moveIn}
                onChange={(e) => setMoveIn(e.target.value)}
              />
            </Field>
          </div>
          <Field label="আপনার কথা (ঐচ্ছিক)" error={errors.message}>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </Field>
          <button type="submit" className={s.button} disabled={busy}>
            {busy ? "জমা হচ্ছে…" : "আবেদন করুন"}
          </button>
        </form>
      </section>

      <section className={s.panel} aria-labelledby="my-apps-title">
        <h2 id="my-apps-title" className={s.panelTitle}>
          আমার আবেদনসমূহ
        </h2>
        {list.error ? (
          <LoadError onRetry={list.reload} />
        ) : list.items.length === 0 ? (
          list.loading ? (
            <Loading />
          ) : (
            <p className={s.empty}>এখনো কোনো আবেদন করা হয়নি।</p>
          )
        ) : (
          <ul>
            {list.items.map((a) => (
              <li key={a.id} className={s.listItem}>
                <div className={s.itemHead}>
                  <div>
                    <p className={s.itemTitle}>
                      {roomTypes[a.room_type] ?? a.room_type}
                    </p>
                    <p className={s.itemMeta}>{formatDate(a.created_at)}</p>
                  </div>
                  <Pill tone={applicationTone[a.status]}>
                    {applicationStatus[a.status] ?? a.status}
                  </Pill>
                </div>
                {a.message && <p className={s.itemBody}>{a.message}</p>}
                {a.admin_note && (
                  <p className={s.note}>
                    <strong>ম্যানেজমেন্টের উত্তর:</strong> {a.admin_note}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
        <MoreButton
          hasNext={list.hasNext}
          loading={list.loading}
          onClick={list.loadMore}
        />
      </section>
    </div>
  );
}
