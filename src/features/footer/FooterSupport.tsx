import { FooterLinkList } from "./FooterLinkList";
import { supportLinks } from "./footer.data";
import s from "./footer.module.css";

export function FooterSupport() {
  return (
    <nav aria-labelledby="footer-support-title">
      <h2 id="footer-support-title" className={s.colTitle}>
        সহায়তা
      </h2>
      <FooterLinkList links={supportLinks} />
    </nav>
  );
}
