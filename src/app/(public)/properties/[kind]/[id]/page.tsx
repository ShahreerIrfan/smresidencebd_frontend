import { Building2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/features/header/Header";
import {
  fetchOffer,
  furnishingName,
  kindName,
  offerTitle,
  type OfferKind,
} from "@/features/properties/api";
import { PropertyApplyBox } from "@/features/properties/PropertyApplyBox";
import s from "@/features/properties/properties.module.css";
import { formatMoney, toBn } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "বাসার বিস্তারিত | এস এম রেসিডেন্স" };

const yes = (v: boolean | null) => (v === null ? null : v ? "আছে" : "নেই");

export default async function PropertyDetail({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  const { kind, id } = await params;
  if (!kindName[kind] || !/^\d+$/.test(id)) notFound();
  const offer = await fetchOffer(kind, id);

  if (!offer)
    return (
      <>
        <Header />
        <main className={s.page}>
          <p className={s.message}>
            এই আবাসনটি এখন পাওয়া যাচ্ছে না। হয়তো এটি ভাড়া হয়ে গেছে।
          </p>
          <Link href="/properties" className={s.back}>
            ← সব আবাসন দেখুন
          </Link>
        </main>
      </>
    );

  const facts: [string, string | null][] = [
    ["এলাকা", offer.area],
    ["ঠিকানা", offer.address],
    ["কাছাকাছি", offer.landmark || null],
    ["তলা", toBn(offer.floor)],
    ["আয়তন", offer.size_sqft ? `${toBn(offer.size_sqft)} বর্গফুট` : null],
    ["শোবার ঘর", offer.bedrooms ? toBn(offer.bedrooms) : null],
    ["বাথরুম", offer.bathrooms ? toBn(offer.bathrooms) : null],
    ["সংযুক্ত বাথরুম", yes(offer.attached_bath)],
    ["বারান্দা", yes(offer.balcony)],
    ["এসি", yes(offer.ac)],
    ["আসবাব", furnishingName[offer.furnishing] ?? null],
    ...(offer.extra_bills ?? []).map(
      (b): [string, string] => [b.name, formatMoney(b.amount)],
    ),
  ];
  const mapHref =
    offer.map_lat && offer.map_lng
      ? `https://www.google.com/maps?q=${offer.map_lat},${offer.map_lng}`
      : null;
  const cover = offer.images[0] ?? offer.cover_image;

  return (
    <>
      <Header />
      <main className={s.page}>
        <Link href="/properties" className={s.back}>
          ← সব আবাসন দেখুন
        </Link>
        <div className={s.detail}>
          <div>
            <div className={s.bigPhoto}>
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} alt="" />
              ) : (
                <Building2 size={64} strokeWidth={1.2} aria-hidden="true" />
              )}
            </div>
            {offer.images.length > 1 && (
              <ul className={s.thumbs}>
                {offer.images.map((src) => (
                  <li key={src}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" loading="lazy" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={s.info}>
            <span className={s.typeTag}>{kindName[offer.kind]}</span>
            <h1 className={s.detailTitle}>{offerTitle(offer)}</h1>
            <p className={s.price}>
              {formatMoney(offer.rent)} <span>/ মাস</span>
            </p>
            <dl className={s.facts}>
              {facts.map(
                ([label, value]) =>
                  value && (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ),
              )}
            </dl>
            {offer.amenities.length > 0 && (
              <p className={s.description}>
                <strong>সুবিধা:</strong> {offer.amenities.join(", ")}
              </p>
            )}
            {offer.description && (
              <p className={s.description}>{offer.description}</p>
            )}
            {mapHref && (
              <a
                href={mapHref}
                target="_blank"
                rel="noopener noreferrer"
                className={s.back}
              >
                ম্যাপে দেখুন
              </a>
            )}
            <PropertyApplyBox kind={kind as OfferKind} id={offer.id} />
          </div>
        </div>
      </main>
    </>
  );
}
