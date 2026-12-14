"use client";

import { MotionConfig, motion, type HTMLMotionProps } from "motion/react";
import { useSyncExternalStore, type ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Respects the visitor's reduced-motion setting for every animation below. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

type DivProps = Omit<HTMLMotionProps<"div">, "children"> & { children?: ReactNode; delay?: number };

/** Fade + rise into view once. */
export function Reveal({ children, delay = 0, ...rest }: DivProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Opens from a rounded inset as it scrolls into view, while its content settles from a slight zoom. */
export function ClipReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={"overflow-hidden motion-reduce:![clip-path:none] " + className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={{
        hidden: { clipPath: "inset(8% 6% 8% 6% round 28px)" },
        show: { clipPath: "inset(0% 0% 0% 0% round 0px)" },
      }}
      transition={{ duration: 1, ease: EASE }}
    >
      {/* a positioned child keeps next/image `fill` working inside */}
      <motion.div
        className="relative h-full w-full"
        variants={{ hidden: { scale: 1.08 }, show: { scale: 1 } }}
        transition={{ duration: 1.2, ease: EASE }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

const PIN_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/** True when pinned, scroll-driven layouts are active (desktop, motion allowed). Mirrors the CSS `.pin` rule. */
export function usePinned() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(PIN_QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(PIN_QUERY).matches,
    () => false,
  );
}
