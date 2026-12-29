import { FooterLinkList } from "./FooterLinkList";
import { quickLinks } from "./footer.data";
import s from "./footer.module.css";

export function FooterQuickLinks() {
  return (
    <nav aria-labelledby="footer-quick-title">
      <h2 id="footer-quick-title" className={s.colTitle}>
        দ্রুত লিংক
      </h2>
      <FooterLinkList links={quickLinks} />
    </nav>
  );
}
