import Image from "next/image";
import building from "../../../public/images/home/building.webp";
import { listings, papers, steps, types } from "@/features/home/content";
import s from "@/features/home/home.module.css";

export default function Home() {
  return (
    <>
      <div className={s.hero}>
        <header className={s.bar}>
          <a href="#top" className={s.name}>
            এস এম রেসিডেন্স
          </a>
          <nav aria-label="প্রধান মেনু">
            <a href="#types">বাসার ধরন</a>
            <a href="#listings">খালি বাসা</a>
            <a href="#apply">আবেদনের নিয়ম</a>
          </nav>
        </header>

        <main id="top" className={s.heroBody}>
          <h1>বাসা ভাড়া দেওয়া হবে</h1>
          <div className={s.pitch}>
            <p>
              ধানমন্ডি, মিরপুর, উত্তরা। একটা সিট হোক বা পুরো ফ্ল্যাট, দেয়ালে দেয়ালে
              টু-লেট না খুঁজে এখানেই দেখে নিন।
            </p>
            <a href="#listings" className={s.button}>
              খালি বাসা দেখুন
            </a>
          </div>
          <Image
            className={s.building}
            src={building}
            alt="বারান্দা আর ছাদভরা গাছসহ লাল ইটের চারতলা বাড়ির আঁকা ছবি"
            sizes="(max-width: 800px) 125vw, 66vw"
            preload
          />
        </main>
      </div>

      <section id="types" className={s.types}>
        <h2>কতটুকু জায়গা লাগবে?</h2>
        <div className={s.typeRow}>
          {types.map((t) => (
            <article key={t.name}>
              <div className={s.typePhoto}>
                <Image
                  src={t.image}
                  alt={t.alt}
                  fill
                  sizes="(max-width: 800px) 92vw, 45vw"
                />
              </div>
              <h3>{t.name}</h3>
              <p>{t.line}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="listings" className={s.listings}>
        <h2>এখন খালি আছে</h2>
        <div className={s.board}>
          {listings.map((l) => (
            <article key={l.name} className={s.listing}>
              <div className={s.photo}>
                <Image
                  src={l.image}
                  alt={l.alt}
                  fill
                  sizes="(max-width: 800px) 92vw, 45vw"
                />
              </div>
              <div className={s.sign}>
                <span className={s.tolet}>টু-লেট</span>
                <div>
                  <h3>{l.name}</h3>
                  <p>
                    {l.area}, {l.type}
                  </p>
                </div>
                <p className={s.rent}>
                  ৳{l.rent} <small>মাসে</small>
                </p>
              </div>
              <p className={s.note}>{l.note}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="apply" className={s.apply}>
        <div>
          <h2>পছন্দ হলে যা করবেন</h2>
          <ol>
            {steps.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className={s.formWrap}>
          <div
            className={s.form}
            role="img"
            aria-label="হাতে পূরণ করা একটি নমুনা আবেদন ফর্ম"
          >
            <b>ভাড়ার আবেদন</b>
            <dl>
              <dt>নাম</dt>
              <dd>নুসরাত জাহান</dd>
              <dt>পেশা</dt>
              <dd>শিক্ষার্থী</dd>
              <dt>এলাকা</dt>
              <dd>ধানমন্ডি</dd>
            </dl>
            <p>
              <span data-on>সিট</span>
              <span>রুম</span>
              <span>পুরো ফ্ল্যাট</span>
            </p>
          </div>
          <div className={s.papers}>
            <h3>হাতের কাছে রাখুন</h3>
            <ul>
              {papers.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <footer className={s.footer}>
        <p className={s.big}>এস এম রেসিডেন্স</p>
        <div className={s.foot}>
          <p>থাকার ঠিকানা, আপনার পছন্দে।</p>
          <p>ঢাকা, বাংলাদেশ</p>
          <a href="#top">উপরে ফিরে যান</a>
        </div>
      </footer>
    </>
  );
}
