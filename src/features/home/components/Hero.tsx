import Image from "next/image";
import Link from "next/link";
import drawing from "../../../../public/images/residence.webp";

const rentalTypes = [
  { key: "SEAT", label: "সিট" },
  { key: "ROOM", label: "রুম" },
  { key: "FULL_FLAT", label: "পূর্ণ ফ্ল্যাট" },
] as const;

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-content">
        <p className="eyebrow flex items-center gap-3">
          <span aria-hidden="true" />
          আবাসন ব্যবস্থাপনা
        </p>
        <h1 id="hero-title">
          আপনার পরবর্তী <em>ঠিকানা খুঁজুন</em>
        </h1>
        <p className="message">
          ঢাকায় নিরাপদ ও যাচাইকৃত আবাসনের খোঁজ এখন আরও সহজ।
          সিট, রুম অথবা পূর্ণ ফ্ল্যাট — আপনার প্রয়োজন অনুযায়ী বেছে নিন।
        </p>

        <div className="rental-filter">
          {rentalTypes.map((t, i) => (
            <button
              key={t.key}
              className={`rental-pill${i === 1 ? " rental-pill-active" : ""}`}
              type="button"
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="hero-ctas">
          <Link href="/properties" className="btn-primary btn-lg">
            লিস্টিং দেখুন
          </Link>
          <Link href="/apply" className="btn-outline btn-lg">
            ভাড়া আবেদন করুন
          </Link>
        </div>
      </div>

      <figure className="drawing">
        <div className="draft-stage">
          <Image
            src={drawing}
            alt="পোড়ামাটির রঙের সূর্যের সামনে গাছঘেরা বারান্দাওয়ালা বাড়ির স্থাপত্যচিত্র"
            sizes="(max-width: 760px) 90vw, 52vw"
            priority
          />
        </div>
        <figcaption>
          স্থাপত্যের খসড়া <span aria-hidden="true">/</span> আবাসিক ভবন
        </figcaption>
      </figure>
    </section>
  );
}
