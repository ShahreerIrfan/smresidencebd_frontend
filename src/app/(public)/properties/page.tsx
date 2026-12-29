import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/features/header/Header";
import { fetchOffers, kindOptions } from "@/features/properties/api";
import { PropertyCard } from "@/features/properties/PropertyCard";
import s from "@/features/properties/properties.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "বাসা দেখুন | এস এম রেসিডেন্স",
  description: "মহাখালীতে সিট, রুম বা পুরো ফ্ল্যাট — খালি থাকা আবাসনগুলো দেখুন।",
};

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  const active = kindOptions.some((o) => o.value === kind) ? (kind ?? "") : "";
  const offers = await fetchOffers(active || undefined);

  return (
    <>
      <Header />
      <main className={s.page}>
        <h1 className={s.title}>বাসা দেখুন</h1>
        <p className={s.lead}>মহাখালীতে এখন যে আবাসনগুলো খালি আছে।</p>

        <nav className={s.filters} aria-label="আবাসনের ধরন">
          {kindOptions.map((o) => (
            <Link
              key={o.value}
              href={o.value ? `/properties?kind=${o.value}` : "/properties"}
              className={o.value === active ? `${s.chip} ${s.chipOn}` : s.chip}
              aria-current={o.value === active ? "page" : undefined}
            >
              {o.label}
            </Link>
          ))}
        </nav>

        {offers === null ? (
          <p className={s.message} role="alert">
            এই মুহূর্তে তালিকা আনা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।
          </p>
        ) : offers.length === 0 ? (
          <p className={s.message}>
            এই ধরনের কোনো আবাসন এখন খালি নেই। অন্য ধরন দেখুন বা পরে আবার আসুন।
          </p>
        ) : (
          <ul className={s.grid}>
            {offers.map((offer) => (
              <PropertyCard key={`${offer.kind}-${offer.id}`} offer={offer} />
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
