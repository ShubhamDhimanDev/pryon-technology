"use client";

import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { EASE } from "./motion";

/* Core Web Vitals gauges, using Google's published "good" and "poor" thresholds. */

const VITALS = [
  { name: "LCP", full: "Largest Contentful Paint", note: "How fast the main content loads", value: "≤ 2.5 s", good: 2.5, max: 4, poor: "Poor above 4 s" },
  { name: "INP", full: "Interaction to Next Paint", note: "How quickly the page responds to taps and clicks", value: "≤ 200 ms", good: 200, max: 500, poor: "Poor above 500 ms" },
  { name: "CLS", full: "Cumulative Layout Shift", note: "How stable the layout stays while loading", value: "≤ 0.1", good: 0.1, max: 0.25, poor: "Poor above 0.25" },
];

const CX = 100, CY = 100, R = 78;
const pt = (frac: number) => {
  const a = Math.PI * (1 - frac); // 180° → 0°
  return [CX + R * Math.cos(a), CY - R * Math.sin(a)] as const;
};
const arc = (from: number, to: number) => {
  const [x1, y1] = pt(from);
  const [x2, y2] = pt(to);
  return `M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`;
};

function Gauge({ v, i }: { v: (typeof VITALS)[number]; i: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -80px 0px" });
  const frac = v.good / v.max;

  // phones: gauge beside its text, so three of them stay short; wider screens: stacked and centred
  return (
    <div className="flex items-center gap-4 sm:block sm:text-center">
      <svg ref={ref} viewBox="0 0 200 110" role="img" aria-label={`${v.full}: our target is ${v.value}`} className="w-28 shrink-0 sm:mx-auto sm:w-full sm:max-w-[200px]">
        <path d={arc(0, 1)} fill="none" stroke="#dde4ec" strokeWidth="12" strokeLinecap="round" />
        <motion.path
          d={arc(0, frac)}
          fill="none"
          stroke="#0757b8"
          strokeWidth="12"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: inView ? 1 : 0 }}
          transition={{ duration: 1.4, delay: 0.15 * i, ease: EASE }}
        />
        <text x="100" y="94" textAnchor="middle" fontSize="23" fontWeight="700" fill="#0b1f3a">
          {v.value}
        </text>
      </svg>
      <div className="min-w-0">
        <p className="text-sm font-semibold sm:mt-2">
          {v.name}
          <span className="block font-medium">{v.full}</span>
        </p>
        <p className="mt-1.5 text-sm leading-snug text-slate sm:mx-auto sm:max-w-[14rem]">{v.note}</p>
        <p className="mt-1 text-xs text-slate">{v.poor}</p>
      </div>
    </div>
  );
}

export default function VitalsGauges() {
  return (
    <div className="mt-8 grid gap-7 sm:mt-9 sm:grid-cols-3 sm:gap-5">
      {VITALS.map((v, i) => (
        <Gauge key={v.name} v={v} i={i} />
      ))}
    </div>
  );
}
