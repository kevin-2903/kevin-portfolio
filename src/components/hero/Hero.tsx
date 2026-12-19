"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { profile } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/store";
import { scrollToTarget, useLenis } from "@/components/SmoothScroll";
import Mascot from "./Mascot";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * The hero is built live by an "agent": a prompt is typed, then the page
 * assembles itself (grid, title, copy, actions) while a log reports each
 * step. Any scroll, key or tap fast-forwards it. Without JS or with reduced
 * motion the finished hero is simply there.
 */

const REQUEST = `Build a portfolio hero for ${profile.name}, ${profile.role} in ${profile.location.split(",")[0]}.`;
const LOG = [
  "read  lib/content/profile",
  "grid  12 columns · 8px baseline",
  `type  <h1> ${profile.name.toUpperCase()} · Archivo 900`,
  "copy  intro + 2 actions",
];
const COLS = 12;

type Reply = { q: string; a: string };
const ROUTES: { test: RegExp; target: string; label: string }[] = [
  { test: /work|project|case|portfolio|reel/i, target: "#work", label: "Rolling to the selected work" },
  { test: /about|who|story|bio/i, target: "#about", label: "Opening the director's statement" },
  { test: /exp|job|career|role|history/i, target: "#experience", label: "Heading to the darkroom (experience)" },
  { test: /contact|hire|email|mail|talk|reach/i, target: "#contact", label: "Taking you to the end credits (contact)" },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [reply, setReply] = useState<Reply | null>(null);
  const [q, setQ] = useState("");
  const [built, setBuilt] = useState(false);
  const [kitSay, setKitSay] = useState<{ id: number; text: string } | null>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const el = root.current!;
      const $ = (s: string) => el.querySelector<HTMLElement>(s)!;
      const $$ = (s: string) => gsap.utils.toArray<HTMLElement>(s, el);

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
      const caret = $("[data-name-caret]");
      const chars = $$("[data-char]");
      const moveCaret = (i: number) => {
        const c = chars[Math.max(0, Math.min(i, chars.length - 1))];
        gsap.set(caret, { x: c.offsetLeft + (i >= 0 ? c.offsetWidth : 0), autoAlpha: 1 });
      };

      const t = { n: 0 };
      const tl = gsap.timeline({ delay: 0.35, defaults: { ease: "power3.out" } });
      tlRef.current = tl;

      // 1. The prompt.
      tl.fromTo("[data-prompt]", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5 })
        .fromTo(
          t,
          { n: 0 },
          {
            n: REQUEST.length,
            duration: REQUEST.length * 0.017,
            ease: "none",
            onUpdate: () => {
              typed.textContent = REQUEST.slice(0, Math.round(t.n));
            },
          },
          "+=0.1",
        )
        .to("[data-prompt-enter]", { scale: 0.86, duration: 0.08, yoyo: true, repeat: 1, ease: "power1.inOut" }, "+=0.1")
        // 2. The prompt docks into the agent panel.
        .to("[data-prompt]", { autoAlpha: 0, y: 40, scale: 0.92, duration: 0.45, ease: "power2.in" }, "+=0.05")
        .fromTo("[data-dock]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5 }, "-=0.15")
        .addLabel("build");

      const log = (i: number, at: string) =>
        tl.fromTo(`[data-log="${i}"]`, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.25 }, at);

      // 3. Grid.
      log(0, "build");
      tl.fromTo(
        "[data-col]",
        { scaleY: 0, autoAlpha: 1 },
        { scaleY: 1, autoAlpha: 1, duration: 0.7, stagger: 0.03, ease: "expo.out" },
        "build+=0.2",
      );
      log(1, "build+=0.25");

      // 4. The title, typed letter by letter inside a selection box.
      tl.fromTo("[data-sel='name']", { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.3 }, "build+=0.45");
      log(2, "build+=0.45");
      tl.call(() => moveCaret(-1), undefined, "build+=0.55");
      chars.forEach((c, i) => {
        const at = `build+=${0.6 + i * 0.05}`;
        tl.fromTo(c, { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 1, yPercent: 0, duration: 0.35, ease: "expo.out" }, at);
        tl.call(() => moveCaret(i), undefined, at);
      });
      const nameDone = 0.6 + chars.length * 0.05;
      tl.to(caret, { autoAlpha: 0, duration: 0.2 }, `build+=${nameDone + 0.25}`);

      // 5. Copy: skeleton bars resolve into text, then the actions pop in.
      const copyAt = nameDone + 0.1;
      log(3, `build+=${copyAt}`);
      tl.fromTo("[data-role]", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4 }, `build+=${copyAt}`)
        .fromTo(
          "[data-skel]",
          { autoAlpha: 1, scaleX: 0 },
          { autoAlpha: 1, scaleX: 1, duration: 0.4, stagger: 0.06, ease: "expo.out" },
          `build+=${copyAt}`,
        )
        .to("[data-skel]", { autoAlpha: 0, duration: 0.25, stagger: 0.05 }, `build+=${copyAt + 0.55}`)
        .fromTo("[data-intro]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, `build+=${copyAt + 0.6}`)
        .fromTo(
          "[data-cta]",
          { autoAlpha: 0, scale: 0.7 },
          { autoAlpha: 1, scale: 1, duration: 0.6, stagger: 0.08, ease: "back.out(2)" },
          `build+=${copyAt + 0.75}`,
        )
        // 6. Tidy up: guides fade, the agent reports done.
        .to("[data-sel]", { autoAlpha: 0, duration: 0.4 }, "+=0.1")
        .fromTo("[data-measure]", { autoAlpha: 0, scaleX: 0 }, { autoAlpha: 1, scaleX: 1, duration: 0.6, ease: "expo.out" }, "<")
        .to("[data-col]", { autoAlpha: 0.45, duration: 0.6 }, "<")
        .fromTo("[data-done]", { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3 }, "<")
        .fromTo("[data-ask]", { autoAlpha: 0, height: 0 }, { autoAlpha: 1, height: "auto", duration: 0.5, ease: "power2.inOut" }, "<0.1")
        .fromTo("[data-hint]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, "<");

      $("[data-done-time]").textContent = `${(tl.duration() - 0.35).toFixed(1)}s`;

      // Arriving mid-page (a #link): skip straight to the finished hero.
      if (window.scrollY > 10) tl.progress(1);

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

  const ask = (text: string) => {
    const query = text.trim();
    if (!query) return;
    const kit = (t: string) => setKitSay({ id: Date.now(), text: t });
    if (/cv|resume|résumé/i.test(query)) {
      setReply({ q: query, a: "Downloading the résumé (PDF)" });
      kit("Here's the résumé. It's one page, I promise.");
      const a = document.createElement("a");
      a.href = profile.resume;
      a.download = "";
      a.click();
    } else {
      const r = ROUTES.find((x) => x.test.test(query));
      if (r) {
        setReply({ q: query, a: r.label });
        kit(`On it! ${r.label}…`);
        setTimeout(() => scrollToTarget(lenis, r.target), 350);
      } else {
        setReply({ q: query, a: "I can show you: work, about, experience, résumé or contact." });
        kit("Hmm, I only know the way to: work, about, experience, résumé and contact.");
      }
    }
    setQ("");
  };

  const mono = "font-mono text-[11px] uppercase tracking-[0.16em]";

  return (
    <section ref={root} id="top" className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink text-paper">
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

      {/* The prompt (build only). */}
      <div
        data-prompt
        data-build-only
        aria-hidden
        className="absolute inset-x-5 top-1/2 z-20 mx-auto max-w-2xl -translate-y-1/2 rounded-2xl border border-line bg-ink p-5 shadow-[0_30px_80px_rgba(0,0,0,.35)] md:p-6"
      >
        <div className={`${mono} mb-4 flex items-center gap-2 text-mute`}>
          <span className="h-1.5 w-1.5 rounded-full bg-accent" /> agent · new session
        </div>
        <p className="min-h-[3.4em] font-mono text-base leading-relaxed md:text-lg">
          <span className="text-accent">›</span> <span data-typed />
          <span className="type-caret" />
        </p>
        <div className="mt-4 flex justify-end">
          <span data-prompt-enter className={`${mono} rounded-md border border-line px-2.5 py-1.5 text-mute`}>
            Enter ↵
          </span>
        </div>
      </div>

      {/* The finished hero. */}
      <div data-drift className="relative z-10 flex h-full flex-col px-5 pb-8 pt-24 md:px-10 md:pb-10 md:pt-28">
        <p data-role data-b className={`${mono} text-accent`}>
          {profile.role} · {profile.location} · now at Boxes and Tales
        </p>

        <div className="relative mt-4 w-fit md:mt-6">
          <span data-sel="name" data-build-only aria-hidden className="sel-box">
            <span className="sel-tag">h1 · Archivo 900 · 125%</span>
            <i />
            <i />
            <i />
            <i />
          </span>
          <h1
            aria-label={profile.name}
            className="relative font-display text-[min(16vw,36svh)] font-black uppercase leading-[0.82] tracking-[-0.02em] [font-stretch:125%]"
          >
            {profile.name.split("").map((ch, i) => (
              <span key={i} data-char data-b aria-hidden className="inline-block whitespace-pre">
                {ch}
              </span>
            ))}
            <span data-name-caret data-build-only aria-hidden className="name-caret" />
          </h1>
          <div data-measure data-b aria-hidden className="measure mt-4 hidden origin-left md:flex">
            <span className="measure-line" />
            <span data-measure-label className="px-3 font-mono text-[10px] tracking-[0.14em] text-mute" />
            <span className="measure-line" />
          </div>
        </div>

        <div className="mt-auto grid items-end gap-24 md:grid-cols-[minmax(0,1fr)_minmax(0,400px)] md:gap-10">
          <div>
            <div className="relative max-w-[46ch]">
              <div aria-hidden className="absolute inset-0 flex flex-col gap-[0.62em] pt-[0.35em] text-base md:text-lg">
                {[100, 92, 64].map((w, i) => (
                  <span
                    key={i}
                    data-skel
                    data-build-only
                    className="h-[0.85em] origin-left rounded-sm bg-paper/10"
                    style={{ width: `${w}%` }}
                  />
                ))}
              </div>
              <p data-intro data-b className="text-base leading-relaxed text-paper/80 md:text-lg">
                {profile.intro}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#work"
                data-cta
                data-b
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(lenis, "#work");
                }}
                className="btn btn-solid"
                data-cursor="Scroll"
              >
                See the work
              </a>
              <a href={profile.resume} download data-cta data-b className="btn btn-ghost" data-cursor="PDF">
                Download résumé
              </a>
            </div>
          </div>

          {/* The agent panel: the build log, then a way to ask for a section. */}
          <div data-dock data-b className="relative rounded-2xl border border-line bg-ink/80 p-4 backdrop-blur-sm md:p-5">
            <Mascot ready={built} say={kitSay} />
            <div className={`${mono} flex items-center justify-between text-mute`}>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" /> agent · session 2903
              </span>
              <button type="button" onClick={replay} className="nav-link" data-cursor="Replay">
                Replay ↺
              </button>
            </div>
            <p className="mt-3 hidden truncate font-mono text-xs text-paper/70 md:block">
              <span className="text-accent">›</span> {REQUEST}
            </p>
            <ul className="mt-2 hidden space-y-1 font-mono text-xs text-paper/60 md:block">
              {LOG.map((l, i) => (
                <li key={i} data-log={i} data-b className="whitespace-pre">
                  <span className="text-accent">✓</span> {l}
                </li>
              ))}
            </ul>
            <p data-done data-b className="mt-2 font-mono text-xs text-paper">
              <span className="text-accent">●</span> Hero built in <span data-done-time>4.0s</span>
            </p>

            <form
              data-ask
              data-b
              onSubmit={(e) => {
                e.preventDefault();
                ask(q);
              }}
              className="overflow-hidden"
            >
              <div className="mt-4 border-t border-line pt-4" />
              <label htmlFor="agent-ask" className={`${mono} text-mute`}>
                Ask the agent where to go
              </label>
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-line px-3 py-2 focus-within:border-accent">
                <span className="font-mono text-sm text-accent">›</span>
                <input
                  id="agent-ask"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="show me your work"
                  autoComplete="off"
                  className="min-w-0 flex-1 bg-transparent font-mono text-sm text-paper outline-none placeholder:text-mute"
                />
                <button type="submit" className={`${mono} text-mute hover:text-paper`} aria-label="Ask">
                  ↵
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {["work", "experience", "résumé", "contact"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => ask(c)}
                    className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-paper/70 transition-colors hover:border-accent hover:text-paper"
                  >
                    {c}
                  </button>
                ))}
              </div>
              <p aria-live="polite" className="mt-2 min-h-[1.25rem] font-mono text-xs text-paper/70">
                {reply && (
                  <>
                    <span className="text-accent">→</span> {reply.a}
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
        className={`${mono} absolute bottom-3 left-1/2 z-10 -translate-x-1/2 text-mute md:bottom-4`}
      >
        Scroll ↓
      </span>
    </section>
  );
}
