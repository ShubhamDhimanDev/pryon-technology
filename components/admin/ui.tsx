import type { ReactNode } from "react";

export const input =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-navy placeholder:text-slate/60 focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/20";
export const button =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-blue disabled:opacity-60";
export const ghost =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-semibold text-navy transition-colors hover:border-navy disabled:opacity-60";
export const danger = "text-sm font-semibold text-[#b42318] underline-offset-4 hover:underline";

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Card({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={"rounded-2xl border border-line bg-white p-5 sm:p-6 " + className}>
      {title && <h2 className="mb-4 text-base font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

export function Field({ label, hint, htmlFor, children }: { label: string; hint?: ReactNode; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-slate">{hint}</p>}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "ok" | "error"; children: ReactNode }) {
  const tones = {
    info: "border-blue/25 bg-blue/5 text-navy",
    ok: "border-green/40 bg-green/10 text-[#0a6b4f]",
    error: "border-[#b42318]/30 bg-[#b42318]/5 text-[#b42318]",
  };
  return (
    <p role={tone === "error" ? "alert" : "status"} className={"rounded-xl border px-4 py-3 text-sm " + tones[tone]}>
      {children}
    </p>
  );
}

const BADGES: Record<string, string> = {
  new: "bg-blue/10 text-blue",
  contacted: "bg-teal/10 text-[#05636b]",
  qualified: "bg-mint/20 text-[#0a6b4f]",
  won: "bg-green/25 text-[#0a6b4f]",
  lost: "bg-mist text-slate",
  spam: "bg-[#b42318]/10 text-[#b42318]",
  published: "bg-green/20 text-[#0a6b4f]",
  scheduled: "bg-blue/10 text-blue",
  draft: "bg-mist text-slate",
  sent: "bg-green/20 text-[#0a6b4f]",
  failed: "bg-[#b42318]/10 text-[#b42318]",
  pending: "bg-mist text-slate",
  off: "bg-mist text-slate",
};

export const Badge = ({ value }: { value: string }) => (
  <span className={"inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize " + (BADGES[value] ?? "bg-mist")}>{value}</span>
);

export const dateTime = (date: Date) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(date);
