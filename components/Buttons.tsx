import { ArrowRight, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

const VARIANTS = {
  navy: { root: "bg-navy text-white", fill: "bg-blue" },
  /** Reserved for the hero and contact calls-to-action. */
  gradient: { root: "bg-(image:--gradient-brand) text-white", fill: "bg-navy" },
  /** For navy backgrounds. */
  light: { root: "bg-white text-navy hover:text-white focus-visible:text-white", fill: "bg-navy" },
};

const EASE_CLASS = "duration-500 ease-(--ease-out-soft) motion-reduce:transition-none";

/** Pill button: on hover the arrow chip grows to fill the pill and a second arrow slides in. */
export function PrimaryButton({
  href,
  children,
  variant = "navy",
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
}) {
  const v = VARIANTS[variant];
  const arrow = "col-start-1 row-start-1 transition-transform " + EASE_CLASS;

  return (
    <a
      href={href}
      className={`group relative isolate inline-flex h-13 items-center gap-4 overflow-hidden rounded-full pl-7 pr-2 text-base font-semibold transition-colors duration-300 sm:shrink-0 sm:whitespace-nowrap ${v.root}`}
    >
      <span
        aria-hidden="true"
        className={`absolute right-2 top-2 -z-10 h-9 w-9 rounded-full transition-transform group-hover:scale-[18] group-focus-visible:scale-[18] ${EASE_CLASS} ${v.fill}`}
      />
      {children}
      <span
        aria-hidden="true"
        className={`grid h-9 w-9 place-items-center overflow-hidden rounded-full text-white ${v.fill}`}
      >
        <ArrowRight size={18} className={arrow + " group-hover:translate-x-7 group-focus-visible:translate-x-7"} />
        <ArrowRight size={18} className={arrow + " -translate-x-7 group-hover:translate-x-0 group-focus-visible:translate-x-0"} />
      </span>
    </a>
  );
}

/** Secondary action: a plain text link with a chevron. */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="group inline-flex items-center gap-1 text-base font-semibold text-blue underline-offset-4 hover:underline"
    >
      {children}
      <ChevronRight
        size={18}
        aria-hidden="true"
        className="transition-transform group-hover:translate-x-0.5"
      />
    </a>
  );
}
