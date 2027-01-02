"use client";

import { formatDate, formatMoney, formatMonth } from "@/lib/format";
import type { Charge, Payment } from "./api-types";
import {
  chargeStatus,
  chargeTone,
  paymentMethod,
  paymentStatus,
  paymentTone,
} from "./labels";
import s from "./pages.module.css";
import { Loading, LoadError, MoreButton, Pill } from "./Ui";
import { usePaged } from "./usePaged";

export function PaymentsPage() {
  const charges = usePaged<Charge>("/me/charges/");
  const payments = usePaged<Payment>("/me/payments/");

  return (
    <div className={s.stack}>
      <section className={s.panel} aria-labelledby="charges-title">
        <h2 id="charges-title" className={s.panelTitle}>
          মাসিক ভাড়ার বিল
        </h2>
        <p className={s.note}>
          প্রতি মাসের ১০ তারিখের মধ্যে সিট/ফ্ল্যাটের ভাড়া ও অন্যান্য বিল পরিশোধ
          করতে হবে।
        </p>
        {charges.error ? (
          <LoadError onRetry={charges.reload} />
        ) : charges.items.length === 0 ? (
          charges.loading ? (
            <Loading />
          ) : (
            <p className={s.empty}>এখনো কোনো বিল তৈরি হয়নি।</p>
          )
        ) : (
          <table className={s.table}>
            <thead>
              <tr>
                <th>মাস</th>
                <th className={s.num}>পরিমাণ</th>
                <th className={s.num}>পরিশোধিত</th>
                <th className={s.num}>বাকি</th>
                <th>শেষ তারিখ</th>
                <th>অবস্থা</th>
              </tr>
            </thead>
            <tbody>
              {charges.items.map((c) => (
                <tr key={c.id}>
                  <td data-label="মাস">
                    <div>{formatMonth(c.period)}</div>
                    {c.advance_covered && (
                      <small className={s.muted}>
                        অ্যাডভান্স সমন্বিত (মূল ভাড়া ৳০)
                      </small>
                    )}
                  </td>
                  <td data-label="পরিমাণ" className={s.num}>
                    <div>{formatMoney(c.amount)}</div>
                    {(c.extra_bills_detail ?? []).length > 0 && (
                      <small className={s.muted}>
                        {(c.extra_bills_detail ?? [])
                          .map((b) => `${b.name}: ${formatMoney(b.amount)}`)
                          .join(" · ")}
                      </small>
                    )}
                  </td>
                  <td data-label="পরিশোধিত" className={s.num}>
                    {formatMoney(c.paid_amount)}
                  </td>
                  <td data-label="বাকি" className={s.num}>
                    {formatMoney(c.balance)}
                  </td>
                  <td data-label="শেষ তারিখ">{formatDate(c.due_date)}</td>
                  <td data-label="অবস্থা">
                    <Pill tone={chargeTone[c.status]}>
                      {chargeStatus[c.status] ?? c.status}
                    </Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <MoreButton
          hasNext={charges.hasNext}
          loading={charges.loading}
          onClick={charges.loadMore}
        />
      </section>

      <section className={s.panel} aria-labelledby="payments-title">
        <h2 id="payments-title" className={s.panelTitle}>
          পেমেন্ট ইতিহাস
        </h2>
        {payments.error ? (
          <LoadError onRetry={payments.reload} />
        ) : payments.items.length === 0 ? (
          payments.loading ? (
            <Loading />
          ) : (
            <p className={s.empty}>এখনো কোনো পেমেন্ট রেকর্ড নেই।</p>
          )
        ) : (
          <table className={s.table}>
            <thead>
              <tr>
                <th>তারিখ</th>
                <th>মাস</th>
                <th>মাধ্যম</th>
                <th>ট্রানজেকশন আইডি</th>
                <th className={s.num}>পরিমাণ</th>
                <th>অবস্থা</th>
              </tr>
            </thead>
            <tbody>
              {payments.items.map((p) => (
                <tr key={p.id}>
                  <td data-label="তারিখ">{formatDate(p.paid_at)}</td>
                  <td data-label="মাস">{formatMonth(p.period)}</td>
                  <td data-label="মাধ্যম">
                    {paymentMethod[p.method] ?? p.method}
                  </td>
                  <td data-label="ট্রানজেকশন আইডি">{p.transaction_id || "—"}</td>
                  <td data-label="পরিমাণ" className={s.num}>
                    {formatMoney(p.amount)}
                  </td>
                  <td data-label="অবস্থা">
                    <Pill tone={paymentTone[p.status]}>
                      {paymentStatus[p.status] ?? p.status}
                    </Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <MoreButton
          hasNext={payments.hasNext}
          loading={payments.loading}
          onClick={payments.loadMore}
        />
      </section>
    </div>
  );
}
