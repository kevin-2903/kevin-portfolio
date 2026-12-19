"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { profile } from "@/lib/content";
import { scrollToTarget, useLenis } from "@/components/SmoothScroll";
import HoldButton from "./HoldButton";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const credits: [string, string][] = [
  ["Directed by", "Kevin B"],
  ["Written & engineered by", "Kevin B"],
  ["Generative pipelines", "Higgsfield · Claude Code · MCP"],
  ["Edit & automation", "DaVinci Resolve · Python · Remotion"],
  ["Products", "Next.js · TypeScript · Supabase"],
  ["Motion", "GSAP · Lenis · Three.js"],
  ["Shot on location", profile.location],
  ["Special thanks", "You, for watching"],
];

const links = [
  { label: "Email", href: `mailto:${profile.email}` },
  { label: "LinkedIn", href: profile.linkedin, external: true },
  { label: "GitHub", href: profile.github, external: true },
  { label: "Résumé (PDF)", href: profile.resume, download: true },
];

/**
 * End credits. The screen goes to black, the credits roll, a seam of light
 * cuts across the frame, and the frame splits open on the final card.
 */
export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const stage = root.current!.querySelector<HTMLElement>("[data-stage]")!;
        stage.dataset.credits = "on";
        const roll = stage.querySelector<HTMLElement>("[data-roll]")!;
        const title = SplitText.create("[data-final-title]", { type: "chars, words", aria: "auto" });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * 3.2}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.fromTo("[data-fin-in]", { autoAlpha: 0, letterSpacing: "1.2em" }, { autoAlpha: 1, letterSpacing: "0.5em", duration: 0.5 })
          .to("[data-fin-in]", { autoAlpha: 0, duration: 0.3 }, "+=0.2")
          // Credits roll from below the frame to above it.
          .fromTo(
            roll,
            { y: () => window.innerHeight },
            { y: () => -roll.offsetHeight, duration: 3, ease: "none" },
            "<",
          )
          // A seam of light cuts across, then the frame splits open.
          .fromTo("[data-seam]", { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.5, ease: "power3.inOut" })
          .addLabel("split")
          .to("[data-curtain-top]", { yPercent: -100, duration: 1, ease: "power4.inOut" }, "split")
          .to("[data-curtain-bottom]", { yPercent: 100, duration: 1, ease: "power4.inOut" }, "split")
          .to("[data-seam]", { opacity: 0, duration: 0.4 }, "split+=0.3")
          .fromTo("[data-glow]", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" }, "split")
          .fromTo(
            title.chars,
            { yPercent: 120, rotateX: -80, opacity: 0 },
            { yPercent: 0, rotateX: 0, opacity: 1, stagger: 0.02, duration: 0.6, ease: "power4.out" },
            "split+=0.35",
          )
          // Dolly zoom: the name fades in as the camera pushes toward it while
          // its tracking pulls in, so it grows yet holds its width, and the
          // glow behind falls away the other way.
          .fromTo(
            "[data-final-name]",
            { autoAlpha: 0, scale: 0.42, letterSpacing: "0.55em", filter: "blur(14px)" },
            { autoAlpha: 1, scale: 1, letterSpacing: "-0.01em", filter: "blur(0px)", duration: 1.6, ease: "power2.out" },
            "split+=0.45",
          )
          .fromTo("[data-glow]", { scale: 1 }, { scale: 1.7, opacity: 0.55, duration: 1.6, ease: "power2.out" }, "split+=0.45")
          .fromTo("[data-sweep]", { x: 0, xPercent: -120 }, { x: 0, xPercent: 120, duration: 1.2, ease: "power2.inOut" }, "split+=1.5")
          .fromTo("[data-final-in]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.5 }, "split+=0.8")
          .to({}, { duration: 0.4 });

        return () => {
          title.revert();
          delete stage.dataset.credits;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} id="contact" className="relative bg-[#050505] text-paper">
      <div data-stage className="credits-stage relative">
        {/* Rolling credits */}
        <div className="credits-roll-wrap">
          <p data-fin-in className="credits-fin font-mono text-xs uppercase text-paper/70">
            The end?
          </p>
          <div data-roll className="credits-roll mx-auto max-w-3xl px-6">
            <p className="mb-14 text-center font-mono text-[11px] uppercase tracking-[0.4em] text-mute">Credits</p>
            <dl className="space-y-9">
              {credits.map(([k, v]) => (
                <div key={k} className="grid grid-cols-2 gap-6 md:gap-10">
                  <dt className="text-right font-mono text-[11px] uppercase leading-7 tracking-[0.22em] text-paper/45">{k}</dt>
                  <dd className="font-display text-xl font-light uppercase tracking-[0.06em] [font-stretch:75%] md:text-3xl">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Final card */}
        <div className="credits-final">
          <div
            data-glow
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(255,79,31,.32), rgba(255,79,31,0) 65%)" }}
          />
          <div className="relative mx-auto flex w-full max-w-[1400px] flex-col px-5 md:px-10">
            <p data-final-in className="font-mono text-xs uppercase tracking-[0.24em] text-mute">
              Now casting · {profile.role}
            </p>
            <div className="mt-4 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <h2
                data-final-title
                className="max-w-[14ch] font-display text-[clamp(2.4rem,min(6.4vw,11svh),6.8rem)] font-black uppercase leading-[0.86] tracking-[-0.03em] [font-stretch:75%] [perspective:900px]"
              >
                Hiring for AI? Let&apos;s talk.
              </h2>
              <div data-final-in>
                <HoldButton
                  label="Hold to say hello"
                  doneLabel="Opening mail…"
                  onComplete={() => (window.location.href = `mailto:${profile.email}?subject=Hello%20Kevin`)}
                />
              </div>
            </div>

            <a
              data-final-in
              href={`mailto:${profile.email}`}
              className="link-underline mt-6 self-start break-all font-display text-[clamp(1.3rem,3.2vw,2.6rem)] font-bold [font-stretch:87.5%]"
              data-cursor="Mail"
            >
              {profile.email}
            </a>

            <div data-final-in className="mt-6 grid gap-4 border-t border-line pt-5 md:grid-cols-[1fr_1fr_auto]">
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
                      {...(l.download ? { download: "" } : {})}
                      className="link-underline"
                      data-cursor={l.external ? "Visit" : undefined}
                    >
                      {l.label}
                      {l.external && <span aria-hidden> ↗</span>}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="text-paper/55">Open to conversations with teams building AI products.</p>
              <button
                type="button"
                onClick={() => scrollToTarget(lenis, 0)}
                className="link-underline justify-self-start font-mono text-xs uppercase tracking-[0.16em] md:justify-self-end"
                data-cursor="Top"
              >
                Replay from the top ↑
              </button>
            </div>
          </div>

          <div className="relative mt-auto overflow-hidden">
            <div data-final-name aria-hidden className="credits-name">
              {profile.name}
              <span data-sweep className="credits-sweep" />
            </div>
            <div className="flex justify-between px-5 pb-5 font-mono text-[10px] uppercase tracking-[0.16em] text-mute md:px-10">
              <span>© 2026 Kevin B</span>
              <span>Fin.</span>
            </div>
          </div>
        </div>

        {/* The frame that splits open */}
        <div data-curtain-top aria-hidden className="credits-curtain top-0" />
        <div data-curtain-bottom aria-hidden className="credits-curtain bottom-0" />
        <div data-seam aria-hidden className="credits-seam" />
      </div>
    </footer>
  );
}
