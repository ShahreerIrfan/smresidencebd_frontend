import Image from "next/image";
import building from "../../../public/images/home/building.webp";
import s from "@/features/home/home.module.css";

export default function Home() {
  return (
    <>
      <header className={s.nav}>
        <a href="/" className={s.logo}>
          এস এম রেসিডেন্স
        </a>
        <nav aria-label="প্রধান মেনু">
          <a href="#properties">বাসা দেখুন</a>
          <a href="#about">আমাদের কথা</a>
          <a href="#contact">যোগাযোগ</a>
        </nav>
      </header>

      <section className={s.hero}>
        <div className={s.heroText}>
          <span className={s.badge}>ঢাকায় ভাড়া বাসা</span>
          <h1>
            আপনার পরবর্তী
            <em>ঠিকানা</em>
          </h1>
          <p>
            ধানমন্ডি, মিরপুর ও উত্তরায় সিট, রুম থেকে পুরো ফ্ল্যাট — আপনার
            বাজেটে, আপনার পছন্দে।
          </p>
          <div className={s.actions}>
            <a href="#properties" className={s.btnPrimary}>
              খালি বাসা দেখুন
            </a>
            <a href="#contact" className={s.btnOutline}>
              যোগাযোগ করুন
            </a>
          </div>
          <div className={s.stats}>
            <div className={s.stat}>
              <strong>৫০+</strong>
              <span>খালি বাসা</span>
            </div>
            <div className={s.stat}>
              <strong>৩টি</strong>
              <span>এলাকা</span>
            </div>
            <div className={s.stat}>
              <strong>২৪/৭</strong>
              <span>সাপোর্ট</span>
            </div>
          </div>
        </div>
        <div className={s.heroVisual}>
          <Image
            src={building}
            alt="এস এম রেসিডেন্স — বারান্দায় গাছসহ লাল ইটের বাড়ি"
            className={s.buildingImg}
            sizes="(max-width: 900px) 90vw, 42vw"
            preload
          />
        </div>
      </section>
    </>
  );
}
