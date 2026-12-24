"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { scrollToTarget, useLenis } from "@/components/SmoothScroll";
import { allowedLinks, MAX_QUESTION } from "@/lib/chat";
import { useChat } from "./ChatProvider";
import KitFace from "./KitFace";

const STARTERS = ["What has Kevin built with AI agents?", "Which projects are live?", "What does Kevin do now?"];
const LINK = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;

/** Kit's text, with links only where they lead somewhere we know. */
function Reply({ text, onSection }: { text: string; onSection: (e: React.MouseEvent, target: string) => void }) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(LINK)) {
    const [whole, label, href] = m;
    out.push(text.slice(at, m.index));
    at = m.index + whole.length;
    if (!allowedLinks.has(href)) out.push(label);
    else if (href.startsWith("#"))
      out.push(
        <a href={`/${href}`} onClick={(e) => onSection(e, href)} className="chat-link">
          {label}
        </a>,
      );
    else
      out.push(
        <a href={href} className="chat-link" {...(href.startsWith("http") || href.endsWith(".pdf") ? { target: "_blank", rel: "noreferrer" } : {})}>
          {label}
        </a>,
      );
  }
  out.push(text.slice(at));
  return out.map((n, i) => <Fragment key={i}>{n}</Fragment>);
}

/** The chat window, and the button that keeps Kit within reach once the hero has scrolled away. */
export default function KitChat() {
  const { open, busy, lines, show, hide, ask, clear } = useChat();
  const lenis = useLenis();
  const [q, setQ] = useState("");
  const [showLauncher, setShowLauncher] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const last = lines.at(-1);

  // On phones, focusing the field would throw up the keyboard over the answer.
  const settleFocus = () => {
    const el = window.matchMedia("(pointer: fine)").matches ? input.current : log.current;
    el?.focus({ preventScroll: true });
  };

  // In the hero, Kit is already on screen.
  useEffect(() => {
    const check = () => {
      const hero = document.getElementById("top");
      const past = !hero || hero.getBoundingClientRect().bottom < window.innerHeight * 0.35;
      // On small screens the button would sit on the closing title.
      const end = hero && window.innerWidth < 900 && window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 120;
      setShowLauncher(past && !end);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  useEffect(() => {
    if (open) settleFocus();
  }, [open]);

  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [open, lines, busy]);

  const onSection = (e: React.MouseEvent, target: string) => {
    if (!document.querySelector(target)) return;
    e.preventDefault();
    if (window.matchMedia("(max-width: 640px)").matches) hide();
    scrollToTarget(lenis, target);
  };

  return (
    <>
      <button
        type="button"
        data-chat-launcher
        onClick={show}
        hidden={open || !showLauncher}
        className="chat-launcher"
        data-cursor="Ask"
        aria-haspopup="dialog"
      >
        <KitFace className="h-8 w-9" />
        <span>Ask Kit</span>
      </button>

      <div
        role="dialog"
        aria-label="Chat with Kit"
        hidden={!open}
        data-lenis-prevent
        className="chat-window"
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.stopPropagation();
          hide();
        }}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <KitFace className="h-9 w-10 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-medium leading-tight">Kit</p>
            <p className="text-xs text-paper/70">AI guide to Kevin&apos;s work</p>
          </div>
          {lines.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clear();
                settleFocus();
              }}
              className="p-2 text-xs text-paper/70 hover:text-paper">
              Clear
            </button>
          )}
          <button type="button" onClick={hide} aria-label="Close chat" className="p-2 leading-none text-paper/70 hover:text-paper">
            ✕
          </button>
        </div>

        <div ref={log} tabIndex={0} aria-label="Conversation" role="group" className="chat-log flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4 text-[15px] leading-relaxed">
          <p className="chat-line chat-kit">Hi, I&apos;m Kit. Ask me anything about Kevin&apos;s projects, skills or experience.</p>
          {lines.map((l) => (
            <p key={l.id} className={`chat-line ${l.role === "user" ? "chat-you" : "chat-kit"}`}>
              <span className="sr-only">{l.role === "user" ? "You: " : "Kit: "}</span>
              {l.role === "user" ? l.text : <Reply text={l.text} onSection={onSection} />}
            </p>
          ))}
          {busy && last?.role === "user" && (
            <p className="chat-line chat-kit text-paper/70">Thinking…</p>
          )}
          {lines.length === 0 && (
            <div className="flex flex-col items-start gap-2 pt-1">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    ask(s);
                    settleFocus();
                  }}
                  className="rounded-full border border-line px-3 py-1.5 text-left text-sm text-paper/80 transition-colors hover:border-accent hover:text-paper"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Read out finished replies once, not every word as it arrives. */}
        <p aria-live="polite" className="sr-only">
          {open && !busy && last?.role === "assistant" ? last.text.replace(LINK, "$1") : ""}
        </p>

        <form
          className="border-t border-line px-4 pb-3 pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (busy || !q.trim()) return;
            ask(q);
            setQ("");
          }}
        >
          <div className="flex items-center gap-2 rounded-lg border border-line px-3 focus-within:border-accent">
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              name="question"
              aria-label="Your question for Kit"
              placeholder="Ask about Kevin's work…"
              autoComplete="off"
              maxLength={MAX_QUESTION}
              enterKeyHint="send"
              className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-paper outline-none placeholder:text-mute"
            />
            <button type="submit" aria-disabled={busy} className="-mr-1 p-2 text-sm font-medium text-paper aria-disabled:opacity-50">
              Send
            </button>
          </div>
          <p className="mt-2 text-xs text-paper/70">Kit is an AI and can be wrong. Please don&apos;t share private details.</p>
        </form>
      </div>
    </>
  );
}
