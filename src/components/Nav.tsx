"use client";

import { useEffect, useState } from "react";
import { profile } from "@/lib/content";
import { scrollToTarget, useLenis } from "@/components/SmoothScroll";
import ThemeToggle from "@/components/ThemeToggle";

const items = [
  { label: "Work", target: "#work" },
  { label: "About", target: "#about" },
  { label: "Contact", target: "#contact" },
];

function useClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: profile.timezone,
      hour: "2-digit",
      minute: "2-digit",
    });
    const update = () => setTime(fmt.format(new Date()));
    update();
    const id = setInterval(update, 15_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function Nav() {
  const lenis = useLenis();
  const time = useClock();

  // On the home page, scroll there. On a project page, let the link load home.
  const go = (e: React.MouseEvent, target: string) => {
    if (!document.querySelector(target)) return;
    e.preventDefault();
    scrollToTarget(lenis, target);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink text-paper">
      <nav aria-label="Main" className="flex h-[59px] items-center justify-between px-5 md:px-10">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- from a project page, load home afresh so its pinned scenes measure correctly */}
        <a
          href="/#top"
          onClick={(e) => go(e, "#top")}
          className="font-display text-lg font-black uppercase tracking-tight [font-stretch:112%]"
          data-cursor="Top"
        >
          KB<span className="text-accent">.</span>
        </a>

        <span className="hidden font-mono text-xs uppercase tracking-[0.16em] md:block" suppressHydrationWarning>
          Chennai {time && <>· {time} IST</>}
        </span>

        <ul className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.14em] md:gap-7 md:text-xs">
          {items.map((it) => (
            <li key={it.target} className={it.label === "About" ? "hidden sm:block" : ""}>
              <a href={`/${it.target}`} onClick={(e) => go(e, it.target)} className="nav-link">
                {it.label}
              </a>
            </li>
          ))}
          <li>
            <ThemeToggle />
          </li>
          <li>
            <a href={profile.resume} download className="nav-link" data-cursor="PDF">
              CV ↓
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
