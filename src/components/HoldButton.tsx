"use client";

import { useRef, useState } from "react";
import gsap from "gsap";

type Props = { label: string; doneLabel: string; onComplete: () => void; duration?: number };

/**
 * Press-and-hold button. A ring fills while held; letting go early rewinds it.
 * Works with mouse, touch and keyboard (hold Space or Enter). It is a flourish:
 * the same action is always available as a plain link next to it.
 */
export default function HoldButton({ label, doneLabel, onComplete, duration = 1.1 }: Props) {
  const ring = useRef<SVGCircleElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const [done, setDone] = useState(false);
  const [holding, setHolding] = useState(false);
  const C = 2 * Math.PI * 46;

  const start = () => {
    if (done) return;
    setHolding(true);
    tween.current?.kill();
    tween.current = gsap.to(ring.current, {
      strokeDashoffset: 0,
      duration,
      ease: "power1.in",
      onComplete: () => {
        setDone(true);
        setHolding(false);
        onComplete();
        gsap.delayedCall(2.4, () => {
          setDone(false);
          gsap.set(ring.current, { strokeDashoffset: C });
        });
      },
    });
  };
  const cancel = () => {
    if (done) return;
    setHolding(false);
    tween.current?.kill();
    tween.current = gsap.to(ring.current, { strokeDashoffset: C, duration: 0.4, ease: "power2.out" });
  };

  return (
    <button
      type="button"
      data-cursor="Hold"
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => (e.key === " " || e.key === "Enter") && cancel()}
      onContextMenu={(e) => e.preventDefault()}
      className={`group relative grid h-32 w-32 shrink-0 select-none place-items-center rounded-full bg-accent text-ink transition-transform duration-300 md:h-40 md:w-40 ${
        holding ? "scale-95" : "hover:scale-105"
      }`}
      style={{ touchAction: "none" }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(11,11,10,.18)" strokeWidth="3" />
        <circle
          ref={ring}
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="#0b0b0a"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C}
        />
      </svg>
      <span className="relative max-w-[8ch] text-center font-mono text-xs font-semibold uppercase leading-tight tracking-[0.14em]">
        {done ? doneLabel : label}
      </span>
      <span className="sr-only" aria-live="polite">
        {done ? doneLabel : ""}
      </span>
    </button>
  );
}
