import {
  Bot,
  Code2,
  Globe,
  KeyRound,
  Layers,
  LifeBuoy,
  MessageSquareText,
  Plug,
  Search,
  ShoppingBag,
  type LucideProps,
} from "lucide-react";
import type { ReactNode } from "react";
import { Reveal } from "./motion";

const ICONS = {
  globe: Globe,
  "shopping-bag": ShoppingBag,
  search: Search,
  code: Code2,
  bot: Bot,
  plug: Plug,
  layers: Layers,
  message: MessageSquareText,
  key: KeyRound,
  "life-buoy": LifeBuoy,
} as const;

export function Icon({ name, ...props }: { name: keyof typeof ICONS } & LucideProps) {
  const Cmp = ICONS[name];
  return <Cmp strokeWidth={1.75} aria-hidden="true" {...props} />;
}

export { PrimaryButton, TextLink } from "./Buttons";

export function SectionHead({
  eyebrow,
  title,
  desc,
  center = false,
  compact = false,
}: {
  eyebrow: string;
  title: ReactNode;
  desc?: string;
  center?: boolean;
  /** smaller headline for split-column layouts */
  compact?: boolean;
}) {
  return (
    <Reveal className={"max-w-3xl " + (center ? "mx-auto text-center" : "")}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className={compact ? "headline-sm" : "headline"}>{title}</h2>
      {desc && <p className="lede mt-5">{desc}</p>}
    </Reveal>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={"mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10 " + className}>{children}</div>;
}
