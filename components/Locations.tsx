"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { LOCATIONS } from "@/lib/site";
import { Container, SectionHead } from "./ui";
import Globe from "./Globe";
import Flag from "./Flag";

/** "Where we serve": an interactive globe that tours the locations until the visitor takes over. */
export default function Locations() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [touring, setTouring] = useState(true);

  useEffect(() => {
    if (!touring || !inView || reduced) return;
    const id = setInterval(() => setActive((i) => (i + 1) % LOCATIONS.length), 3200);
    return () => clearInterval(id);
  }, [touring, inView, reduced]);

  const choose = (i: number) => {
    setTouring(false);
    setActive(i);
  };

  return (
    <section id="locations" ref={ref} className="section overflow-hidden bg-mist">
      <Container>
        <SectionHead
          center
          eyebrow="Where we serve"
          title="One team. Six markets."
          desc="We serve businesses in India, Germany, Australia, the United States, the United Kingdom and Dubai."
        />

        {/* only the top of the globe shows; phones get a larger globe cropped at the sides */}
        <div className="relative mx-auto -mt-2 aspect-[1/0.86] w-full max-w-[68rem] overflow-hidden [mask-image:linear-gradient(to_bottom,black_72%,transparent)] sm:-mt-10 sm:aspect-[1/0.62]">
          <div className="-ml-[12%] w-[124%] sm:ml-0 sm:w-full">
            <Globe active={active} onSelect={choose} onInteract={() => setTouring(false)} />
          </div>
        </div>

        <ul className="relative z-40 mx-auto -mt-6 grid max-w-4xl grid-cols-2 gap-2 rounded-tile border border-line bg-white p-3 sm:grid-cols-3 lg:grid-cols-6">
          {LOCATIONS.map((l, i) => (
            <li key={l.code}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => choose(i)}
                className={
                  "flex w-full items-center justify-center gap-2.5 rounded-2xl px-3 py-3 text-sm font-semibold transition-colors " +
                  (i === active ? "bg-navy text-white" : "text-navy hover:bg-mist")
                }
              >
                <Flag code={l.code} />
                <span aria-hidden="true">{l.label}</span>
                <span className="sr-only">Show {l.name} on the globe</span>
              </button>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
