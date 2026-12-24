// Shared by the chat endpoint and the chat window.

import { profile, work } from "@/lib/content";

export type ChatMessage = { role: "user" | "assistant"; text: string };

export const MAX_QUESTION = 400; // characters a visitor may send at once
export const MAX_HISTORY = 10; // messages of context sent with a question
export const MAX_REPLY = 2_000; // characters of an earlier reply sent back as context

export const sections = [
  { href: "#work", label: "Selected work", test: /work|project|case|portfolio|reel/i },
  { href: "#about", label: "About Kevin", test: /about|who|story|bio/i },
  { href: "#experience", label: "Experience", test: /exp|job|career|role|history/i },
  { href: "#contact", label: "Contact", test: /contact|hire|email|mail|talk|reach/i },
];

/** The only places Kit may link to. Anything else is shown as plain text. */
export const allowedLinks = new Set<string>([
  ...sections.map((s) => s.href),
  ...work.map((w) => `/work/${w.slug}`),
  ...work.flatMap((w) => (w.link ? [w.link.href] : [])),
  profile.resume,
  profile.linkedin,
  profile.github,
  `mailto:${profile.email}`,
]);
