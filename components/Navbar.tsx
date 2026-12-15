"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Download, Menu, X } from "lucide-react";
import { NAV } from "@/lib/site";
import { EASE } from "./motion";
import DeckDialog from "./DeckDialog";

/** Full-width bar over the hero; condenses into a floating pill once the hero is mostly scrolled past. */
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const [deckOpen, setDeckOpen] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setFloating(y > window.innerHeight * 0.6));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        className={
          "sticky top-0 z-50 h-16 transition-colors duration-300 " +
          (floating ? "pointer-events-none" : "bg-white/90 backdrop-blur-xl")
        }
      >
        <div
          className={
            "pointer-events-auto mx-auto flex items-center justify-between border transition-all duration-500 ease-(--ease-out-soft) motion-reduce:transition-none " +
            (floating
              ? "h-14 max-w-[min(58rem,calc(100%-1.5rem))] translate-y-2.5 rounded-full border-line bg-white/95 pl-5 pr-2 shadow-[0_14px_32px_-20px_rgba(11,31,58,0.4)] backdrop-blur-xl"
              : "h-16 max-w-7xl rounded-none border-transparent px-5 sm:px-8 lg:px-10")
          }
        >
          <Link href="/#top" aria-label="Pryon Technologies home" className="shrink-0 rounded-full">
            <Image
              src="/brand/pryon-logo.png"
              alt="Pryon Technologies"
              width={1770}
              height={580}
              sizes="140px"
              loading="eager"
              className={"w-auto transition-all duration-300 " + (floating ? "h-9" : "h-10 sm:h-11")}
            />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 md:flex lg:gap-8">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="rounded-full text-sm font-medium text-slate transition-colors hover:text-navy">
                {n.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDeckOpen(true)}
              aria-label="Download deck"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-3 text-sm font-semibold text-navy transition-colors hover:border-navy lg:px-4"
            >
              <Download size={18} aria-hidden="true" />
              <span className="hidden lg:inline">Download deck</span>
            </button>
            <Link
              href="/#contact"
              className="hidden h-10 items-center rounded-full bg-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-blue sm:inline-flex"
            >
              Start a project
            </Link>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white md:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              id="mobile-nav"
              aria-label="Mobile"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="pointer-events-auto absolute inset-x-3 top-[4.5rem] rounded-tile border border-line bg-white px-5 py-3 shadow-[0_24px_48px_-24px_rgba(11,31,58,0.35)] md:hidden"
            >
              {NAV.map((n) => (
                <a
                  key={n.href}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="block border-b border-line py-3.5 text-base font-medium text-navy"
                >
                  {n.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setDeckOpen(true);
                }}
                className="flex w-full items-center gap-2 border-b border-line py-3.5 text-left text-base font-medium text-navy"
              >
                <Download size={18} aria-hidden="true" />
                Download deck
              </button>
              <Link
                href="/#contact"
                onClick={() => setOpen(false)}
                className="my-4 flex h-12 items-center justify-center rounded-full bg-navy text-base font-semibold text-white"
              >
                Start a project
              </Link>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <DeckDialog open={deckOpen} onClose={() => setDeckOpen(false)} />
    </>
  );
}
