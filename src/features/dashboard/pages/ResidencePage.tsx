"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth/client";
import { ApiError } from "@/lib/auth/api-client";
import { formatDate, formatMoney, toBn } from "@/lib/format";
import type { DashboardTenancy } from "../types";
import { roomLabel } from "../types";
import { kindNames } from "./labels";
import s from "./pages.module.css";
import { Loading, LoadError } from "./Ui";

export function ResidencePage() {
  const [tenancy, setTenancy] = useState<DashboardTenancy | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "none" | "error">(
    "loading",
  );

  async function load() {
    setState("loading");
    try {
      setTenancy(await api.get<DashboardTenancy>("/me/tenancy/"));
      setState("ok");
    } catch (err) {
      setState(
        err instanceof ApiError && err.status === 404 ? "none" : "error",
      );
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  if (state === "loading") return <Loading />;
  if (state === "error") return <LoadError onRetry={() => void load()} />;
  if (state === "none" || !tenancy)
    return (
      <section className={s.panel}>
        <p className={s.empty}>আপনার নামে এখনো কোনো আবাসন বরাদ্দ নেই।</p>
      </section>
    );

  return (
    <div className={s.stack}>
      <section className={s.panel} aria-labelledby="res-title">
        <h2 id="res-title" className={s.panelTitle}>
          {roomLabel(tenancy)}
        </h2>
        {tenancy.cover_image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={tenancy.cover_image}
            alt="আপনার রুমের ছবি"
            className={s.heroPhoto}
          />
        )}
        <dl className={s.facts} style={{ marginTop: 16 }}>
          <div>
            <dt>ভবন</dt>
            <dd>{tenancy.building}</dd>
          </div>
          <div>
            <dt>আবাসনের ধরন</dt>
            <dd>{kindNames[tenancy.kind] ?? tenancy.kind}</dd>
          </div>
          <div>
            <dt>তলা</dt>
            <dd>{toBn(tenancy.floor)}</dd>
          </div>
          <div>
            <dt>ফ্ল্যাট</dt>
            <dd>{tenancy.flat_number}</dd>
          </div>
          {tenancy.room_number && (
            <div>
              <dt>রুম</dt>
              <dd>{tenancy.room_number}</dd>
            </div>
          )}
          {tenancy.seat_number && (
            <div>
              <dt>সিট</dt>
              <dd>
                {tenancy.seat_number} (রুমে মোট {toBn(tenancy.shared_with)} জন)
              </dd>
            </div>
          )}
          <div>
            <dt>মাসিক ভাড়া</dt>
            <dd>{formatMoney(tenancy.monthly_rent)}</dd>
          </div>
          <div>
            <dt>সিকিউরিটি ডিপোজিট</dt>
            <dd>{formatMoney(tenancy.security_deposit)}</dd>
          </div>
          <div>
            <dt>ভাড়া দেওয়ার তারিখ</dt>
            <dd>প্রতি মাসের {toBn(tenancy.due_day)} তারিখ</dd>
          </div>
          <div>
            <dt>শুরুর তারিখ</dt>
            <dd>{formatDate(tenancy.start_date)}</dd>
          </div>
        </dl>
      </section>

      {tenancy.images.length > 1 && (
        <section className={s.panel} aria-labelledby="gallery-title">
          <h2 id="gallery-title" className={s.panelTitle}>
            ছবি
          </h2>
          <div className={s.gallery}>
            {tenancy.images.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="রুমের ছবি" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
