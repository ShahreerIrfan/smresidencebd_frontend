import { ArrowRight, Building2, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { toBn } from "@/lib/format";
import type { DashboardTenancy } from "../types";
import s from "./home.module.css";
import { roomTypeLabel } from "./rent-status";

export function ResidenceCard({
  tenancy,
}: {
  tenancy: DashboardTenancy | null;
}) {
  return (
    <section className={s.card} aria-labelledby="residence-title">
      <div className={s.cardHead}>
        <h2 id="residence-title" className={s.cardTitle}>
          <LayoutGrid size={26} strokeWidth={1.6} aria-hidden="true" />
          আমার আবাসনের তথ্য
        </h2>
      </div>

      {!tenancy ? (
        <p className={s.empty}>
          আপনার নামে এখনো কোনো আবাসন বরাদ্দ নেই। নতুন আবেদন করতে “দ্রুত কার্যক্রম”
          ব্যবহার করুন।
        </p>
      ) : (
        <div className={s.residence}>
          <div className={s.photo}>
            {tenancy.cover_image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tenancy.cover_image} alt="আপনার রুমের ছবি" />
            ) : (
              <Building2 size={48} strokeWidth={1.2} aria-hidden="true" />
            )}
          </div>
          <dl className={s.facts}>
            <div>
              <dt>আবাসনের ধরন</dt>
              <dd>{roomTypeLabel[tenancy.kind] ?? tenancy.kind}</dd>
            </div>
            {tenancy.block && (
              <div>
                <dt>ব্লক</dt>
                <dd>{tenancy.block}</dd>
              </div>
            )}
            <div>
              <dt>ফ্ল্যাট</dt>
              <dd>{tenancy.flat_number}</dd>
            </div>
            {tenancy.room_number && (
              <div>
                <dt>রুম নম্বর</dt>
                <dd>{tenancy.room_number}</dd>
              </div>
            )}
            {tenancy.seat_number && (
              <div>
                <dt>সিট নম্বর</dt>
                <dd>{tenancy.seat_number}</dd>
              </div>
            )}
            {tenancy.kind === "seat" && (
              <div>
                <dt>রুমে মোট</dt>
                <dd>{toBn(tenancy.shared_with)} জন</dd>
              </div>
            )}
          </dl>
          <Link href="/dashboard/residence" className={s.outlineLink}>
            বিস্তারিত দেখুন <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}
