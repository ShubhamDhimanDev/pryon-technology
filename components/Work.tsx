import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/lib/site";
import { Container } from "./ui";
import { ClipReveal, Reveal } from "./motion";

/** Navy chapter: each product gets its name and a short summary beside its screen. */
export default function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="on-navy section bg-navy text-white">
      <Container>
        <Reveal>
          <p className="eyebrow">Work</p>
          <h2 id="work-title" className="headline">
            Products we have built.
          </h2>
        </Reveal>

        <div className="mt-12 space-y-16 lg:mt-16 lg:space-y-20">
          {PROJECTS.map((p, i) => {
            const flip = i % 2 === 1; // screenshot on the left for every second product
            return (
              <article
                key={p.name}
                className={
                  "grid gap-8 lg:items-center lg:gap-14 " + (flip ? "lg:grid-cols-[1.35fr_1fr]" : "lg:grid-cols-[1fr_1.35fr]")
                }
              >
                <Reveal className={flip ? "lg:order-2" : ""}>
                  <p className="eyebrow">{p.type}</p>
                  <h3 className="headline-sm">{p.name}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-white/75">{p.summary}</p>
                  <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-white/15 pt-4 text-sm font-medium text-white/70">
                    {p.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  {p.url && (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-mint hover:underline"
                    >
                      Visit {new URL(p.url).hostname} <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                </Reveal>

                <ClipReveal className="rounded-tile bg-white/5">
                  <div className="relative aspect-[4/3] lg:aspect-[16/11]">
                    <Image
                      src={p.shot}
                      alt={p.shotAlt}
                      fill
                      sizes="(min-width:1280px) 660px, (min-width:1024px) 55vw, 94vw"
                      className={"object-cover " + ("shotTop" in p && p.shotTop ? "object-top" : "")}
                    />
                  </div>
                </ClipReveal>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
