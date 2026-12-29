import Link from "next/link";

const types = [
  {
    label: "সিট",
    labelEn: "SEAT",
    desc: "শেয়ার্ড রুমে একটি নির্ধারিত সিট — সাশ্রয়ী ও সুবিধাজনক।",
    price: "৳ ৩,৫০০",
    priceSuffix: "/মাস থেকে",
  },
  {
    label: "রুম",
    labelEn: "ROOM",
    desc: "একটি স্বতন্ত্র রুম — ব্যক্তিগত গোপনীয়তা ও আরাম।",
    price: "৳ ৮,০০০",
    priceSuffix: "/মাস থেকে",
  },
  {
    label: "পূর্ণ ফ্ল্যাট",
    labelEn: "FULL FLAT",
    desc: "সম্পূর্ণ ফ্ল্যাট ভাড়া — পরিবার বা গ্রুপের জন্য আদর্শ।",
    price: "৳ ১৮,০০০",
    priceSuffix: "/মাস থেকে",
  },
] as const;

export function PropertyTypes() {
  return (
    <section className="types-section">
      <div className="section-header">
        <p className="eyebrow flex items-center gap-3">
          <span aria-hidden="true" />
          আবাসনের ধরন
        </p>
        <h2 className="section-title">আপনার প্রয়োজন অনুযায়ী বেছে নিন</h2>
      </div>

      <div className="types-grid">
        {types.map((t) => (
          <article key={t.labelEn} className="type-card">
            <div className="type-card-visual">
              <span className="type-card-icon" aria-hidden="true">⌂</span>
              <span className="type-card-label-en" lang="en">{t.labelEn}</span>
            </div>
            <div className="type-card-body">
              <h3 className="type-card-title">{t.label}</h3>
              <p className="type-card-desc">{t.desc}</p>
              <p className="type-card-price">
                {t.price}
                <span>{t.priceSuffix}</span>
              </p>
              <Link href="/properties" className="type-card-link">
                বিস্তারিত দেখুন →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
