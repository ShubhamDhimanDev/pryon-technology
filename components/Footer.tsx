import Image from "next/image";
import Link from "next/link";
import { CONTACT, NAV, SITE } from "@/lib/site";
import { Container } from "./ui";

export default function Footer() {
  return (
    <footer className="on-navy bg-navy text-white">
      <Container className="grid gap-10 border-t border-white/10 pt-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <p className="max-w-xs text-lg leading-relaxed text-white/70">
          <span className="block font-semibold text-white">{SITE.tagline}</span>
          {SITE.support}
        </p>
        <nav aria-label="Footer">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Explore</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="text-white/80 hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/#contact" className="text-white/80 hover:text-white">
                Contact
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Get in touch</p>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li>
              <a href={`mailto:${SITE.email}`} className="hover:text-white">
                {SITE.email}
              </a>
            </li>
            <li>
              {CONTACT.phoneHref ? (
                <a href={CONTACT.phoneHref} className="hover:text-white">
                  {CONTACT.phone}
                </a>
              ) : (
                CONTACT.phone
              )}
            </li>
            <li>
              <address className="not-italic leading-relaxed">
                {CONTACT.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </li>
          </ul>
          <ul className="mt-5 flex gap-4 text-sm text-white/80">
            {CONTACT.socials.map((social) => (
              <li key={social.label}>
                {social.url ? (
                  <a href={social.url} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    {social.label}
                  </a>
                ) : (
                  social.label
                )}
              </li>
            ))}
          </ul>
        </div>
      </Container>
      <Container className="pb-10 pt-14">
        {/* the supplied logo file, per the brand guide: never retyped */}
        {/* the file has about 9.5% empty space on its left; pull it back into line with the text */}
        <div className="max-w-lg">
          <Image
            src="/brand/pryon-logo-reversed.png"
            alt="Pryon Technologies"
            width={2143}
            height={734}
            sizes="(min-width:640px) 32rem, 90vw"
            className="-ml-[9.5%] h-auto w-full"
          />
        </div>
      </Container>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/60">
        © {new Date().getFullYear()} {SITE.name}. All rights reserved.
      </div>
    </footer>
  );
}
