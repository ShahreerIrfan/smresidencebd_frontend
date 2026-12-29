const steps = [
  {
    num: "০১",
    title: "রেজিস্ট্রেশন করুন",
    desc: "মোবাইল নম্বর দিয়ে সহজেই একাউন্ট তৈরি করুন।",
  },
  {
    num: "০২",
    title: "প্রপার্টি খুঁজুন",
    desc: "আপনার পছন্দ অনুযায়ী সিট, রুম বা ফ্ল্যাট বেছে নিন।",
  },
  {
    num: "০৩",
    title: "আবেদন জমা দিন",
    desc: "প্রয়োজনীয় তথ্য দিয়ে অনলাইনে আবেদন সম্পন্ন করুন।",
  },
  {
    num: "০৪",
    title: "অনুমোদন পান",
    desc: "যাচাই শেষে দ্রুত অনুমোদন ও চুক্তি সম্পাদন।",
  },
] as const;

export function HowItWorks() {
  return (
    <section className="how-section">
      <div className="section-header">
        <p className="eyebrow flex items-center gap-3">
          <span aria-hidden="true" />
          প্রক্রিয়া
        </p>
        <h2 className="section-title">কীভাবে কাজ করে</h2>
      </div>

      <div className="steps-grid">
        {steps.map((s, i) => (
          <div key={i} className="step-item">
            <span className="step-num">{s.num}</span>
            <div className="step-connector" aria-hidden="true" />
            <h3 className="step-title">{s.title}</h3>
            <p className="step-desc">{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
