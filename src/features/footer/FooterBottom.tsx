import s from "./footer.module.css";

export function FooterBottom() {
  // Payment logos and the terms/privacy links join this row once payments
  // and those pages exist.
  return (
    <div className={s.bottom}>
      <p>© {new Date().getFullYear()} SM Residence. সর্বস্বত্ব সংরক্ষিত।</p>
    </div>
  );
}
