"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { Container } from "./ui";
import { PrimaryButton } from "./Buttons";
import { EASE, Reveal } from "./motion";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const rupees = (n: number) => `₹${inr.format(n)}`;

/** Rupee figure that counts to its new value. */
function CountRupees({ value }: { value: number }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => rupees(Math.round(v)));
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.7, ease: EASE });
    return () => c.stop();
  }, [value, mv]);
  return <motion.span>{text}</motion.span>;
}

function Slider({
  id, label, hint, value, min, max, step, onChange, format,
}: {
  id: string; label: string; hint?: string; value: number; min: number; max: number; step: number;
  onChange: (n: number) => void; format: (n: number) => string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-medium">{label}</label>
        <output htmlFor={id} className="whitespace-nowrap text-lg font-bold text-blue">{format(value)}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 h-2 w-full cursor-pointer accent-blue"
      />
      {hint && <p className="mt-2 text-xs leading-relaxed text-slate">{hint}</p>}
    </div>
  );
}

/** The visitor's own numbers in, one large yearly figure out. The assumption is shown and editable. */
export default function Estimator() {
  const [hours, setHours] = useState(15);
  const [rate, setRate] = useState(500);
  const [share, setShare] = useState(40);

  const yearlyHours = hours * 4.33 * 12;
  const yearlyCost = yearlyHours * rate;
  const saved = yearlyCost * (share / 100);
  const hoursSaved = yearlyHours * (share / 100);

  return (
    <section id="estimator" aria-labelledby="estimator-title" className="section bg-mist">
      <Container>
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Automation estimator</p>
          <h2 id="estimator-title" className="headline">
            What is repetitive work costing you?
          </h2>
          <p className="lede mt-5">Set the sliders to match your team. We confirm the real figure after looking at your process.</p>
        </Reveal>

        <Reveal delay={0.1} className="mt-10 grid rounded-tile bg-white lg:mt-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-9 p-6 sm:p-10">
            <Slider id="hours" label="Repetitive work per week" value={hours} min={1} max={80} step={1} onChange={setHours} format={(n) => `${n} hrs`} />
            <Slider id="rate" label="Cost per hour" value={rate} min={100} max={3000} step={50} onChange={setRate} format={rupees} />
            <Slider
              id="share"
              label="Share we can automate"
              hint="An assumption. 40% is a cautious starting point."
              value={share}
              min={10}
              max={80}
              step={5}
              onChange={setShare}
              format={(n) => `${n}%`}
            />
          </div>

          <div className="@container border-t border-line p-6 text-center sm:p-10 lg:border-l lg:border-t-0">
            <p className="text-slate">It costs you about</p>
            <p aria-hidden="true" className="mt-3 text-[length:clamp(1.5rem,12cqw,6rem)] font-bold leading-none tracking-tight tabular-nums">
              <CountRupees value={yearlyCost} />
            </p>
            <p className="mt-3 text-slate">a year</p>
            <p className="mx-auto mt-8 max-w-md border-t border-line pt-6 text-lg leading-relaxed">
              Automating {share}% could give back <strong>{rupees(saved)}</strong> and{" "}
              <strong>{inr.format(hoursSaved)} hours</strong> a year.
            </p>
            <p className="sr-only" aria-live="polite">
              Repetitive work costs about {rupees(yearlyCost)} a year.
            </p>
            <div className="mt-8 flex justify-center">
              <PrimaryButton href="#contact">Get a proper estimate</PrimaryButton>
            </div>
            <p className="mt-4 text-xs text-slate">A simple estimate from your inputs, not a promise.</p>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
