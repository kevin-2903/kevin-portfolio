"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import type { Work } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/store";
import { useLenis } from "@/components/SmoothScroll";
import ProjectShot from "./ProjectShot";

type Props = { item: Work; origin: { x: number; y: number }; onClose: () => void };

export default function WorkOverlay({ item, origin, onClose }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const lenis = useLenis();

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion() || !panel.current) return onClose();
    gsap.to(panel.current, {
      clipPath: `circle(0% at ${origin.x}px ${origin.y}px)`,
      duration: 0.7,
      ease: "power3.inOut",
      onComplete: onClose,
    });
  };

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus({ preventScroll: true });
    if (panel.current) panel.current.scrollTop = 0;

    const el = panel.current;
    // A context so a re-run (React dev mode runs effects twice) starts clean.
    const ctx = gsap.context(() => {
      if (!el || prefersReducedMotion()) return;
      // Mask transition: a circle grows out of the click point.
      gsap.fromTo(
        el,
        { clipPath: `circle(0% at ${origin.x}px ${origin.y}px)` },
        { clipPath: `circle(150% at ${origin.x}px ${origin.y}px)`, duration: 0.95, ease: "power3.inOut" },
      );
      gsap.fromTo(
        el.querySelectorAll("[data-in]"),
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.06, duration: 0.8, delay: 0.35, ease: "power3.out" },
      );
    }, panel);

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      ctx.revert();
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      prevFocus?.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per open
  }, []);

  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="work-title"
      data-lenis-prevent
      className="fixed inset-0 z-[60] overflow-y-auto bg-paper text-ink"
    >
      <div className="mx-auto flex min-h-full max-w-7xl flex-col px-5 pb-16 pt-6 md:px-10">
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.16em]">
          <span className="text-ink/50">
            {item.kicker} · {item.year}
          </span>
          <button ref={closeBtn} onClick={close} className="btn btn-ink" data-cursor="Close">
            Close <span aria-hidden>✕</span>
          </button>
        </div>

        <div className="mt-12 grid gap-10 md:mt-20 md:grid-cols-[1.2fr_1fr] md:gap-16">
          <div>
            {item.status && (
              <p data-in className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-accent-ink">
                ● {item.status}
              </p>
            )}
            <h3
              id="work-title"
              data-in
              className="font-display text-[clamp(3rem,9vw,8.5rem)] font-black uppercase leading-[0.86] tracking-[-0.03em] [font-stretch:75%]"
            >
              {item.title}
            </h3>
            <p data-in className="mt-8 max-w-[48ch] text-lg leading-relaxed text-ink/80 md:text-xl">
              {item.summary}
            </p>

            <ul className="mt-10 border-t border-ink/15">
              {item.points.map((p) => (
                <li key={p} data-in className="flex gap-4 border-b border-ink/15 py-4 text-base md:text-lg">
                  <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 bg-accent" />
                  {p}
                </li>
              ))}
            </ul>

            <div data-in className="mt-8 flex flex-wrap gap-2">
              {item.stack.map((s) => (
                <span key={s} className="rounded-full border border-ink/25 px-3 py-1 font-mono text-xs uppercase tracking-[0.1em]">
                  {s}
                </span>
              ))}
            </div>

            {item.link && (
              <a
                data-in
                href={item.link.href}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ink mt-10 inline-flex"
                data-cursor="Visit"
              >
                {item.link.label} <span aria-hidden>↗</span>
              </a>
            )}
          </div>

          <div data-in className="md:sticky md:top-10 md:self-start">
            <div className="keep-dark relative aspect-[16/11] w-full overflow-hidden rounded-sm bg-ink text-paper">
              <ProjectShot item={item} />
            </div>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/50">
              {item.shot.kind === "live" ? "Screenshot of the live site" : "Mockup with sample data · real screens on request"}
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
