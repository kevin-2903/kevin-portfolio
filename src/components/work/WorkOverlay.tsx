"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import type { Work } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/store";
import { useLenis } from "@/components/SmoothScroll";
import WorkStory from "./WorkStory";

type Props = { item: Work; origin: { x: number; y: number }; onClose: () => void };

/**
 * A project's story over the home page. The opener pushed /work/[slug] onto
 * the history, so closing always means going back; the overlay then animates
 * out when the address changes. Back, Escape and the button all agree.
 */
export default function WorkOverlay({ item, origin, onClose }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const leaving = useRef(false);
  const lenis = useLenis();

  const close = () => {
    if (leaving.current) return;
    leaving.current = true;
    history.back();
  };

  useEffect(() => {
    const el = panel.current!;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevTitle = document.title;
    document.title = `${item.title} — Kevin B`;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";

    // Everything behind the dialog is out of reach for keyboard and screen readers.
    const behind = Array.from(document.body.children).filter(
      (n): n is HTMLElement => n instanceof HTMLElement && n !== el && !n.inert,
    );
    behind.forEach((n) => (n.inert = true));
    closeBtn.current?.focus({ preventScroll: true });
    el.scrollTop = 0;

    // A context so a re-run (React dev mode runs effects twice) starts clean.
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;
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

    const onPop = () => {
      if (location.pathname === `/work/${item.slug}`) return;
      leaving.current = true;
      if (prefersReducedMotion()) return onClose();
      gsap.to(el, {
        clipPath: `circle(0% at ${origin.x}px ${origin.y}px)`,
        duration: 0.7,
        ease: "power3.inOut",
        overwrite: true,
        onComplete: onClose,
      });
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    return () => {
      ctx.revert();
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      document.title = prevTitle;
      behind.forEach((n) => (n.inert = false));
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
          <span className="text-ink/70">
            {item.kicker} · {item.year}
          </span>
          <button ref={closeBtn} type="button" onClick={close} className="btn btn-ink" data-cursor="Close">
            Close <span aria-hidden>✕</span>
          </button>
        </div>
        <WorkStory item={item} as="h2" titleId="work-title" />
      </div>
    </div>,
    document.body,
  );
}
