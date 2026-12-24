"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { work, type Work } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/store";
import { useLenis } from "@/components/SmoothScroll";
import ProjectShot from "./ProjectShot";
import WorkOverlay from "./WorkOverlay";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const FPS = 24;
const REEL_SECONDS = 96;

const pad = (n: number) => String(n).padStart(2, "0");
const timecode = (p: number) => {
  const total = p * REEL_SECONDS;
  const s = Math.floor(total);
  return `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(Math.floor((total - s) * FPS))}`;
};

/**
 * Selected work as a film reel: a pinned stage where each project is a
 * scene. A shutter mask opens each frame, the title rises like a credit,
 * and the illustration plays its story in three beats. On small screens or
 * with reduced motion the scenes simply stack and everything is visible.
 */
export default function WorkIndex() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ item: Work; x: number; y: number } | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Opening title card: letters close in from a wide spread. They move with
      // transforms and the words stay whole, so the line never re-wraps.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const title = root.current!.querySelector<HTMLElement>("[data-reel-title]")!;
        const split = SplitText.create(title, { type: "words,chars", aria: "auto" });
        const middle = (split.chars.length - 1) / 2;
        gsap.fromTo(
          split.chars,
          { opacity: 0, yPercent: 40, x: (i) => (i - middle) * parseFloat(getComputedStyle(title).fontSize) * 0.12 },
          {
            opacity: 1,
            yPercent: 0,
            x: 0,
            stagger: { each: 0.03, from: "center" },
            ease: "power2.out",
            scrollTrigger: { trigger: title, start: "top 95%", end: "center 55%", scrub: 0.6 },
          },
        );
        // Done by the time the card fills the screen, which is where the Work link lands.
        gsap.fromTo(
          "[data-reel-sub]",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, scrollTrigger: { trigger: "[data-reel-intro]", start: "top 30%", end: "top 5%", scrub: true } },
        );
        return () => split.revert();
      });

      // The reel itself (desktop only).
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const el = stage.current!;
        el.dataset.cinema = "on";
        const scenes = gsap.utils.toArray<HTMLElement>("[data-scene]", el);
        const ticks = gsap.utils.toArray<HTMLElement>("[data-tick]", el);
        const tcEl = el.querySelector<HTMLElement>("[data-timecode]");
        const nameEl = el.querySelector<HTMLElement>("[data-scene-name]");
        const barEl = el.querySelector<HTMLElement>("[data-scrub-bar]");
        gsap.set(scenes.slice(1), { autoAlpha: 0 });

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        scenes.forEach((scene, i) => {
          const q = gsap.utils.selector(scene);
          if (i > 0) {
            const p = gsap.utils.selector(scenes[i - 1]);
            const out = `out${i}`;
            tl.addLabel(out)
              .to(p("[data-frame]"), { clipPath: "inset(50% 0% 50% 0%)", duration: 0.6, ease: "power3.in" }, out)
              .to(p("[data-frame-inner]"), { scale: 0.92, duration: 0.6, ease: "power3.in" }, out)
              .to(p("[data-title-word]"), { yPercent: -110, stagger: 0.04, duration: 0.5, ease: "power3.in" }, out)
              .to(p("[data-fade]"), { autoAlpha: 0, y: -24, stagger: 0.03, duration: 0.4, ease: "power2.in" }, out)
              .set(scenes[i - 1], { autoAlpha: 0 })
              .set(scene, { autoAlpha: 1 });
          }

          tl.addLabel(`in${i}`)
            .fromTo(q("[data-frame]"), { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power3.inOut" })
            .fromTo(q("[data-frame-inner]"), { scale: 1.25 }, { scale: 1, duration: 1.3, ease: "power2.out" }, "<")
            .fromTo(q("[data-title-word]"), { yPercent: 115 }, { yPercent: 0, stagger: 0.07, duration: 0.8, ease: "power4.out" }, "<0.2")
            .fromTo(q("[data-fade]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.6 }, "<0.25");

          // Three story beats, each paired with its line of copy.
          for (let b = 0; b < 3; b++) {
            const items = q(`[data-beat="${b}"]`);
            tl.fromTo(
              items,
              { autoAlpha: 0, y: 14, scale: 0.97 },
              { autoAlpha: 1, y: 0, scale: 1, stagger: 0.025, duration: 0.5 },
              b === 0 ? "<0.1" : "+=0.12",
            ).fromTo(q(`[data-beat-text="${b}"]`), { opacity: 0.28 }, { opacity: 1, duration: 0.3 }, "<");
          }
          tl.addLabel(`scene${i}`).to({}, { duration: 0.7 }); // hold
        });

        const sceneTimes = scenes.map((_, i) => tl.labels[`in${i}`]);
        let current = -1;
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * scenes.length * 1.5}`,
          pin: true,
          scrub: 0.9,
          animation: tl,
          snap: {
            snapTo: scenes.map((_, i) => tl.labels[`scene${i}`] / tl.duration()),
            duration: { min: 0.3, max: 0.9 },
            delay: 0.12,
            ease: "power2.inOut",
          },
          onUpdate: (self) => {
            if (tcEl) tcEl.textContent = timecode(self.progress);
            if (barEl) barEl.style.transform = `scaleX(${self.progress})`;
            const t = tl.time();
            let idx = 0;
            sceneTimes.forEach((st, i) => t >= st - 0.01 && (idx = i));
            if (idx !== current) {
              current = idx;
              if (nameEl) nameEl.textContent = `${pad(idx + 1)} / ${pad(scenes.length)}`;
              ticks.forEach((tk, i) => tk.toggleAttribute("data-active", i === idx));
            }
          },
        });
        triggerRef.current = st;

        return () => {
          delete el.dataset.cinema;
          triggerRef.current = null;
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // The story opens over the reel, but it has its own address: a plain click
  // pushes it, and any other click (new tab, copy link) just uses the link.
  const openStory = (e: React.MouseEvent, item: Work) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.history.pushState(null, "", `/work/${item.slug}`);
    setOpen({ item, x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 });
  };

  // Going forward again reopens the story.
  useEffect(() => {
    const onPop = () => {
      const item = work.find((w) => location.pathname === `/work/${w.slug}`);
      if (item) setOpen((cur) => (cur?.item === item ? cur : { item, x: innerWidth / 2, y: innerHeight / 2 }));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const jumpTo = (i: number) => {
    const st = triggerRef.current;
    const anim = st?.animation as gsap.core.Timeline | undefined;
    if (!st || !anim) {
      document.getElementById(`scene-${work[i].slug}`)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      return;
    }
    const y = st.start + (st.end - st.start) * (anim.labels[`scene${i}`] / anim.duration());
    if (lenis) lenis.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section ref={root} id="work" className="relative bg-ink text-paper">
      {/* Opening title card */}
      <div data-reel-intro className="flex min-h-[90svh] flex-col items-center justify-center px-5 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-mute">A reel in six scenes</p>
        <h2
          data-reel-title
          className="mt-6 font-display text-[clamp(3.4rem,13vw,13rem)] font-extralight uppercase leading-[0.85] [font-stretch:62.5%]"
        >
          Selected Work
        </h2>
        <p data-reel-sub className="mt-8 max-w-[44ch] text-base text-paper/60 md:text-lg">
          Four builds from Boxes and Tales, a personal project and a team project, each told as a short story. Client work is
          described, never shown.
        </p>
      </div>

      {/* The stage */}
      <div ref={stage} className="reel relative">
        <div aria-hidden className="reel-bar reel-bar-top" />

        <div className="reel-scenes">
          {work.map((item, i) => (
            <article
              key={item.slug}
              id={`scene-${item.slug}`}
              data-scene
              aria-labelledby={`scene-title-${item.slug}`}
              className="reel-scene"
            >
              <div className="flex flex-col justify-center">
                <p data-fade className="font-mono text-[11px] uppercase tracking-[0.2em] text-mute">
                  Scene {pad(i + 1)} · {item.kicker} · {item.year}
                  {item.status && <span className="ml-3 text-accent">{item.status}</span>}
                </p>
                <h3
                  id={`scene-title-${item.slug}`}
                  className="mt-4 font-display text-[clamp(3rem,6.6vw,7.4rem)] font-extralight uppercase leading-[0.86] [font-stretch:62.5%]"
                >
                  {item.title.split(" ").map((w, k) => (
                    <span key={k}>
                      {k > 0 && " "}
                      <span className="inline-block overflow-hidden pb-[0.06em] align-bottom">
                        <span data-title-word className="inline-block">
                          {w}
                        </span>
                      </span>
                    </span>
                  ))}
                </h3>
                <p data-fade className="mt-5 max-w-[30ch] text-xl leading-snug text-paper/85 md:text-2xl">
                  {item.logline}
                </p>
                <ol data-fade className="mt-8 space-y-3">
                  {item.beats.map((b, k) => (
                    <li key={k} data-beat-text={k} className="flex items-center gap-3 text-[15px] text-paper">
                      <span aria-hidden className="beat-num">
                        {k + 1}
                      </span>
                      {b}
                    </li>
                  ))}
                </ol>
                <div data-fade className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href={`/work/${item.slug}`}
                    prefetch={false}
                    className="btn btn-ghost"
                    data-cursor="Story"
                    onClick={(e) => openStory(e, item)}
                  >
                    Read the full story
                  </Link>
                  {item.link && (
                    <a href={item.link.href} target="_blank" rel="noreferrer" className="link-underline font-mono text-xs uppercase tracking-[0.14em]">
                      {item.link.label} ↗
                    </a>
                  )}
                </div>
              </div>

              <div data-frame className="reel-frame">
                <div data-frame-inner className="absolute inset-0">
                  <ProjectShot item={item} priority={i === 0} />
                </div>
                <span className="reel-corner left-3 top-3 border-l border-t" />
                <span className="reel-corner right-3 top-3 border-r border-t" />
                <span className="reel-corner bottom-3 left-3 border-b border-l" />
                <span className="reel-corner bottom-3 right-3 border-b border-r" />
              </div>
            </article>
          ))}
        </div>

        <div className="reel-bar reel-bar-bottom">
          <span data-timecode className="tabular-nums">00:00:00:00</span>
          <div className="relative mx-8 hidden flex-1 items-center md:flex">
            <span className="absolute inset-x-0 h-px bg-paper/15" />
            <span data-scrub-bar className="absolute inset-x-0 h-px origin-left scale-x-0 bg-accent" />
            <div className="relative flex w-full justify-between">
              {work.map((w, i) => (
                <button key={w.slug} type="button" data-tick onClick={() => jumpTo(i)} className="reel-tick" data-cursor="Jump">
                  <span className="reel-tick-dot" />
                  <span className="reel-tick-label">{w.title}</span>
                </button>
              ))}
            </div>
          </div>
          <span data-scene-name className="tabular-nums">
            01 / {pad(work.length)}
          </span>
        </div>
      </div>

      {open && <WorkOverlay item={open.item} origin={{ x: open.x, y: open.y }} onClose={() => setOpen(null)} />}
    </section>
  );
}
