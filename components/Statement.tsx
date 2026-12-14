"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Container } from "./ui";
import { usePinned } from "./motion";

const WORDS =
  "We build the technology. We make it easy to find. We automate the work that slows your business down.".split(" ");

/* the phrase that gets a drawn underline once the sentence has lit up */
const MARK_FROM = WORDS.indexOf("easy");
const MARK_TO = MARK_FROM + 3; // "easy to find."

function Word({ i, progress, pinned }: { i: number; progress: MotionValue<number>; pinned: boolean }) {
  const start = 0.04 + (i / WORDS.length) * 0.66;
  const opacity = useTransform(progress, [start, start + 0.07], [0.16, 1]);
  return <motion.span style={{ opacity: pinned ? opacity : 1 }}>{WORDS[i]}</motion.span>;
}

/** Navy statement: words light up as you scroll. */
export default function Statement() {
  const ref = useRef<HTMLElement>(null);
  const pinned = usePinned();
  // starts before the section pins, so the screen is never just dim text
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.5", "end end"] });
  const underline = useTransform(scrollYProgress, [0.72, 0.92], ["0% 0.07em", "100% 0.07em"]);

  const word = (i: number) => <Word key={i} i={i} progress={scrollYProgress} pinned={pinned} />;
  const spaced = (from: number, to: number) =>
    WORDS.slice(from, to).flatMap((_, k) => (k ? [" ", word(from + k)] : [word(from + k)]));

  return (
    <section
      ref={ref}
      aria-label="What Pryon does"
      className="pin on-navy relative bg-navy text-white"
      style={{ ["--pin-h" as string]: "140vh" }}
    >
      <div className="pin-stick section flex items-center">
        <Container>
          <p className="eyebrow !mb-6">What we do</p>
          <h2 className="headline max-w-5xl">
            {spaced(0, MARK_FROM)}{" "}
            <motion.span
              className="box-decoration-clone bg-[linear-gradient(var(--color-mint),var(--color-mint))] bg-no-repeat [background-position:0_100%]"
              style={{ backgroundSize: pinned ? underline : "100% 0.07em" }}
            >
              {spaced(MARK_FROM, MARK_TO)}
            </motion.span>{" "}
            {spaced(MARK_TO, WORDS.length)}
          </h2>
        </Container>
      </div>
    </section>
  );
}
