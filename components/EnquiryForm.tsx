"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { SERVICES } from "@/lib/site";

const BUDGETS = ["Not sure yet", "Under ₹50,000", "₹50,000 – ₹2 lakh", "₹2 – ₹5 lakh", "₹5 lakh+"];

export const field =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-navy placeholder:text-slate/60 focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/20";
export const label = "mb-1.5 block text-sm font-medium text-navy";

/**
 * The project enquiry form. It is used twice on the homepage (the welcome popup and the
 * section above the footer), so every id carries a per-instance prefix.
 */
export default function EnquiryForm({
  className = "",
  onSent,
}: {
  className?: string;
  /** called once an enquiry has been accepted by the server */
  onSent?: () => void;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;

  const [services, setServices] = useState<string[]>([]);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [sending, setSending] = useState(false);

  const toggle = (s: string) =>
    setServices((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const text = (k: string) => String(fd.get(k) ?? "").trim();

    setSending(true);
    setStatus(null);
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: text("name"),
          company: text("company"),
          phone: text("phone"),
          email: text("email"),
          budget: text("budget"),
          notes: text("notes"),
          website: text("website"),
          services,
          // where the visitor came from, shown beside the lead in the admin panel
          source: new URLSearchParams(window.location.search).get("utm_source") || document.referrer,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.message || "Could not send your enquiry. Please try again.");
      setStatus({ type: "success", message: "Thanks! We have your enquiry and will reply within one business day." });
      form.reset();
      setServices([]);
      onSent?.();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Something went wrong. Please try again.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} aria-label="Project enquiry" className={"relative text-navy " + className}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={id("name")} className={label}>Your name *</label>
          <input id={id("name")} name="name" required autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor={id("phone")} className={label}>Phone / WhatsApp *</label>
          <input id={id("phone")} name="phone" type="tel" required autoComplete="tel" className={field} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={id("email")} className={label}>Email *</label>
          <input id={id("email")} name="email" type="email" required autoComplete="email" className={field} />
        </div>
      </div>

      <fieldset className="mt-4">
        <legend className={label}>What do you need?</legend>
        <div className="flex flex-wrap gap-2">
          {SERVICES.map((s) => {
            const on = services.includes(s.title);
            return (
              <button
                key={s.title}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.title)}
                className={
                  "rounded-full border px-3.5 py-1.5 text-sm font-medium transition active:scale-95 " +
                  (on ? "border-navy bg-navy text-white" : "border-line text-navy hover:border-navy")
                }
              >
                {s.title}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4">
        <label htmlFor={id("notes")} className={label}>Project details *</label>
        <textarea
          id={id("notes")}
          name="notes"
          required
          rows={3}
          placeholder="What do you want to build or fix?"
          className={field + " resize-none"}
        />
      </div>

      {/* optional lead details, folded away; closed fields are still submitted */}
      <details className="group mt-3">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 py-1 text-sm font-semibold text-blue [&::-webkit-details-marker]:hidden">
          <Plus size={16} aria-hidden="true" className="transition-transform group-open:rotate-45" />
          Add company and budget (optional)
        </summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={id("company")} className={label}>Company / brand</label>
            <input id={id("company")} name="company" autoComplete="organization" className={field} />
          </div>
          <div>
            <label htmlFor={id("budget")} className={label}>Approximate budget</label>
            <select id={id("budget")} name="budget" defaultValue={BUDGETS[0]} className={field}>
              {BUDGETS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>
      </details>

      {/* Honeypot: hidden from people, filled by bots. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor={id("website")}>Leave this field empty</label>
        <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={sending}
        className="mt-5 flex h-13 w-full items-center justify-center gap-2.5 rounded-full bg-(image:--gradient-brand) text-base font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-80"
      >
        {sending && (
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        )}
        {sending ? "Sending…" : "Send enquiry"}
      </button>

      <div role="status" aria-live="polite">
        <AnimatePresence mode="wait">
          {status && (
            <motion.p
              key={status.type + status.message}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={"mt-4 text-sm font-medium " + (status.type === "success" ? "text-[#0a7a5a]" : "text-[#b42318]")}
            >
              {status.message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-3 text-xs text-slate">* Required. We only use your details to reply to this enquiry.</p>
    </form>
  );
}
