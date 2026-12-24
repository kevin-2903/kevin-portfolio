"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { answer, MAX_QUESTION } from "@/lib/guide";

export type Line = { id: number; from: "visitor" | "kit"; text: string };

type Chat = {
  open: boolean;
  lines: Line[];
  show: () => void;
  hide: () => void;
  ask: (question: string) => void;
  clear: () => void;
};

const ChatContext = createContext<Chat | null>(null);
export const useChat = () => useContext(ChatContext)!;

const STORE = "kit-guide";

/** Kit's conversation. It lives in the layout, so it stays while the visitor moves around the site. */
export default function ChatProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const opener = useRef<HTMLElement | null>(null);
  const restored = useRef(false);

  // Some links reload the page, so the conversation is kept for this tab.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "[]") as Line[];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage only exists in the browser
      if (Array.isArray(saved) && saved.length) setLines(saved);
    } catch {}
    restored.current = true;
  }, []);
  useEffect(() => {
    if (!restored.current) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify(lines.slice(-30)));
    } catch {}
  }, [lines]);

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

  const clear = useCallback(() => setLines([]), []);

  const ask = useCallback((text: string) => {
    const question = text.trim().slice(0, MAX_QUESTION);
    if (!question) return;
    setLines((all) => {
      const id = (all.at(-1)?.id ?? 0) + 1;
      return [...all, { id, from: "visitor", text: question }, { id: id + 1, from: "kit", text: answer(question) }];
    });
  }, []);

  const value = useMemo(() => ({ open, lines, show, hide, ask, clear }), [open, lines, show, hide, ask, clear]);
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
