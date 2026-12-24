"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { profile } from "@/lib/content";
import { MAX_HISTORY, MAX_QUESTION, MAX_REPLY, sections, type ChatMessage } from "@/lib/chat";

// `local` marks replies written here, not by the model; they are never sent back to it.
export type Line = ChatMessage & { id: number; local?: boolean };

type Chat = {
  open: boolean;
  busy: boolean;
  lines: Line[];
  show: () => void;
  hide: () => void;
  ask: (question: string) => void;
  clear: () => void;
};

const ChatContext = createContext<Chat | null>(null);
export const useChat = () => useContext(ChatContext)!;

const STORE = "kit-chat";
const contact = `[email Kevin](mailto:${profile.email})`;

/** When the model can't answer, point to the most likely page instead. */
function fallback(question: string, status?: number) {
  if (status === 429) return `That's a lot of questions! Give me a minute, or ${contact}.`;
  const s = sections.find((x) => x.test.test(question));
  const where = s ? `Try [${s.label}](${s.href})` : `Have a look at the [selected work](#work)`;
  return `I can't answer that right now. ${where}, or ${contact}.`;
}

/** Kit's conversation. It lives in the layout, so it stays while the visitor moves around the site. */
export default function ChatProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const request = useRef<AbortController | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const restored = useRef(false);
  const id = useRef(0);

  // Some links reload the page, so the conversation is kept for this tab.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "[]") as Line[];
      if (Array.isArray(saved) && saved.length) {
        id.current = Math.max(...saved.map((l) => l.id));
        // eslint-disable-next-line react-hooks/set-state-in-effect -- storage only exists in the browser
        setLines(saved);
      }
    } catch {}
    restored.current = true;
    return () => request.current?.abort();
  }, []);
  useEffect(() => {
    if (!restored.current || busy) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify(lines.slice(-30)));
    } catch {}
  }, [lines, busy]);

  const show = useCallback(() => {
    opener.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);

  const hide = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => {
      // The button when it is on screen, otherwise whatever opened the chat (the hero's question box).
      const launcher = document.querySelector<HTMLElement>("[data-chat-launcher]");
      const back = launcher && !launcher.hidden ? launcher : opener.current;
      if (back?.isConnected) back.focus({ preventScroll: true });
    });
  }, []);

  const clear = useCallback(() => {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setLines([]);
  }, []);

  const ask = useCallback(
    async (text: string) => {
      const question = text.trim().slice(0, MAX_QUESTION);
      if (!question || request.current) return;
      const asked: Line = { id: ++id.current, role: "user", text: question };
      const replyId = ++id.current;
      const say = (t: string, local = false) =>
        setLines((all) => [...all.filter((l) => l.id !== replyId), { id: replyId, role: "assistant", text: t, local }]);

      const recent = [...lines.filter((l) => !l.local), asked].slice(-MAX_HISTORY);
      const history = recent
        .slice(recent.findIndex((l) => l.role === "user")) // models expect the visitor to speak first
        .map((l) => ({ role: l.role, text: l.text.slice(0, MAX_REPLY) }));
      setLines((all) => [...all, asked]);
      setBusy(true);
      const ctl = new AbortController();
      request.current = ctl;
      let reply = "";
      let status: number | undefined;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: ctl.signal,
        });
        status = res.status;
        if (!res.ok || !res.body) throw new Error("unavailable");
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let drawn = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          reply += value;
          // Words can arrive faster than they are worth drawing.
          if (performance.now() - drawn < 50) continue;
          drawn = performance.now();
          say(reply);
        }
        if (!reply.trim()) throw new Error("empty");
        say(reply);
      } catch {
        if (ctl.signal.aborted) return;
        // Half an answer is still worth keeping; say that it was cut off.
        if (reply.trim()) say(`${reply.trim()}… (I got cut off there. Ask me again?)`, true);
        else say(fallback(question, status), true);
      } finally {
        if (request.current === ctl) {
          request.current = null;
          setBusy(false);
        }
      }
    },
    [lines],
  );

  const value = useMemo(() => ({ open, busy, lines, show, hide, ask, clear }), [open, busy, lines, show, hide, ask, clear]);
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
