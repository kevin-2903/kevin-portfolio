"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { experience } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// p = 0: film negative; p = 1: developed positive.
const developFilter = (p: number) => {
  const q = 1 - p;
  return `invert(${q}) hue-rotate(${180 * q}deg) sepia(${0.35 * q}) contrast(${1 - 0.15 * q}) brightness(${1 - 0.1 * q}) blur(${1.5 * q}px)`;
};

/**
 * Experience as a strip of film in a darkroom. The strip runs sideways as
 * you scroll, and each frame develops from negative to positive as it
 * reaches the centre of the safelight.
 */
export default function Experience() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const frames = gsap.utils.toArray<HTMLElement>("[data-frame-dev]", el);
        const lineSets = frames.map((f) => Array.from(f.querySelectorAll<HTMLElement>("[data-dev-line]")));
        const ease = gsap.parseEase("power3.out");

        // Develop each frame from its live position: negative at the right
        // edge, fully positive once its centre passes the middle of the screen.
        const develop = () => {
          const vw = window.innerWidth;
          frames.forEach((f, i) => {
            const r = f.getBoundingClientRect();
            const from = vw * 0.95;
            const to = vw * 0.52 - r.width / 2;
            const p = gsap.utils.clamp(0, 1, (from - r.left) / (from - to));
            f.style.filter = developFilter(p);
            lineSets[i].forEach((line, k) => {
              const lp = gsap.utils.clamp(0, 1, (p - 0.35 - k * 0.07) / 0.45);
              line.style.transform = `translateY(${(1 - ease(lp)) * 105}%)`;
            });
          });
        };

        const distance = () => el.scrollWidth - window.innerWidth;
        gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          onUpdate: develop,
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance() + window.innerHeight * 0.5}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onRefresh: develop,
          },
        });
        develop();

        return () => {
          frames.forEach((f, i) => {
            f.style.filter = "";
            lineSets[i].forEach((l) => (l.style.transform = ""));
          });
        };
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // The safelight breathes with progress.
        gsap.fromTo(
          "[data-safelight]",
          { opacity: 0.35 },
          { opacity: 0.9, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top top", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="experience" className="darkroom relative overflow-hidden text-paper">
      <div
        data-safelight
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(60% 55% at 50% 45%, rgba(255,60,20,.22), transparent 70%)" }}
      />

      <div className="relative flex min-h-[100svh] flex-col justify-center py-20">
        <div className="mb-8 flex items-end justify-between px-5 md:mb-10 md:px-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#ff7a52]/80">Darkroom · developing</p>
            <h2 className="mt-3 font-display text-[clamp(2.8rem,7vw,6.5rem)] font-extralight uppercase leading-[0.85] [font-stretch:62.5%]">
              Experience
            </h2>
          </div>
          <p className="hidden max-w-[30ch] pb-2 text-right text-sm text-paper/55 md:block">
            Every role, developed frame by frame. Newest first.
          </p>
        </div>

        <div className="film-strip">
          <div ref={track} className="film-track">
            <span className="film-leader" aria-hidden>
              KB 2026 ▸ START
            </span>
            {experience.map((e, i) => (
              <article key={e.company} className="film-cell">
                <span className="film-edge" aria-hidden>
                  KB 5219 · {String(i + 1).padStart(2, "0")}A ▸
                </span>
                <div data-frame-dev className="film-frame">
                  <span aria-hidden className="film-year">
                    {e.period.match(/\d{4}/)?.[0]}
                  </span>
                  <div className="relative flex h-full flex-col justify-between p-6 md:p-8">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60">{e.period}</p>
                    <div>
                      <div className="overflow-hidden">
                        <h3
                          data-dev-line
                          className="font-display text-[clamp(1.9rem,3.4vw,3.4rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.01em] text-ink [font-stretch:75%]"
                        >
                          {e.role}
                        </h3>
                      </div>
                      <div className="mt-2 overflow-hidden">
                        <p data-dev-line className="text-lg font-medium text-accent-ink">
                          {e.link ? (
                            <a href={e.link} target="_blank" rel="noreferrer" className="link-underline" data-cursor="Visit">
                              {e.company} ↗
                            </a>
                          ) : (
                            e.company
                          )}
                        </p>
                      </div>
                      <div className="mt-3 overflow-hidden">
                        <p data-dev-line className="max-w-[44ch] text-[15px] leading-relaxed text-ink/75">
                          {e.note}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
            <span className="film-leader" aria-hidden>
              END OF ROLL ▸ 2021
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
