"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "@/lib/store";

/*
 * Kit: the little agent that "built" the hero. It pops up over the agent
 * panel once the build is done, follows the cursor with its eyes, blinks,
 * waves, and tells visitors what to do next. Click it for another tip.
 */

const TIPS = [
  "Hi, I'm Kit! I just built this page for Kevin.",
  "Scroll down to roll the reel. Six projects, one scene each. ↓",
  "Got a question about Kevin? Ask me below: I know the projects, the skills and the résumé.",
  "Hiring for AI? The end credits have Kevin's email. ✉",
];

type Props = { ready: boolean; say?: { id: number; text: string } | null };

export default function Mascot({ ready, say }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const setText = (t: string) => {
    if (textRef.current) textRef.current.textContent = t;
  };
  const [tip, setTip] = useState(0);
  const timers = useRef<number[]>([]);
  const typing = useRef<gsap.core.Tween | null>(null);

  const clearTimers = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  };

  // Type a line into the bubble.
  const speak = (line: string) => {
    typing.current?.kill();
    if (prefersReducedMotion()) {
      setText(line);
      return;
    }
    const o = { n: 0 };
    typing.current = gsap.to(o, {
      n: line.length,
      duration: Math.min(1.6, line.length * 0.022),
      ease: "none",
      onUpdate: () => setText(line.slice(0, Math.round(o.n))),
    });
    wave();
  };

  const wave = () => {
    const arm = root.current?.querySelector("[data-arm]");
    if (!arm || prefersReducedMotion()) return;
    gsap.fromTo(
      arm,
      { rotate: 0 },
      { rotate: -28, duration: 0.18, yoyo: true, repeat: 5, ease: "sine.inOut", transformOrigin: "6px 50%" },
    );
  };

  // Appear (or hide on replay), then run through the first tips.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    clearTimers();
    const body = el.querySelector("[data-kit]");
    const bubble = el.querySelector("[data-bubble]");
    if (!ready) {
      gsap.set([body, bubble], { autoAlpha: 0 });
      setText("");
      return;
    }
    if (prefersReducedMotion()) {
      gsap.set([body, bubble], { autoAlpha: 1, yPercent: 0 });
      setText(`${TIPS[0]} ${TIPS[1]}`);
      return;
    }
    gsap.fromTo(body, { autoAlpha: 1, yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: "back.out(1.6)", delay: 0.15 });
    gsap.fromTo(bubble, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2)", delay: 0.7 });
    timers.current.push(window.setTimeout(() => speak(TIPS[0]), 750));
    timers.current.push(window.setTimeout(() => (setTip(1), speak(TIPS[1])), 3600));
    // Still here and not scrolling? Offer the shortcut.
    timers.current.push(
      window.setTimeout(() => {
        if (window.scrollY < 40) {
          setTip(2);
          speak(TIPS[2]);
        }
      }, 10000),
    );
    return clearTimers;
    // speak/wave are stable enough for this effect; re-run only on ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Lines from the hero (answers to "ask the agent").
  useEffect(() => {
    if (say && ready) {
      clearTimers();
      speak(say.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [say]);

  // Eyes follow the cursor; random blinks.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = root.current!;
    const pupils = el.querySelector("[data-pupils]");
    const lids = el.querySelectorAll("[data-eye]");
    const toX = gsap.quickTo(pupils, "x", { duration: 0.35, ease: "power3.out" });
    const toY = gsap.quickTo(pupils, "y", { duration: 0.35, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      const r = el.querySelector("[data-kit]")!.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 3);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 300);
      toX((dx / d) * 4.5 * k);
      toY((dy / d) * 3.5 * k);
    };
    window.addEventListener("pointermove", onMove);
    let blinkTimer = 0;
    const blink = () => {
      gsap.fromTo(lids, { scaleY: 1 }, { scaleY: 0.1, duration: 0.07, yoyo: true, repeat: 1, transformOrigin: "50% 50%" });
      blinkTimer = window.setTimeout(blink, 2200 + Math.random() * 3200);
    };
    blinkTimer = window.setTimeout(blink, 1800);
    return () => {
      window.removeEventListener("pointermove", onMove);
      clearTimeout(blinkTimer);
    };
  }, []);

  const nextTip = () => {
    if (!ready) return;
    clearTimers();
    const n = (tip + 1) % TIPS.length;
    setTip(n);
    speak(TIPS[n]);
  };

  return (
    <div ref={root} className="pointer-events-none absolute bottom-full right-4 z-10 flex items-end md:right-6">
      {/* Speech bubble */}
      <div
        data-bubble
        className="kit-bubble invisible mb-[24px] mr-1 w-[min(52vw,210px)] origin-bottom-right md:mb-[28px] md:w-[260px]"
      >
        <p ref={textRef} aria-live="polite" className="min-h-[2.6em] text-[13px] leading-snug md:text-sm" />
      </div>

      {/* Kit stands on the panel's top edge and rises from behind it. */}
      <div className="overflow-hidden pt-3">
        <button
          type="button"
          data-kit
          onClick={nextTip}
          aria-label="Kit, the site guide. Show another tip"
          data-cursor="Tip"
          className="pointer-events-auto invisible block w-[86px] md:w-[108px]"
        >
          <svg viewBox="0 0 120 124" className="block w-full overflow-visible" aria-hidden>
            <g className="kit-antenna">
              <line x1="60" y1="30" x2="60" y2="13" stroke="#0b0b0a" strokeWidth="3" strokeLinecap="round" />
              <circle cx="60" cy="10" r="6" fill="var(--color-accent)" stroke="#0b0b0a" strokeWidth="2.5" />
            </g>
            {/* ears */}
            <rect x="13" y="47" width="11" height="20" rx="5" fill="#efeee9" stroke="#0b0b0a" strokeWidth="2.5" />
            <rect x="96" y="47" width="11" height="20" rx="5" fill="#efeee9" stroke="#0b0b0a" strokeWidth="2.5" />
            {/* head */}
            <rect x="21" y="28" width="78" height="58" rx="19" fill="#efeee9" stroke="#0b0b0a" strokeWidth="2.5" />
            <rect x="30" y="37" width="60" height="40" rx="13" fill="#0b0b0a" />
            {/* eyes */}
            <g data-pupils>
              <rect data-eye x="43" y="48" width="10" height="15" rx="5" fill="var(--color-accent)" />
              <rect data-eye x="67" y="48" width="10" height="15" rx="5" fill="var(--color-accent)" />
            </g>
            <path d="M53 69 q7 5 14 0" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" />
            {/* body */}
            <rect x="36" y="88" width="48" height="36" rx="13" fill="#efeee9" stroke="#0b0b0a" strokeWidth="2.5" />
            <circle className="kit-chest" cx="60" cy="104" r="5" fill="var(--color-accent)" />
            {/* left arm, resting */}
            <rect x="22" y="93" width="16" height="9" rx="4.5" fill="#efeee9" stroke="#0b0b0a" strokeWidth="2.5" transform="rotate(35 36 97)" />
            {/* right arm, waving */}
            <g data-arm transform="translate(82 93)">
              <g transform="rotate(-50)">
                <rect x="0" y="-4.5" width="22" height="9" rx="4.5" fill="#efeee9" stroke="#0b0b0a" strokeWidth="2.5" />
                <circle cx="24" cy="0" r="6" fill="#efeee9" stroke="#0b0b0a" strokeWidth="2.5" />
              </g>
            </g>
          </svg>
        </button>
      </div>
    </div>
  );
}
