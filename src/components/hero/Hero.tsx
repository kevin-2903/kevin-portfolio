"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { profile } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/store";
import { scrollToTarget, useLenis } from "@/components/SmoothScroll";
import { useChat } from "@/components/chat/ChatProvider";
import { MAX_QUESTION } from "@/lib/chat";
import Mascot from "./Mascot";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * The name, intro and actions are there from the first paint. Around them an
 * "agent" replays how the page was built: a prompt is typed, the grid draws,
 * the title is measured, and a log reports each step. Any scroll, key or tap
 * fast-forwards it. Without JS or with reduced motion it is simply finished.
 */

const REQUEST = `Build a portfolio hero for ${profile.name}, ${profile.role} in ${profile.location.split(",")[0]}.`;
const LOG = [
  "read  lib/content/profile",
  "grid  12 columns · 8px baseline",
  `type  <h1> ${profile.name.toUpperCase()} · Archivo 900`,
  "copy  intro + 2 actions",
];
const COLS = 12;
const BUILD_DELAY = 0.15;

// Shortcuts under the question box. They go straight there, without asking the model.
const SHORTCUTS: { label: string; target?: string; say: string }[] = [
  { label: "work", target: "#work", say: "Rolling to the selected work" },
  { label: "experience", target: "#experience", say: "Heading to the darkroom (experience)" },
  { label: "résumé", say: "Downloading the résumé (PDF)" },
  { label: "contact", target: "#contact", say: "Taking you to the end credits (contact)" },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [reply, setReply] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [built, setBuilt] = useState(false);
  const [kitSay, setKitSay] = useState<{ id: number; text: string } | null>(null);
  const lenis = useLenis();
  const chat = useChat();

  useGSAP(
    () => {
      const el = root.current!;
      const $ = (s: string) => el.querySelector<HTMLElement>(s)!;

      // Gentle drift on scroll, in both modes.
      gsap.to("[data-drift]", {
        yPercent: -18,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });

      // A designer's dimension line under the title, kept after the build.
      const h1 = $("h1");
      const label = $("[data-measure-label]");
      const measure = () => (label.textContent = `${Math.round(h1.offsetWidth)} × ${Math.round(h1.offsetHeight)}`);
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(h1);

      if (prefersReducedMotion()) {
        setBuilt(true);
        return () => ro.disconnect();
      }

      const typed = $("[data-typed]");
      const t = { n: 0 };
      const tl = gsap.timeline({ delay: BUILD_DELAY, defaults: { ease: "power3.out" } });
      tlRef.current = tl;

      // 1. The prompt is typed while the layout grid draws and the title is selected.
      tl.set("[data-request]", { autoAlpha: 1 }, 0)
        .fromTo(
          t,
          { n: 0 },
          {
            n: REQUEST.length,
            duration: 0.7,
            ease: "none",
            onUpdate: () => {
              typed.textContent = REQUEST.slice(0, Math.round(t.n));
            },
          },
          0,
        )
        .fromTo(
          "[data-col]",
          { scaleY: 0, autoAlpha: 1 },
          { scaleY: 1, autoAlpha: 1, duration: 0.7, stagger: 0.03, ease: "expo.out" },
          0.1,
        )
        .fromTo("[data-sel='name']", { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.3 }, 0.3);

      // 2. The log ticks off each step.
      LOG.forEach((_, i) => {
        tl.fromTo(`[data-log="${i}"]`, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.25 }, 0.7 + i * 0.18);
      });

      // 3. Tidy up: guides fade, the title keeps its dimension line, the agent reports done.
      tl.to("[data-sel]", { autoAlpha: 0, duration: 0.3 }, 1.4)
        .fromTo("[data-measure]", { autoAlpha: 0, scaleX: 0 }, { autoAlpha: 1, scaleX: 1, duration: 0.5, ease: "expo.out" }, 1.4)
        .to("[data-col]", { autoAlpha: 0.45, duration: 0.5 }, 1.4)
        .fromTo("[data-done]", { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 1.5)
        .fromTo("[data-hint]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.5);

      $("[data-done-time]").textContent = `${tl.duration().toFixed(1)}s`;

      // Any intent to move on fast-forwards the build.
      const hurry = () => {
        if (tl.isActive()) tl.timeScale(6);
      };
      const evs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
      evs.forEach((e) => window.addEventListener(e, hurry, { passive: true }));
      tl.eventCallback("onComplete", () => {
        setBuilt(true);
        tl.timeScale(1);
        evs.forEach((e) => window.removeEventListener(e, hurry));
      });

      // Arriving mid-page (a #link): skip straight to the finished hero.
      if (window.scrollY > 10 || location.hash.length > 1) tl.progress(1);

      return () => {
        ro.disconnect();
        evs.forEach((e) => window.removeEventListener(e, hurry));
      };
    },
    { scope: root },
  );

  const replay = () => {
    setReply(null);
    setBuilt(false);
    tlRef.current?.timeScale(1).restart();
  };

  const go = ({ target, say }: (typeof SHORTCUTS)[number]) => {
    setReply(say);
    setKitSay((last) => ({ id: (last?.id ?? 0) + 1, text: `On it! ${say}…` }));
    if (target) {
      setTimeout(() => scrollToTarget(lenis, target), 350);
      return;
    }
    const a = document.createElement("a");
    a.href = profile.resume;
    a.download = "";
    a.click();
  };

  const mono = "font-mono text-[11px] uppercase tracking-[0.16em]";

  return (
    <section ref={root} id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-paper">
      {/* Layout grid the agent draws first. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 grid grid-cols-4 px-5 md:grid-cols-12 md:px-10">
        {Array.from({ length: COLS }).map((_, i) => (
          <span
            key={i}
            data-col
            data-b
            className={`origin-top border-l border-line opacity-45 ${i === COLS - 1 ? "border-r" : ""} ${
              i === 3 ? "max-md:border-r" : ""
            } ${i >= 4 ? "hidden md:block" : ""}`}
          />
        ))}
      </div>

      {/* The finished hero. */}
      <div data-drift className="hero-body relative z-10 flex flex-1 flex-col px-5 pb-8 pt-24 md:px-10 md:pb-10 md:pt-28">
        <p className={`${mono} text-accent`}>
          {profile.role} · {profile.location} · now at Boxes and Tales
        </p>

        <div className="relative mt-4 w-fit md:mt-6">
          <span data-sel="name" data-build-only aria-hidden className="sel-box">
            <span className="sel-tag hidden md:block">h1 · Archivo 900 · 125%</span>
            <i />
            <i />
            <i />
            <i />
          </span>
          <h1 className="hero-name relative font-display text-[min(16vw,36svh)] font-black uppercase leading-[0.82] tracking-[-0.02em] [font-stretch:125%]">
            {profile.name}
          </h1>
          <div data-measure data-b aria-hidden className="measure mt-4 hidden origin-left md:flex">
            <span className="measure-line" />
            <span data-measure-label className="px-3 font-mono text-[10px] tracking-[0.14em] text-mute" />
            <span className="measure-line" />
          </div>
        </div>

        <div className="mt-auto grid items-end gap-32 pt-8 md:grid-cols-[minmax(0,1fr)_minmax(0,400px)] md:gap-10">
          <div>
            <p className="max-w-[46ch] text-base leading-relaxed text-paper/80 md:text-lg">{profile.intro}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(lenis, "#work");
                }}
                className="btn btn-solid"
                data-cursor="Scroll"
              >
                See the work
              </a>
              <a href={profile.resume} download className="btn btn-ghost" data-cursor="PDF">
                Download résumé
              </a>
            </div>
          </div>

          {/* The agent panel: the build log, then a way to ask for a section. */}
          <div className="relative rounded-2xl border border-line bg-ink/80 p-4 backdrop-blur-sm md:p-5">
            <Mascot ready={built} say={kitSay} />
            <div className={`${mono} flex items-center justify-between text-mute`}>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" /> agent · session 2903
              </span>
              <button type="button" onClick={replay} className="nav-link" data-cursor="Replay">
                Replay ↺
              </button>
            </div>
            <p data-request data-b className="mt-3 hidden truncate font-mono text-xs text-paper/70 md:block">
              <span className="text-accent">›</span> <span data-typed>{REQUEST}</span>
            </p>
            <ul className="hero-log mt-2 hidden space-y-1 font-mono text-xs text-paper/60 md:block">
              {LOG.map((l, i) => (
                <li key={i} data-log={i} data-b className="whitespace-pre">
                  <span className="text-accent">✓</span> {l}
                </li>
              ))}
            </ul>
            <p data-done data-b className="mt-2 font-mono text-xs text-paper">
              <span className="text-accent">●</span> Hero built in <span data-done-time>2.0s</span>
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                chat.show();
                if (!q.trim() || chat.busy) return;
                chat.ask(q);
                setQ("");
              }}
              className="overflow-hidden"
            >
              <div className="mt-4 border-t border-line pt-4" />
              <label htmlFor="agent-ask" className={`${mono} text-mute`}>
                Ask Kit about Kevin
              </label>
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-line px-3 focus-within:border-accent">
                <span className="font-mono text-sm text-accent">›</span>
                <input
                  id="agent-ask"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="What has Kevin built?"
                  maxLength={MAX_QUESTION}
                  name="question"
                  autoComplete="off"
                  className="min-w-0 flex-1 bg-transparent py-2 font-mono text-sm text-paper outline-none placeholder:text-mute"
                />
                <button type="submit" className={`${mono} -mr-2 p-2 text-mute hover:text-paper`} aria-label="Ask">
                  ↵
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SHORTCUTS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => go(c)}
                    className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-paper/70 transition-colors hover:border-accent hover:text-paper"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <p aria-live="polite" className="mt-2 min-h-[1.25rem] font-mono text-xs text-paper/70">
                {reply && (
                  <>
                    <span className="text-accent">→</span> {reply}
                  </>
                )}
              </p>
            </form>
          </div>
        </div>
      </div>

      <span
        data-hint
        data-b
        aria-hidden
        className={`${mono} absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 text-mute md:block`}
      >
        Scroll ↓
      </span>
    </section>
  );
}
