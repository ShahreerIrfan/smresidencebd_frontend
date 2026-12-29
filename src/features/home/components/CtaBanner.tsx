import Link from "next/link";

export function CtaBanner() {
  return (
    <section className="cta-banner">
      <div className="cta-banner-inner">
        <h2 className="cta-banner-title">
          আজই শুরু করুন — আপনার <em>নতুন ঠিকানা</em> অপেক্ষা করছে
        </h2>
        <p className="cta-banner-desc">
          বিনামূল্যে রেজিস্ট্রেশন করুন এবং ঢাকার সেরা আবাসন খুঁজে নিন।
        </p>
        <Link href="/register" className="btn-primary btn-lg">
          ফ্রি রেজিস্ট্রেশন
        </Link>
      </div>
    </section>
  );
}
