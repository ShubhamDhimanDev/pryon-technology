"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import EnquiryForm from "./EnquiryForm";

const DELAY_MS = 1500;

/**
 * Opens the enquiry form in a modal shortly after the homepage loads. It is the same form as the
 * one above the footer. It opens on every load.
 * Uses the native <dialog>, which brings the focus trap, Esc to close and an inert page behind it.
 */
export default function EnquiryPopup() {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // someone who followed a link straight to the form does not need it twice
    if (window.location.hash === "#contact") return;
    const t = window.setTimeout(() => setOpen(true), DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog || dialog.open) return;
    dialog.showModal();
    // start on the dialog itself, so no button shows a focus ring and no phone keyboard pops up
    dialog.focus();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  function close() {
    setOpen(false);
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="enquiry-popup-title"
      tabIndex={-1}
      // fires for the close button, Esc and the backdrop alike
      onClose={close}
      // a click on the dialog itself (not its content) is a click on the backdrop
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="enquiry-popup m-auto w-[calc(100%-1.5rem)] max-w-xl overflow-hidden rounded-tile bg-white p-0 text-navy shadow-2xl backdrop:bg-navy/70 backdrop:backdrop-blur-sm"
    >
      {open && (
        // the scrolling happens here, inside the rounded dialog, so the scrollbar stays within its corners
        <div className="popup-scroll relative max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-6 sm:p-8">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Close"
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full text-slate transition hover:bg-mist hover:text-navy"
          >
            <X size={20} aria-hidden="true" />
          </button>
          <p className="eyebrow">Start a project</p>
          <h2 id="enquiry-popup-title" className="pr-10 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Tell us what to build.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate">
            We reply within one business day and set up a free discovery call.
          </p>
          <EnquiryForm className="mt-6" />
        </div>
      )}
    </dialog>
  );
}
