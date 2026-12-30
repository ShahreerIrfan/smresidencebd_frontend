import type { Metadata } from "next";
import { Header } from "@/features/header/Header";
import { fetchOffers, kindOptions } from "@/features/properties/api";
import { PropertiesBrowser } from "@/features/properties/PropertiesBrowser";
import s from "@/features/properties/properties.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "বাসা দেখুন | এস এম রেসিডেন্স",
  description: "ঢাকায় সিট, রুম বা পুরো ফ্ল্যাট — খালি থাকা আবাসনগুলো দেখুন।",
};

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  const active = kindOptions.some((o) => o.value === kind) ? (kind ?? "") : "";
  const offers = await fetchOffers(undefined, true);

  return (
    <>
      <Header />
      <main className={s.page}>
        <div className={s.pageHead}>
          <h1 className={s.title}>বাসা দেখুন</h1>
          <p className={s.lead}>
            আপনার পছন্দের ধরন, তলা ও বাজেট অনুযায়ী সিট, রুম বা পুরো ফ্ল্যাট খুঁজে
            নিন।
          </p>
        </div>

        {offers === null ? (
          <p className={s.message} role="alert">
            এই মুহূর্তে তালিকা আনা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।
          </p>
        ) : (
          <PropertiesBrowser offers={offers} initialKind={active} />
        )}
      </main>
    </>
  );
}
