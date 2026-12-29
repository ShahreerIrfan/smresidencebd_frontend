import Link from "next/link";

const linkGroups = [
  {
    heading: "কোম্পানি",
    links: [
      { label: "আমাদের সম্পর্কে", href: "/about" },
      { label: "যোগাযোগ", href: "/contact" },
    ],
  },
  {
    heading: "প্রপার্টি",
    links: [
      { label: "সিট", href: "/properties?type=seat" },
      { label: "রুম", href: "/properties?type=room" },
      { label: "পূর্ণ ফ্ল্যাট", href: "/properties?type=full_flat" },
    ],
  },
  {
    heading: "সহায়তা",
    links: [
      { label: "সচরাচর জিজ্ঞাসা", href: "/faq" },
      { label: "শর্তাবলী", href: "/terms" },
      { label: "গোপনীয়তা নীতি", href: "/privacy" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <div className="brand flex items-center gap-3">
            <span className="mark" aria-hidden="true">
              ⌂
            </span>
            <span>এস এম রেসিডেন্স</span>
          </div>
          <p className="footer-tagline">
            ঢাকায় নিরাপদ ও যাচাইকৃত আবাসনের বিশ্বস্ত ঠিকানা।
          </p>
        </div>

        {linkGroups.map((g) => (
          <div key={g.heading} className="footer-link-group">
            <h4 className="footer-group-heading">{g.heading}</h4>
            <ul>
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="footer-contact">
          <h4 className="footer-group-heading">যোগাযোগ</h4>
          <address>
            <p>ঢাকা, বাংলাদেশ</p>
            <p>
              <a href="tel:+8801XXXXXXXXX">+৮৮০ ১XXX-XXXXXX</a>
            </p>
            <p>
              <a href="mailto:info@smresidence.bd">info@smresidence.bd</a>
            </p>
          </address>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} এস এম রেসিডেন্স</span>
        <span lang="en">SM RESIDENCE BD</span>
      </div>
    </footer>
  );
}
