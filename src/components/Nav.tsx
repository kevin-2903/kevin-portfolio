"use client";

import { useEffect, useState } from "react";
import { profile } from "@/lib/content";
import { scrollToTarget, useLenis } from "@/components/SmoothScroll";
import ThemeToggle from "@/components/ThemeToggle";

const items = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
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

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    scrollToTarget(lenis, href);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 text-white mix-blend-difference">
      <nav aria-label="Main" className="flex items-center justify-between px-5 py-5 md:px-10">
        <a
          href="#top"
          onClick={(e) => go(e, "#top")}
          className="pointer-events-auto font-display text-lg font-black uppercase tracking-tight [font-stretch:112%]"
          data-cursor="Top"
        >
          KB<span className="text-accent">.</span>
        </a>

        <span className="hidden font-mono text-xs uppercase tracking-[0.16em] md:block" suppressHydrationWarning>
          Chennai {time && <>· {time} IST</>}
        </span>

        <ul className="pointer-events-auto flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.14em] md:gap-7 md:text-xs">
          {items.map((it) => (
            <li key={it.href} className={it.label === "About" ? "hidden sm:block" : ""}>
              <a href={it.href} onClick={(e) => go(e, it.href)} className="nav-link">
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
