import Image from "next/image";
import Link from "next/link";
import logo from "../../../public/images/footer/footer-logo.svg";
import { FooterSocialLinks } from "./FooterSocialLinks";
import { footerBrand } from "./footer.data";
import s from "./footer.module.css";

export function FooterBrand() {
  return (
    <div>
      <Link href="/" className={s.brandLogo} aria-label="এস এম রেসিডেন্স — হোম">
        <Image src={logo} alt="এস এম রেসিডেন্স" loading="lazy" />
      </Link>
      <p className={s.brandText}>{footerBrand.description}</p>
      <FooterSocialLinks />
    </div>
  );
}
