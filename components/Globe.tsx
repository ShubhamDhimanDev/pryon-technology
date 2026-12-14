"use client";

import { useEffect, useRef, useState } from "react";
import type { Globe as CobeGlobe, Marker } from "cobe";
import { LOCATIONS } from "@/lib/site";
import Flag from "./Flag";

const RAD = Math.PI / 180;
const ELEVATION = 0.01;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/* brand colours as 0–1 RGB */
const BLUE: [number, number, number] = [0.027, 0.341, 0.722];
const TEAL: [number, number, number] = [0.027, 0.6, 0.647];

/** Rotation that brings a place to the upper middle of the globe, where the cropped view shows it. */
function facing([lat, lon]: [number, number]) {
  return { phi: -Math.PI / 2 - lon * RAD, theta: clamp((lat - 27) * RAD, -0.55, 0.6) };
}

/** Where a place lands on the square canvas, as fractions of its size. Matches cobe's own projection. */
function project([lat, lon]: [number, number], phi: number, theta: number) {
  const r = 0.8 + ELEVATION;
  const a = lon * RAD + phi;
  const x = r * Math.cos(lat * RAD) * Math.cos(a);
  const y = r * Math.sin(lat * RAD);
  const z = -r * Math.cos(lat * RAD) * Math.sin(a);
  const up = Math.cos(theta) * y - Math.sin(theta) * z;
  const depth = Math.sin(theta) * y + Math.cos(theta) * z;
  return { x: (x + 1) / 2, y: (1 - up) / 2, visible: depth > 0.03 };
}

const markers = (active: number): Marker[] =>
  LOCATIONS.map((l, i) => ({ location: l.location, size: i === active ? 0.045 : 0.026, color: i === active ? TEAL : BLUE }));

/**
 * Dotted WebGL globe (cobe) with a flag label per location. Drag to turn it; choosing a
 * location turns it there. cobe is only downloaded once the globe is about to be seen.
 */
export default function Globe({
  active,
  onSelect,
  onInteract,
}: {
  active: number;
  onSelect: (i: number) => void;
  onInteract: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const view = useRef({ ...facing(LOCATIONS[active].location), target: null as ReturnType<typeof facing> | null });
  const activeRef = useRef(active);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    activeRef.current = active;
    view.current.target = facing(LOCATIONS[active].location);
  }, [active]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let globe: CobeGlobe | null = null;
    let frame = 0;
    let visible = false;
    let cancelled = false;
    let size = el.clientWidth;
    let drawnActive = -1;
    const shift: number[] = LOCATIONS.map(() => 0);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const placeLabels = () => {
      const { phi, theta } = view.current;
      const taken: { left: number; top: number; w: number; h: number }[] = [];
      // the wrapper is wider than its cropping box on phones: keep labels inside what shows
      const wrap = el.parentElement!;
      const from = -wrap.offsetLeft + 4;
      const to = -wrap.offsetLeft + wrap.parentElement!.clientWidth - 4;
      // the chosen label is placed first, so the others move out of its way
      const order = LOCATIONS.map((_, i) => i).sort((a, b) => Number(b === activeRef.current) - Number(a === activeRef.current));
      for (const i of order) {
        const node = labels.current[i];
        if (!node) continue;
        const p = project(LOCATIONS[i].location, phi, theta);
        const w = node.offsetWidth;
        const h = node.offsetHeight;
        const left = clamp(p.x * size - w / 2, from, Math.max(from, to - w));
        const base = Math.max(2, p.y * size - h - 12);
        const hits = (top: number) =>
          taken.some((t) => left < t.left + t.w + 4 && left + w + 4 > t.left && top < t.top + t.h + 4 && top + h + 4 > t.top);
        let top = base;
        if (p.visible) {
          // try the nearest free slot above the marker, then below it
          for (let k = 1; hits(top) && k <= 5; k++) {
            const above = base - k * (h + 5);
            top = above >= 2 && !hits(above) ? above : base + k * (h + 5);
          }
          taken.push({ left, top, w, h });
        }
        shift[i] += (top - base - shift[i]) * (still ? 1 : 0.2);
        node.style.transform = `translate3d(${left}px, ${base + shift[i]}px, 0)`;
        node.style.opacity = p.visible ? "1" : "0";
        node.style.pointerEvents = p.visible ? "auto" : "none";
      }
    };

    const tick = () => {
      frame = 0;
      const v = view.current;
      if (v.target && !drag.current) {
        const turn = Math.atan2(Math.sin(v.target.phi - v.phi), Math.cos(v.target.phi - v.phi)); // shortest way round
        const tilt = v.target.theta - v.theta;
        const ease = still ? 1 : 0.07;
        v.phi += turn * ease;
        v.theta += tilt * ease;
        if (Math.abs(turn) < 0.002 && Math.abs(tilt) < 0.002) v.target = null;
      }
      const changed = drawnActive !== activeRef.current;
      drawnActive = activeRef.current;
      globe?.update({ phi: v.phi, theta: v.theta, ...(changed ? { markers: markers(drawnActive) } : {}) });
      placeLabels();
      if (visible) frame = requestAnimationFrame(tick);
    };

    const start = async () => {
      const { default: createGlobe } = await import("cobe");
      if (cancelled || globe) return;
      // cobe moves the canvas into its own wrapper, so React must not own the canvas element
      const canvas = document.createElement("canvas");
      canvas.style.cssText = "width:100%;height:100%;display:block";
      el.prepend(canvas);
      globe = createGlobe(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        width: size,
        height: size,
        phi: view.current.phi,
        theta: view.current.theta,
        dark: 0,
        diffuse: 1.1,
        mapSamples: 18000,
        mapBrightness: 0.6, // lower = paler land dots
        baseColor: [1, 1, 1],
        markerColor: BLUE,
        glowColor: [1, 1, 1],
        markers: markers(activeRef.current),
        markerElevation: ELEVATION,
      });
      setReady(true);
      if (visible && !frame) tick();
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) return;
        if (!globe) void start();
        else if (!frame) tick();
      },
      { rootMargin: "200px" },
    );
    seen.observe(el);

    const resized = new ResizeObserver(() => {
      size = el.clientWidth;
      globe?.update({ width: size, height: size });
    });
    resized.observe(el);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      globe?.destroy();
      el.querySelector("canvas")?.parentElement?.remove();
    };
  }, []);

  const release = () => {
    drag.current = null;
  };

  return (
    <div
      ref={host}
      className={
        "relative aspect-square w-full cursor-grab touch-pan-y select-none transition-opacity duration-700 active:cursor-grabbing " +
        (ready ? "opacity-100" : "opacity-0")
      }
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, y: e.clientY };
        view.current.target = null;
        e.currentTarget.setPointerCapture(e.pointerId);
        onInteract();
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const radius = e.currentTarget.clientWidth * 0.4;
        view.current.phi += (e.clientX - drag.current.x) / radius;
        view.current.theta = clamp(view.current.theta + (e.clientY - drag.current.y) / radius, -0.7, 0.8);
        drag.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      {/* a pointer shortcut only: the buttons under the globe do the same for keyboard and screen readers */}
      {LOCATIONS.map((l, i) => (
        <button
          key={l.code}
          ref={(node) => {
            labels.current[i] = node;
          }}
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onSelect(i)}
          className={
            "absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-lg shadow-navy/20 transition-[opacity,background-color] duration-300 sm:text-sm " +
            (i === active ? "z-20 bg-navy" : "z-10 bg-blue/80 hover:bg-blue")
          }
        >
          <Flag code={l.code} size={18} />
          {l.label}
        </button>
      ))}
    </div>
  );
}
