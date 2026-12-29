import Image from "next/image";
import Link from "next/link";
import logo from "../../../public/images/logo.svg";
import heroBg from "../../../public/images/home/hero-bg.webp";
import s from "@/features/home/home.module.css";
import { FAQSection } from "@/features/home/faq/FAQSection";
import { HowItWorksSection } from "@/features/home/how-it-works/HowItWorksSection";
import { WhyChooseUsSection } from "@/features/home/why-choose-us/WhyChooseUsSection";
import { PropertyTypesSection } from "@/features/home/property-types/PropertyTypesSection";

export default function Home() {
  return (
    <>
      <header className={s.nav}>
        <Link href="/" className={s.logo} aria-label="এস এম রেসিডেন্স — হোম">
          <Image src={logo} alt="এস এম রেসিডেন্স" preload />
        </Link>
        <nav aria-label="প্রধান মেনু">
          <a href="#properties">বাসা দেখুন</a>
          <a href="#about">আমাদের কথা</a>
          <a href="#contact">যোগাযোগ</a>
        </nav>
      </header>

      <section className={s.hero}>
        <Image
          src={heroBg}
          alt=""
          fill
          sizes="100vw"
          className={s.heroBg}
          preload
        />
        <div className={s.heroText}>
          <h1>
            আপনার পরবর্তী
            <em>ঠিকানা</em>
          </h1>
          <p>মহাখালীতে সিট, রুম বা পুরো ফ্ল্যাট — আপনার বাজেটে, আপনার পছন্দে।</p>
          <div className={s.actions}>
            <a href="#properties" className={s.btnPrimary}>
              খালি বাসা দেখুন
            </a>
            <a href="#contact" className={s.btnOutline}>
              যোগাযোগ করুন
            </a>
          </div>
        </div>
      </section>

      <PropertyTypesSection />
      <WhyChooseUsSection />
      <HowItWorksSection />
      <FAQSection />
    </>
  );
}
