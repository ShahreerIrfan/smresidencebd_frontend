export function LaunchNotice() {
  return (
    <section className="notice" aria-labelledby="launch-title">
      <p className="eyebrow flex items-center gap-3">
        <span aria-hidden="true" />
        ওয়েবসাইট নির্মাণাধীন
      </p>
      <h1 id="launch-title">
        নতুন ঠিকানা
        <br />
        <em>গড়ে উঠছে।</em>
      </h1>
      <p className="message">
        ইটের পর ইট গেঁথে যেমন ঘর তৈরি হয়, তেমনি যত্নে আমরা সাজাচ্ছি আমাদের নতুন
        ওয়েবসাইট।
      </p>
      <p className="return">আবার দেখা হবে এখানেই।</p>
    </section>
  );
}
