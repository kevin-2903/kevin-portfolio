"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/store";

type Theme = "dark" | "light";

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};
const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#f2f0ea" : "#0b0b0a");
  try {
    localStorage.setItem("theme", theme);
  } catch {}
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as Theme);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || prefersReducedMotion()) {
      apply(next);
      return;
    }
    // Iris wipe: the new theme opens out of the toggle like a lens aperture.
    const x = e.clientX || window.innerWidth - 40;
    const y = e.clientY || 30;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    doc.startViewTransition(() => apply(next)).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={theme === "light"}
      className="nav-link pointer-events-auto flex items-center gap-1.5 uppercase"
      data-cursor={theme === "dark" ? "Light" : "Dark"}
    >
      <span aria-hidden className="relative inline-block h-2.5 w-2.5 overflow-hidden rounded-full border border-current">
        <span
          className={`absolute inset-y-0 left-0 w-1/2 bg-current transition-transform duration-500 ${
            theme === "light" ? "translate-x-full" : ""
          }`}
        />
      </span>
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
