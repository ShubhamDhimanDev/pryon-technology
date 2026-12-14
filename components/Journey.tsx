"use client";

import { useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { JOURNEY, SERVICES } from "@/lib/site";
import { Container, TextLink } from "./ui";
import { usePinned } from "./motion";
import { SCREENS } from "./JourneyScreens";

const N = JOURNEY.length;

/**
 * One customer's path, one step per service. Desktop: the section pins and the screen
 * changes as you scroll. Small screens and reduced motion: six ordinary stacked blocks.
 */
export default function Journey() {
  const ref = useRef<HTMLElement>(null);
  const pinned = usePinned();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(N - 1, Math.max(0, Math.floor(p * N)))));

  function jump(i: number) {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / N) * range, behavior: "smooth" });
  }

  return (
    <section
      id="solutions"
      ref={ref}
      aria-labelledby="journey-title"
      className="pin relative"
      style={{ ["--pin-h" as string]: "320vh" }}
    >
      <div className="pin-stick journey-stick section">
        <Container className="journey-inner">
          <div className="journey-head">
            <h2 id="journey-title" className="headline-sm">
              From first search to repeat sale.
            </h2>
            <p className="lede mt-3 shrink-0 lg:mt-0">One team builds every step.</p>
          </div>

          <div className="journey-stage">
            {/* the tile stays put while the screens change on top of it */}
            <div aria-hidden="true" className="journey-backdrop journey-grid">
              <span />
              <span className="rounded-tile bg-mist" />
            </div>

            <ol className="journey-list">
              {JOURNEY.map((step, i) => {
                const service = SERVICES.find((s) => s.icon === step.icon)!;
                const Screen = SCREENS[i];
                return (
                  <li
                    key={step.short}
                    className="journey-step journey-grid"
                    data-on={active === i}
                    // keyboard users tabbing into a hidden step are scrolled to it
                    onFocus={() => pinned && active !== i && jump(i)}
                  >
                    <div className="journey-copy">
                      <h3>
                        <span className="eyebrow block">
                          {i + 1}. {service.title}
                        </span>
                        <span className="block text-3xl font-semibold leading-tight tracking-tight lg:text-4xl">
                          {step.headline}
                        </span>
                      </h3>
                      <p className="lede mt-4">{service.desc}</p>
                      <ul className="mt-5 space-y-2 text-[15px]">
                        {service.points.map((point) => (
                          <li key={point} className="flex gap-3 border-t border-line pt-2">
                            {point}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-5">
                        <TextLink href="#contact">
                          Discuss this<span className="sr-only">: {service.title}</span>
                        </TextLink>
                      </p>
                    </div>

                    <div className="journey-visual">
                      {/* made-up store content: described for screen readers, kept out of search snippets */}
                      <div role="img" aria-label={step.screen} data-nosnippet className="journey-mock">
                        <Screen />
                      </div>
                      <p className="text-xs text-slate">Illustrative example</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="journey-rail">
            {JOURNEY.map((step, i) => (
              <button
                key={step.short}
                type="button"
                onClick={() => jump(i)}
                aria-current={active === i ? "step" : undefined}
                className={
                  "border-t-2 pt-2.5 text-left text-sm font-semibold transition-colors duration-300 " +
                  (i <= active ? "border-navy " : "border-line ") +
                  (active === i ? "text-navy" : "text-slate/70 hover:text-navy")
                }
              >
                {step.short}
              </button>
            ))}
          </div>
        </Container>
      </div>
    </section>
  );
}
