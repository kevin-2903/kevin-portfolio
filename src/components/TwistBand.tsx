"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { twistWords } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const COLS = twistWords[0].length;
const FACES = twistWords.length; // 4 faces = a square prism per letter
const LAG = 0.09; // how far each column trails the previous one

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export default function TwistBand() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const prisms = gsap.utils.toArray<HTMLElement>("[data-prism]", root.current);
        const span = FACES - 1 + (COLS - 1) * LAG;
        const render = (p: number) => {
          const t = p * span;
          prisms.forEach((el, i) => {
            const x = Math.min(FACES - 1, Math.max(0, t - i * LAG));
            const whole = Math.floor(x);
            const f = smooth(0.12, 0.88, x - whole);
            const angle = (whole + f) * 90;
            // A little squash mid-turn sells the twist.
            const squash = 1 - Math.sin(f * Math.PI) * 0.18;
            el.style.transform = `rotateX(${-angle}deg) scaleY(${squash})`;
          });
        };
        render(0);
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 2.4}`,
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => render(self.progress),
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-label={`I build ${twistWords.map((w) => w.trim().toLowerCase()).join(", ")}`}
      className="relative flex h-[100svh] flex-col items-center justify-center overflow-hidden bg-ink text-paper"
    >
      {/* Silent-film intertitle card */}
      <div aria-hidden className="intertitle-frame">
        <span className="intertitle-tag">Intertitle</span>
      </div>
      <p className="mb-6 font-display text-xl font-extralight uppercase tracking-[0.25em] text-paper/70 [font-stretch:62.5%] md:mb-10 md:text-4xl md:tracking-[0.35em]">
        In which Kevin builds
      </p>

      {/* Animated band (decorative; the section label carries the words). */}
      <div
        aria-hidden
        className="twist-band flex font-display font-black uppercase leading-none text-paper motion-reduce:hidden"
      >
        {Array.from({ length: COLS }).map((_, i) => (
          <span key={i} className="twist-cell">
            <span data-prism className="twist-prism">
              {twistWords.map((w, k) => (
                <span
                  key={k}
                  className={`twist-face ${k % 2 ? "text-accent" : ""}`}
                  style={{ transform: `rotateX(${k * 90}deg) translateZ(0.5em)` }}
                >
                  {w[i] === " " ? " " : w[i]}
                </span>
              ))}
            </span>
          </span>
        ))}
      </div>

      {/* Reduced motion: a plain stacked list. */}
      <ul className="hidden text-center font-display text-5xl font-black uppercase leading-[0.95] [font-stretch:75%] motion-reduce:block">
        {twistWords.map((w) => (
          <li key={w}>{w.trim()}</li>
        ))}
      </ul>

      <p className="mt-8 max-w-[38ch] px-6 text-center text-sm text-paper/60 md:mt-12 md:text-base">
        Generative-AI systems that do real work, and the software people use to drive them.
        <span className="mt-3 block font-mono text-[11px] uppercase tracking-[0.24em] text-mute">
          Keep scrolling · the reel continues
        </span>
      </p>
    </section>
  );
}
