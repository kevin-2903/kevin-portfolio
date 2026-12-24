"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

/** Scroll to an element id (or 0 for top): smoothly when Lenis is running, at once for reduced motion. */
export function scrollToTarget(lenis: Lenis | null, target: string | number, immediate = false) {
  const behavior = immediate || prefersReducedMotion() ? "auto" : "smooth";

  // Contact sits at the end of the end-credits sequence: go to the very bottom.
  if (target === "#contact") {
    if (lenis) lenis.scrollTo(lenis.limit, { duration: 2, immediate });
    else window.scrollTo({ top: document.documentElement.scrollHeight, behavior });
    return;
  }
  if (typeof target === "number") {
    if (lenis) lenis.scrollTo(target, { duration: 1.4, immediate });
    else window.scrollTo({ top: target, behavior });
    return;
  }
  const el = document.querySelector<HTMLElement>(target);
  if (!el) return;
  // A pinned section moves inside its spacer; the spacer marks where it starts.
  const start = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
  // Measured from the real scroll position: Lenis's own copy can be stale right after a #link jump.
  const top = start.getBoundingClientRect().top + window.scrollY;
  if (lenis) lenis.scrollTo(top, { duration: 1.4, immediate });
  else window.scrollTo({ top, behavior });
}

/**
 * Lands on a #link (or the top) after the pinned sections above it have made the page
 * taller. Render it last on the page: the page hydrates after the layout, so
 * only here is every section known to be mounted.
 */
export function ArriveAtHash() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis && !prefersReducedMotion()) return;
    const { hash } = location;
    // No #link: start at the top, also when coming back here from a project page.
    if (!/^#[\w-]+$/.test(hash)) return scrollToTarget(lenis, 0, true);

    // Positions are only final once the fonts are in. A visitor who starts
    // moving before that keeps their place.
    const evs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    let live = true;
    const cancel = () => {
      live = false;
      evs.forEach((e) => window.removeEventListener(e, cancel));
    };
    evs.forEach((e) => window.addEventListener(e, cancel, { passive: true }));
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        if (!live) return;
        cancel();
        ScrollTrigger.refresh();
        lenis?.resize();
        scrollToTarget(lenis, hash, true);
      }),
    );
    return cancel;
  }, [lenis]);
  return null;
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    // Pinned sections and restored scroll positions don't mix: always start at the top.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo(0, 0);

    if (prefersReducedMotion()) return;

    const instance = new Lenis({ autoRaf: false, lerp: 0.09, wheelMultiplier: 1 });
    instance.on("scroll", () => ScrollTrigger.update());

    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- expose the instance once it exists
    setLenis(instance);

    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
