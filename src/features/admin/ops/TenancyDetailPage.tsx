"use client";

import Link from "next/link";
import {
  Briefcase,
  Building2,
  ChevronRight,
  FileBadge2,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  User as UserIcon,
} from "lucide-react";
import { formatDate, formatMoney, formatMonth } from "@/lib/format";
import p from "../../dashboard/pages/pages.module.css";
import { Loading, LoadError, Pill } from "../../dashboard/pages/Ui";
import { useApi } from "../adminApi";
import s from "../admin.module.css";
import { chargeStatus, rentKind, tenancyStatus } from "./labels";
import type { AdminTenancyDetail } from "./types";

const DOC_LABELS: Record<string, string> = {
  NID: "জাতীয় পরিচয়পত্র (NID)",
  PASSPORT: "পাসপোর্ট",
  BIRTH_REG: "জন্ম নিবন্ধন",
};

const OCCUPATION_LABELS: Record<string, string> = {
  STUDENT: "ছাত্র / ছাত্রী",
  JOB: "চাকরিজীবী",
  BUSINESS: "ব্যবসায়ী",
  OTHER: "অন্যান্য",
};

export function TenancyDetailPage({ id }: { id: number }) {
  const res = useApi<AdminTenancyDetail>(`/admin/tenancies/${id}/`);

  if (res.error) return <LoadError onRetry={() => void res.reload()} />;
  if (!res.data) return <Loading />;

  const t = res.data;
  const cp = t.customer_profile;
  const [statusLabel, statusTone] = tenancyStatus[t.status] ?? [
    t.status,
    "neutral",
  ];
  const due = Number(t.due_amount ?? 0);

  return (
    <div className={p.stack}>
      <nav className={s.breadcrumb} aria-label="ব্রেডক্রাম্ব">
        <Link href="/admin/tenancies">ভাড়াটিয়া ও চুক্তি</Link>
        <ChevronRight size={15} aria-hidden />
        <span>{t.resident.name}</span>
      </nav>

      <section className={s.buildingHero}>
        <div className={s.heroMain}>
          <div className={s.heroThumb}>
            {cp.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cp.avatar} alt={t.resident.name} />
            ) : (
              <UserIcon size={30} strokeWidth={1.6} aria-hidden />
            )}
          </div>
          <div className={s.heroInfo}>
            <div className={s.heroTitleRow}>
              <h2 className={s.heroTitle}>{t.resident.name}</h2>
              <Pill tone={statusTone}>{statusLabel}</Pill>
              <Pill tone="neutral">
                {rentKind[t.target.kind] ?? t.target.kind}
              </Pill>
            </div>
            <p className={s.heroAddress}>
              <Building2 size={15} aria-hidden />
              <span>{t.target.label}</span>
            </p>
            <div className={s.detailContactRow}>
              <span>
                <Mail size={14} aria-hidden /> {t.resident.email}
              </span>
              {t.resident.mobile && (
                <span>
                  <Phone size={14} aria-hidden /> {t.resident.mobile}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className={s.detailDates}>
          <span>শুরু: {formatDate(t.start_date)}</span>
          {t.end_date && <span>শেষ: {formatDate(t.end_date)}</span>}
          <span>যোগদান: {formatDate(cp.date_joined)}</span>
        </div>
      </section>

      <div className={s.kpiGrid}>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>মাসিক ভাড়া</span>
          <strong className={s.kpiValue}>{formatMoney(t.monthly_rent)}</strong>
          <span className={s.kpiSub}>প্রতি মাসের {t.due_day} তারিখ</span>
        </div>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>সিকিউরিটি ডিপোজিট</span>
          <strong className={s.kpiValue}>
            {formatMoney(t.security_deposit)}
          </strong>
        </div>
        <div className={s.kpiCard}>
          <span className={s.kpiLabel}>বর্তমান বকেয়া</span>
          <strong
            className={s.kpiValue}
            style={due > 0 ? { color: "var(--brick)" } : undefined}
          >
            {formatMoney(due)}
          </strong>
          <span className={s.kpiSub}>
            {due > 0 ? "পরিশোধ বাকি আছে" : "সব পরিশোধিত"}
          </span>
        </div>
      </div>

      <div className={s.detailGrid2}>
        <section className={p.panel}>
          <h3 className={s.detailSectionTitle}>
            <FileBadge2 size={18} aria-hidden />
            পরিচয় ও পেশাগত তথ্য
          </h3>
          <dl className={s.detailList}>
            <div>
              <dt>নথির ধরন</dt>
              <dd>{DOC_LABELS[cp.document_type] ?? (cp.document_type || "—")}</dd>
            </div>
            <div>
              <dt>নথি নম্বর</dt>
              <dd>{cp.document_number || "—"}</dd>
            </div>
            <div>
              <dt>পেশা</dt>
              <dd>
                {OCCUPATION_LABELS[cp.occupation_type] ??
                  (cp.occupation_type || "—")}
              </dd>
            </div>
            <div>
              <dt>প্রতিষ্ঠান / কর্মস্থল</dt>
              <dd>{cp.institution || "—"}</dd>
            </div>
            <div>
              <dt>পছন্দের আবাসন</dt>
              <dd>
                {cp.rental_preference
                  ? (rentKind[cp.rental_preference] ?? cp.rental_preference)
                  : "—"}
              </dd>
            </div>
          </dl>
        </section>

        <section className={p.panel}>
          <h3 className={s.detailSectionTitle}>
            <PhoneCall size={18} aria-hidden />
            জরুরি যোগাযোগ
          </h3>
          <dl className={s.detailList}>
            <div>
              <dt>অভিভাবক / যোগাযোগের নাম</dt>
              <dd>{cp.emergency_contact_name || "—"}</dd>
            </div>
            <div>
              <dt>সম্পর্ক</dt>
              <dd>{cp.emergency_contact_relationship || "—"}</dd>
            </div>
            <div>
              <dt>জরুরি মোবাইল নম্বর</dt>
              <dd>{cp.emergency_contact_mobile || "—"}</dd>
            </div>
            <div>
              <dt>শর্তাবলী সম্মতি</dt>
              <dd>
                {cp.terms_accepted_at ? formatDate(cp.terms_accepted_at) : "—"}
              </dd>
            </div>
          </dl>
        </section>

        <section className={p.panel}>
          <h3 className={s.detailSectionTitle}>
            <MapPin size={18} aria-hidden />
            বর্তমান ঠিকানা
          </h3>
          <dl className={s.detailList}>
            <div>
              <dt>ঠিকানা</dt>
              <dd>{cp.current_address || "—"}</dd>
            </div>
            <div>
              <dt>উপজেলা / থানা</dt>
              <dd>{cp.current_upazila || "—"}</dd>
            </div>
            <div>
              <dt>জেলা</dt>
              <dd>{cp.current_district || "—"}</dd>
            </div>
          </dl>
        </section>

        <section className={p.panel}>
          <h3 className={s.detailSectionTitle}>
            <Briefcase size={18} aria-hidden />
            স্থায়ী ঠিকানা
          </h3>
          {cp.same_as_permanent ? (
            <p className={p.muted}>বর্তমান ও স্থায়ী ঠিকানা একই।</p>
          ) : (
            <dl className={s.detailList}>
              <div>
                <dt>ঠিকানা</dt>
                <dd>{cp.permanent_address || "—"}</dd>
              </div>
              <div>
                <dt>উপজেলা / থানা</dt>
                <dd>{cp.permanent_upazila || "—"}</dd>
              </div>
              <div>
                <dt>জেলা</dt>
                <dd>{cp.permanent_district || "—"}</dd>
              </div>
            </dl>
          )}
        </section>
      </div>

      <section className={p.panel}>
        <h3 className={p.panelTitle}>সাম্প্রতিক ভাড়ার হিসাব</h3>
        {t.charges.length === 0 ? (
          <p className={p.empty}>এখনো কোনো মাসের ভাড়ার চার্জ তৈরি হয়নি।</p>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.tenancyTable}>
              <thead>
                <tr>
                  <th>মাস</th>
                  <th>মোট চার্জ</th>
                  <th>পরিশোধিত</th>
                  <th>শেষ তারিখ</th>
                  <th>অবস্থা</th>
                </tr>
              </thead>
              <tbody>
                {t.charges.map((c) => {
                  const [cLabel, cTone] = chargeStatus[c.status] ?? [
                    c.status,
                    "neutral",
                  ];
                  return (
                    <tr key={c.id}>
                      <td>{formatMonth(c.period)}</td>
                      <td>{formatMoney(c.amount)}</td>
                      <td>{formatMoney(c.paid_total)}</td>
                      <td>{formatDate(c.due_date)}</td>
                      <td>
                        <Pill tone={cTone}>{cLabel}</Pill>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
