export function LaunchNotice() {
  return (
    <section className="notice" aria-labelledby="launch-title">
      <p className="eyebrow flex items-center gap-3">
        <span aria-hidden="true" />
        নতুন ঠিকানা গড়ে উঠছে
      </p>
      <h1 id="launch-title">
        ওয়েবসাইট <em>নির্মাণাধীন</em>
      </h1>
      <p className="message">
        ইটের পর ইট গেঁথে যেমন ঘর তৈরি হয়, তেমনি যত্নে আমরা সাজাচ্ছি আমাদের নতুন
        ওয়েবসাইট।
      </p>
      <p className="return">আবার দেখা হবে এখানেই।</p>
    </section>
  );
}
