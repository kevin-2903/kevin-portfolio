"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { profile } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const notes = [
  ["Now", "AI Engineer at Boxes and Tales"],
  ["Focus", "Generative AI, agents, full-stack products"],
  ["Location", profile.location],
  ["Training", "B.E. Computer Science, 2025"],
];

const scene = {
  heading: "Int. A small studio in Chennai — night",
  action:
    "Two monitors glow. A render bar crawls. KEVIN, an AI engineer, watches a model turn a single dish photo into a finished ad, then opens the code that will let anyone on the team do the same.",
};

/**
 * The director's statement, written as a page of screenplay. The paper
 * opens out of the dark, then the page types itself as you read.
 */
export default function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Mask reveal: the page opens out of the dark.
        gsap.fromTo(
          "[data-panel]",
          { clipPath: "inset(16% 12% 16% 12% round 6px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 10%", scrub: true },
          },
        );

        // Typewriter: characters strike on in reading order, with a caret.
        const split = SplitText.create("[data-type]", { type: "words, chars", aria: "none" });
        const caret = root.current!.querySelector<HTMLElement>("[data-caret]")!;
        gsap.set(split.chars, { opacity: 0 });
        ScrollTrigger.create({
          trigger: "[data-script]",
          start: "top 70%",
          end: "bottom 55%",
          scrub: true,
          onUpdate: (self) => {
            const n = Math.round(self.progress * split.chars.length);
            split.chars.forEach((c, i) => ((c as HTMLElement).style.opacity = i < n ? "1" : "0"));
            const last = split.chars[Math.max(0, n - 1)] as HTMLElement | undefined;
            if (last) {
              const r = last.getBoundingClientRect();
              const p = caret.offsetParent!.getBoundingClientRect();
              caret.style.transform = `translate(${r.right - p.left}px, ${r.top - p.top}px)`;
              caret.style.height = `${r.height}px`;
            }
            caret.style.opacity = n > 0 && n < split.chars.length ? "1" : "0";
          },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" className="relative bg-ink">
      <div data-panel className="bg-paper px-5 py-24 text-ink md:px-10 md:py-36">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-ink/70">
            <span>Director&apos;s statement</span>
            <span>Page 1.</span>
          </div>

          {/* Read aloud as plain text; the typed version below is split into letters. */}
          <div className="sr-only">
            <p>{scene.heading}</p>
            <p>{scene.action}</p>
            <p>Kevin, to camera: {profile.manifesto}</p>
          </div>

          <div aria-hidden data-script className="screenplay relative mt-14 font-mono text-[15px] leading-[1.75] md:mt-20 md:text-lg">
            <span data-caret aria-hidden className="screenplay-caret" />
            <p data-type className="font-semibold uppercase">
              {scene.heading}
            </p>
            <p data-type className="mt-6 max-w-[60ch]">
              {scene.action}
            </p>
            <p data-type className="mx-auto mt-10 w-fit uppercase">
              Kevin
            </p>
            <p data-type className="mx-auto w-fit text-ink/70">
              (to camera)
            </p>
            <p data-type className="mx-auto mt-1 max-w-[38ch]">
              {profile.manifesto}
            </p>
            <p data-type className="mt-10 text-right uppercase">
              Cut to:
            </p>
          </div>

          <dl className="mt-20 grid gap-px overflow-hidden border border-ink/15 bg-ink/15 sm:grid-cols-2 md:mt-28 lg:grid-cols-4">
            {notes.map(([k, v]) => (
              <div key={k} className="bg-paper p-5 md:p-6">
                <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/70">{k}</dt>
                <dd className="mt-2 text-base font-medium md:text-lg">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
