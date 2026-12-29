import { Building2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/features/header/Header";
import { fetchRoom, roomTypeName } from "@/features/properties/api";
import s from "@/features/properties/properties.module.css";
import { formatMoney, toBn } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "বাসার বিস্তারিত | এস এম রেসিডেন্স" };

export default async function PropertyDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const room = await fetchRoom(id);

  if (!room)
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

  const title = [
    room.building,
    room.block ? `ব্লক ${room.block}` : null,
    `রুম ${room.room_number}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const cover = room.images[0]?.image ?? room.cover_image;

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
            {room.images.length > 1 && (
              <ul className={s.thumbs}>
                {room.images.map((img) => (
                  <li key={img.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.image} alt={img.caption} loading="lazy" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={s.info}>
            <span className={s.typeTag}>
              {roomTypeName[room.room_type] ?? room.room_type}
            </span>
            <h1 className={s.detailTitle}>{title}</h1>
            <p className={s.price}>
              {formatMoney(room.monthly_rent)} <span>/ মাস</span>
            </p>
            <dl className={s.facts}>
              <div>
                <dt>এলাকা</dt>
                <dd>{room.area}</dd>
              </div>
              <div>
                <dt>তলা</dt>
                <dd>{toBn(room.floor)}</dd>
              </div>
              <div>
                <dt>ধারণক্ষমতা</dt>
                <dd>{toBn(room.capacity)} জন</dd>
              </div>
              <div>
                <dt>খালি সিট</dt>
                <dd>{toBn(room.available_seats)}টি</dd>
              </div>
            </dl>
            {room.description && (
              <p className={s.description}>{room.description}</p>
            )}
            <Link
              href={`/dashboard/applications?room=${room.id}`}
              className={s.apply}
            >
              আবেদন করুন
            </Link>
            <p className={s.hint}>
              আবেদন করতে লগইন করা লাগবে। অ্যাকাউন্ট না থাকলে লগইন পেজ থেকে নতুন
              অ্যাকাউন্ট খুলতে পারবেন।
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
