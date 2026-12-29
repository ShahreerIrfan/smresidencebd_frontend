import Image from "next/image";
import Link from "next/link";
import logo from "../../../public/images/logo.svg";
import { AuthButtons } from "./AuthButtons";
import { DesktopNavigation } from "./DesktopNavigation";
import { MobileNavigation } from "./MobileNavigation";
import { StickyBar } from "./StickyBar";
import { TopBar } from "./TopBar";
import s from "./header.module.css";

export function Header() {
  return (
    <header className={s.siteHeader}>
      <TopBar />
      <StickyBar>
        <div className={s.mainInner}>
          <Link href="/" className={s.logo} aria-label="এস এম রেসিডেন্স — হোম">
            <Image src={logo} alt="এস এম রেসিডেন্স" preload />
          </Link>
          <DesktopNavigation />
          <div className={s.desktopAuth}>
            <AuthButtons />
          </div>
          <MobileNavigation />
        </div>
      </StickyBar>
    </header>
  );
}
