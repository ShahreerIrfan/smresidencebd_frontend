const features = [
  {
    icon: "✓",
    title: "যাচাইকৃত প্রপার্টি",
    desc: "প্রতিটি প্রপার্টি সরেজমিনে যাচাই করে তালিকাভুক্ত করা হয়।",
  },
  {
    icon: "⛨",
    title: "নিরাপদ লেনদেন",
    desc: "স্বচ্ছ চুক্তি ও নথিপত্রের মাধ্যমে নিরাপদ ভাড়া প্রক্রিয়া।",
  },
  {
    icon: "⟡",
    title: "দ্রুত আবেদন",
    desc: "অনলাইনে আবেদন করুন, দ্রুত অনুমোদন পান।",
  },
  {
    icon: "☏",
    title: "সার্বক্ষণিক সহায়তা",
    desc: "যেকোনো প্রয়োজনে আমাদের দল সবসময় প্রস্তুত।",
  },
] as const;

export function Features() {
  return (
    <section className="features-section" aria-label="সুবিধাসমূহ">
      <div className="features-grid">
        {features.map((f, i) => (
          <div key={i} className="feature-item">
            <span className="feature-icon" aria-hidden="true">
              {f.icon}
            </span>
            <h3 className="feature-title">{f.title}</h3>
            <p className="feature-desc">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
