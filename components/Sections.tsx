import Image from "next/image";
import { Plus } from "lucide-react";
import { FAQS, PARTNERS } from "@/lib/site";
import { Container, TextLink } from "./ui";
import { Reveal } from "./motion";

export function PartnerStrip() {
  // the second copy only exists to loop the carousel on small screens
  const items = [...PARTNERS, ...PARTNERS];
  return (
    <section id="partners" aria-labelledby="partners-title" className="border-y border-line py-10 lg:py-12">
      <Container>
        <h2 id="partners-title" className="text-center text-sm font-medium text-slate">
          Platforms we build with
        </h2>
        <div className="partner-strip mt-7">
          <ul className="partner-track">
            {items.map((p, i) => {
              const copy = i >= PARTNERS.length;
              return (
                <li key={i} className={"shrink-0 " + (copy ? "partner-dup" : "")} aria-hidden={copy || undefined}>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={copy ? -1 : undefined}
                    aria-label={`${p.name} website`}
                    className="grid h-14 place-items-center opacity-70 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0 focus-visible:opacity-100 focus-visible:grayscale-0"
                  >
                    <Image
                      src={p.src}
                      alt={p.name}
                      width={240}
                      height={96}
                      className="w-auto"
                      style={{ height: p.h }}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="section border-t border-line">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow">FAQ</p>
          <h2 className="headline-sm">Questions, answered.</h2>
          <p className="lede mb-6 mt-5 max-w-sm">Straight answers on services, pricing and timelines.</p>
          <TextLink href="#contact">Ask us something else</TextLink>
        </Reveal>
        <div className="faq-list divide-y divide-line border-y border-line">
          {FAQS.map((f) => (
            <details key={f.q} className="group" name="faq">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                <h3 className="text-lg font-semibold">{f.q}</h3>
                <Plus
                  size={20}
                  aria-hidden="true"
                  className="shrink-0 text-blue transition-transform duration-300 group-open:rotate-45"
                />
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-slate">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
