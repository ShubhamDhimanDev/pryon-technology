"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import { field, label } from "./EnquiryForm";

export const DECK_URL = "/downloads/Pryon-Technologies-Company-Overview.pdf";
const DECK_FILE = "Pryon-Technologies-Company-Overview.pdf";

/** Starts the browser's download of the deck. */
function startDownload() {
  const a = document.createElement("a");
  a.href = DECK_URL;
  a.download = DECK_FILE;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/**
 * A small form (name, email, phone) that hands over the company deck. The details are saved as a
 * lead through the same endpoint as the enquiry form, so the team knows who took the deck.
 */
export default function DeckDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.focus();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="deck-dialog-title"
      tabIndex={-1}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="enquiry-popup m-auto w-[calc(100%-1.5rem)] max-w-md overflow-hidden rounded-tile bg-white p-0 text-navy shadow-2xl backdrop:bg-navy/70 backdrop:backdrop-blur-sm"
    >
      {/* mounted only while open, so every opening starts with an empty form */}
      {open && <DeckBody close={() => ref.current?.close()} />}
    </dialog>
  );
}

function DeckBody({ close }: { close: () => void }) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const fd = new FormData(e.currentTarget);
    const text = (k: string) => String(fd.get(k) ?? "").trim();

    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: text("name"),
          email: text("email"),
          phone: text("phone"),
          website: text("website"),
          notes: "Downloaded the company deck.",
          services: ["Company deck"],
          source: new URLSearchParams(window.location.search).get("utm_source") || document.referrer,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.message || "Could not send your details. Please try again.");
      setDone(true);
      startDownload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {(
        <div className="popup-scroll relative max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-6 sm:p-8">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full text-slate transition hover:bg-mist hover:text-navy"
          >
            <X size={20} aria-hidden="true" />
          </button>
          <p className="eyebrow">Company deck</p>
          <h2 id="deck-dialog-title" className="pr-10 text-3xl font-semibold leading-tight tracking-tight">
            Download our deck
          </h2>

          {done ? (
            <div role="status" className="mt-4">
              <p className="text-base leading-relaxed text-slate">
                Thanks! Your download has started. If it did not, use the button below.
              </p>
              <a
                href={DECK_URL}
                download={DECK_FILE}
                className="mt-5 flex h-13 w-full items-center justify-center gap-2.5 rounded-full bg-(image:--gradient-brand) text-base font-semibold text-white transition hover:brightness-110"
              >
                <Download size={18} aria-hidden="true" />
                Download again
              </a>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="relative mt-4">
              <p className="mb-5 text-base leading-relaxed text-slate">
                Tell us where to reach you and the PDF downloads straight away.
              </p>
              <div className="space-y-4">
                <div>
                  <label htmlFor={id("name")} className={label}>Your name *</label>
                  <input id={id("name")} name="name" required autoComplete="name" className={field} />
                </div>
                <div>
                  <label htmlFor={id("email")} className={label}>Email *</label>
                  <input id={id("email")} name="email" type="email" required autoComplete="email" className={field} />
                </div>
                <div>
                  <label htmlFor={id("phone")} className={label}>Phone / WhatsApp *</label>
                  <input id={id("phone")} name="phone" type="tel" required autoComplete="tel" className={field} />
                </div>
              </div>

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
                {sending ? (
                  <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <Download size={18} aria-hidden="true" />
                )}
                {sending ? "Sending…" : "Download deck"}
              </button>

              <div role="alert">{error && <p className="mt-4 text-sm font-medium text-[#b42318]">{error}</p>}</div>
              <p className="mt-3 text-xs text-slate">* Required. We only use your details to follow up on the deck.</p>
            </form>
          )}
        </div>
      )}
    </>
  );
}
