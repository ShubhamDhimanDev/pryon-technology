"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { PROJECTS } from "@/lib/site";

const N = PROJECTS.length;
const AUTOPLAY_MS = 5000;
const SWIPE_PX = 40;

/** Where slide `i` sits relative to the active one: 0 centre, ±1 beside it, ±2 parked out of sight. */
function position(i: number, active: number) {
  let d = (((i - active) % N) + N) % N;
  if (d > N / 2) d -= N;
  return Math.max(-2, Math.min(2, d));
}

/** A product screenshot in a plain window frame. */
function Slide({
  project,
  pos,
  index,
  onSelect,
}: {
  project: (typeof PROJECTS)[number];
  pos: number;
  index: number;
  onSelect: () => void;
}) {
  return (
    <figure
      className="cover-item"
      data-pos={pos}
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${N}: ${project.name}`}
      aria-hidden={pos !== 0 || undefined}
      onClick={pos !== 0 ? onSelect : undefined}
    >
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_32px_64px_-36px_rgba(11,31,58,0.4)]">
        <div aria-hidden="true" className="flex gap-1.5 border-b border-line px-3 py-2.5">
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="h-2 w-2 rounded-full bg-line" />
        </div>
        <div className="relative aspect-[4/3]">
          <Image
            src={project.screen}
            alt={project.screenAlt}
            fill
            sizes="(min-width:1280px) 680px, (min-width:1024px) 58vw, 74vw"
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "auto"}
            draggable={false}
            className="select-none object-cover object-top"
          />
        </div>
      </div>
      <figcaption className="mt-3 text-center text-sm leading-snug text-slate">
        <span className="font-semibold text-navy">{project.name}</span>
        <span className="block">{project.kind}</span>
      </figcaption>
    </figure>
  );
}

/**
 * A 3D cover-flow of our products: the active one faces forward at full size, its neighbours
 * turn away on either side. Auto-advances, and can be driven by buttons, dots, arrow keys,
 * swiping or a click on a neighbour.
 */
export default function ProjectCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const dragFrom = useRef<number | null>(null);
  // a swipe that starts on a neighbour must not also count as a click on it
  const swiped = useRef(false);

  const go = useCallback((to: number) => setActive(((to % N) + N) % N), []);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % N), AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [paused, reduceMotion, active]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Products we have built"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(active - 1);
        if (e.key === "ArrowRight") go(active + 1);
      }}
    >
      <div
        className="cover-stage"
        onPointerDown={(e) => {
          dragFrom.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const from = dragFrom.current;
          dragFrom.current = null;
          if (from !== null && Math.abs(e.clientX - from) > SWIPE_PX) {
            swiped.current = true;
            window.setTimeout(() => (swiped.current = false), 0);
            go(active + (e.clientX < from ? 1 : -1));
          }
        }}
        onPointerCancel={() => (dragFrom.current = null)}
      >
        {PROJECTS.map((p, i) => (
          <Slide key={p.name} project={p} index={i} pos={position(i, active)} onSelect={() => !swiped.current && go(i)} />
        ))}
      </div>

      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(active - 1)}
          aria-label="Previous project"
          className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition hover:border-navy"
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <div className="flex items-center gap-2" role="group" aria-label="Choose a project">
          {PROJECTS.map((p, i) => (
            <button
              key={p.name}
              type="button"
              onClick={() => go(i)}
              aria-label={p.name}
              aria-current={i === active || undefined}
              className="group grid h-6 w-5 place-items-center"
            >
              <span
                className={
                  "block h-2 rounded-full transition-all duration-300 " +
                  (i === active ? "w-6 bg-navy" : "w-2 bg-navy/25 group-hover:bg-navy/50")
                }
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label="Next project"
          className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy transition hover:border-navy"
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
