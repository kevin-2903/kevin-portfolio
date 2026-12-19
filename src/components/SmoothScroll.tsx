"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion, scrollState } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

/** Scroll to an element id (or 0 for top), smoothly when Lenis is running. */
export function scrollToTarget(lenis: Lenis | null, target: string | number) {
  // Contact sits at the end of the end-credits sequence: go to the very bottom.
  if (target === "#contact") {
    if (lenis) lenis.scrollTo(lenis.limit, { duration: 2 });
    else window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
    return;
  }
  if (lenis) {
    lenis.scrollTo(target === 0 ? 0 : (target as string), { duration: 1.4, offset: 0 });
    return;
  }
  if (target === 0) window.scrollTo({ top: 0, behavior: "smooth" });
  else document.querySelector(target as string)?.scrollIntoView({ behavior: "smooth" });
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    // Pinned sections and restored scroll positions don't mix: always start at the top.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo(0, 0);

    if (prefersReducedMotion()) {
      const onScroll = () => {
        scrollState.y = window.scrollY;
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }

    const instance = new Lenis({ autoRaf: false, lerp: 0.09, wheelMultiplier: 1 });
    instance.on("scroll", (e: Lenis) => {
      scrollState.velocity = e.velocity;
      scrollState.y = e.scroll;
      ScrollTrigger.update();
    });

    const tick = (time: number) => {
      // Lenis stops emitting when it settles, so let velocity fall off on its own.
      scrollState.velocity *= 0.9;
      instance.raf(time * 1000);
    };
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
