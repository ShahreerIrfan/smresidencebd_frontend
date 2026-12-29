import { FooterBottom } from "./FooterBottom";
import { FooterBrand } from "./FooterBrand";
import { FooterContact } from "./FooterContact";
import { FooterQuickLinks } from "./FooterQuickLinks";
import { FooterSupport } from "./FooterSupport";
import s from "./footer.module.css";

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <div className={s.columns}>
          <FooterBrand />
          <FooterQuickLinks />
          <FooterSupport />
          <FooterContact />
        </div>
        <FooterBottom />
      </div>
    </footer>
  );
}
