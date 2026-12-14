"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { STEPS } from "@/lib/site";
import { Container, SectionHead } from "./ui";
import { Reveal } from "./motion";

const LAST = STEPS.length - 1;

/** One step, with the connector to the next one filling as the page scrolls. */
function Step({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const at = i / LAST;
  const fill = useTransform(progress, [at, (i + 1) / LAST], [0, 1]);
  const dotBg = useTransform(progress, [at - 0.05, at], ["#f4f7fa", "#0b1f3a"]);
  const dotText = useTransform(progress, [at - 0.05, at], ["#0b1f3a", "#ffffff"]);
  const s = STEPS[i];

  return (
    <li className="relative flex gap-5 lg:flex-col lg:items-center lg:gap-0 lg:px-4 lg:text-center">
      {i < LAST && (
        <>
          {/* phones: downwards to the next step */}
          <span aria-hidden="true" className="absolute -bottom-10 left-6 top-12 w-px bg-line lg:hidden">
            <motion.span style={{ scaleY: fill }} className="block h-full origin-top bg-navy motion-reduce:!transform-none" />
          </span>
          {/* desktop: across to the next step */}
          <span aria-hidden="true" className="absolute left-1/2 top-6 hidden h-px w-full bg-line lg:block">
            <motion.span style={{ scaleX: fill }} className="block h-full origin-left bg-navy motion-reduce:!transform-none" />
          </span>
        </>
      )}
      <motion.span
        style={{ backgroundColor: dotBg, color: dotText }}
        className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full text-base font-bold motion-reduce:!bg-navy motion-reduce:!text-white"
      >
        {i + 1}
      </motion.span>
      <Reveal delay={i * 0.06} className="lg:mt-5">
        <h3 className="text-xl font-semibold">{s.title}</h3>
        <p className="mt-2 leading-relaxed text-slate">{s.desc}</p>
      </Reveal>
    </li>
  );
}

export default function Process() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });

  return (
    <section id="process" className="section">
      <Container>
        <SectionHead center eyebrow="Process" title="Four steps. No surprises." />
        <ol ref={ref} className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-4 lg:gap-0">
          {STEPS.map((s, i) => (
            <Step key={s.title} i={i} progress={scrollYProgress} />
          ))}
        </ol>
      </Container>
    </section>
  );
}
