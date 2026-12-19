"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "@/lib/store";

/** Dot + label cursor for fine pointers. Labels come from data-cursor attributes. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || prefersReducedMotion()) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only capability check
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");
    const el = dot.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 0.25, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.25, ease: "power3" });

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor], a, button");
      setLabel(target ? target.dataset.cursor ?? "" : null);
    };
    const onLeave = () => setLabel(null);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  if (!enabled) return <div ref={dot} hidden />;

  const big = label !== null;
  return (
    <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[100] mix-blend-difference">
      <div
        className={`-translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full bg-white text-black transition-[width,height] duration-300 ease-out ${
          big ? (label ? "h-20 w-20" : "h-10 w-10") : "h-2.5 w-2.5"
        }`}
      >
        {label && (
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">{label}</span>
        )}
      </div>
    </div>
  );
}
