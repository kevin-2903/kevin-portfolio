// Kit's answers. They are written by hand and picked by keyword: no AI, no
// server, no cost. Keep them as true as content.ts; links are [label](address).

import { experience, profile, stackRows, work } from "@/lib/content";

export const MAX_QUESTION = 200;

type Topic = {
  /** A question that leads here, offered as a button. */
  ask?: string;
  /** Names that settle it: worth more than any number of ordinary words. */
  name?: RegExp;
  words?: RegExp[];
  answer: string;
};

const email = `[email Kevin](mailto:${profile.email})`;
const page = (slug: string, label = "Read the story") => `[${label}](/work/${slug})`;
const link = (slug: string) => work.find((w) => w.slug === slug)!.link!.href;
const [now, ...before] = experience;

// Ties go to whichever comes first.
const topics: Topic[] = [
  {
    name: /\b(schedul\w*|auto-?publish\w*|calendar)\b/i,
    words: [/\bpublish\w*/i, /\bsocial\b/i, /\bposts?\b/i],
    answer: `The Social Scheduler is still in progress. The team can plan posts for many brands on one calendar and drop media straight onto a date. It doesn't publish yet: posting to Facebook, Instagram, LinkedIn and X is the next stage. ${page("scheduler")}.`,
  },
  {
    name: /\bintranet\b/i,
    words: [/\btraining\b/i, /\bdirectory\b/i],
    answer: `The Company Intranet is the Boxes and Tales team's home base: training, shared AI skills with admin approval, a team directory and Ctrl+K search. It's built with Next.js and Supabase. ${page("intranet")}.`,
  },
  {
    name: /\b(food films?|higgsfield|dish(es)?)\b/i,
    words: [/\bvideos?\b/i, /\bimages?\b/i, /\bads?\b/i, /\bfood\b/i, /\bgenerative\b/i],
    answer: `Generative Food Films turns one dish photo into a short video ad: four on-brand shots, cut together. It runs on Higgsfield, packaged as Claude Code skills the team can repeat. ${page("genai-video")}.`,
  },
  {
    name: /\b(resolve|autopilot|davinci|remotion)\b/i,
    words: [/\bedit(ing|or|s)?\b/i, /\bvideos?\b/i, /\breels?\b/i],
    answer: `Resolve Autopilot has an AI agent do the video editing. Once one edit is approved, it rebuilds that timeline for each new dish, controlling DaVinci Resolve through MCP and Python. ${page("resolve-autopilot")}.`,
  },
  {
    name: /\b(nidzo|financ\w*|expenses?|budget\w*)\b/i,
    answer: `NIDZO is an AI-powered personal finance app with real-time expense tracking and budget insights, built with React, Next.js, Firebase and Python. [Try the live app](${link("nidzo")}) or ${page("nidzo", "read the story")}.`,
  },
  {
    name: /\b(iargo|flights?|mern|team ?(project|work)|in a team)\b/i,
    words: [/\balone\b/i, /\bbooking\b/i],
    answer: `IARGO is a flight booking app built by a team of five. Kevin's part was the front end. ${page("iargo")} or [see the source](${link("iargo")}).`,
  },
  {
    ask: "What has Kevin built with AI agents?",
    name: /\bagents?\b/i,
    words: [/\bai\b/i, /\bmcp\b/i, /\bautomat\w*/i, /\bclaude\b/i],
    answer: `Two good examples: ${page("resolve-autopilot", "Resolve Autopilot")}, where an AI agent edits videos in DaVinci Resolve, and ${page("genai-video", "Generative Food Films")}, which turns one dish photo into a finished ad.`,
  },
  {
    ask: "Which projects can I try?",
    name: /\b(live|demos?|try|source|see the code|github|repos?)\b/i,
    answer: `[NIDZO](${link("nidzo")}), the finance app, is live to try. IARGO's [source code](${link("iargo")}) is on GitHub, and there's more on [Kevin's GitHub](${profile.github}). The Boxes and Tales projects are shown as mockups.`,
  },
  {
    name: /\b(clients?|brands?|customers?|mock-?ups?|screenshots?|real screens?)\b/i,
    answer: `Client names and screens stay private, so I can't share those. The project images are mockups with sample data, except NIDZO, which is a screenshot of the live site.`,
  },
  {
    ask: "Is Kevin open to new roles?",
    name: /\b(hir(e|ing)|availab\w*|salary|pay|rates?|notice|visa|relocat\w*|remote|freelance|open to|openings?|can \w+ start|join|interview\w*|opportunit\w*|vacanc\w*)\b/i,
    words: [/\broles?\b/i, /\bjobs?\b/i, /\bopen\b/i],
    answer: `Kevin is open to conversations with teams building AI products. Pay, dates and other details are best asked directly: ${email}.`,
  },
  {
    name: /\b(contact|e-?mail|phone|number|call|reach|linkedin|talk to|get in touch|message)\b/i,
    answer: `The best way is to ${email}. Kevin is also on [LinkedIn](${profile.linkedin}).`,
  },
  {
    name: /r[eé]sum[eé]|\b(cv|pdf)\b/i, // \b doesn't work next to é
    words: [/\bdownload\b/i],
    answer: `Here's [Kevin's résumé](${profile.resume}) as a one-page PDF.`,
  },
  {
    name: /\b(educat\w*|degree|college|university|study|studied|graduat\w*|cgpa|gpa|certificat\w*|certified|school)\b/i,
    answer: `Kevin has a B.E. in Computer Science and Engineering from Madha Engineering College (2021 to 2025, CGPA 8.03), plus certificates in cybersecurity fundamentals, cloud, networking, MongoDB and advanced Java. They're linked in the [résumé](${profile.resume}).`,
  },
  {
    name: /\b(speaks?|tamil|english|hindi)\b/i,
    words: [/\blanguages?\b/i],
    answer: `Kevin speaks Tamil (native) and English (fluent). If you meant programming languages: TypeScript, JavaScript, Python, Java and SQL.`,
  },
  {
    ask: "What are Kevin's main skills?",
    name: /\b(skills?|stack|tech\w*|tools?|frameworks?|typescript|javascript|python|java|sql|react|next\.?js|node(\.?js)?|supabase|firebase|mongodb|postgres\w*|tailwind|fastapi|databases?|front-? ?end|back-? ?end|full-? ?stack|wordpress|woocommerce|programming)\b/i,
    words: [/\bknows?\b/i, /\blanguages?\b/i, /\bgood at\b/i, /\bcod(e|ing)\b/i],
    answer: `On the AI side: ${stackRows[0].join(", ")}. For building products: ${stackRows[1].join(", ")}. The [résumé](${profile.resume}) has the full list.`,
  },
  {
    ask: "What does Kevin do now?",
    name: /\b(boxes and tales|zhaivon|bubble|experience|career|employ\w*|background|currently|work(s|ing) (at|for|now)|jobs?|previous\w*|years?)\b|\bwhere do(es)? \w+ work\b/i,
    words: [/\bnow\b/i, /\broles?\b/i, /\bcompan(y|ies)\b/i, /\bcurrent\b/i],
    answer: `Kevin is an ${now.role} at ${now.company}, working on generative-AI content pipelines, video automation and the team's web platforms. Before that: ${before.map((e) => `${e.role} at ${e.company}`).join(", and ")}. [See the experience section](#experience).`,
  },
  {
    name: /\b(this (web)?site|this portfolio|are you|is this (an )?ai|who made you|chat ?bot|your name|kit)\b/i,
    answer: `I'm Kit, the guide to this site. I'm not an AI: I give set answers about Kevin's work. The site itself is built with Next.js, TypeScript, Tailwind CSS, GSAP and Lenis.`,
  },
  {
    ask: "What has Kevin built?",
    name: /\b(projects?|portfolio|built|builds?|case stud(y|ies))\b/i,
    words: [/\bwork\b/i, /\bshow\b/i, /\bmade\b/i],
    answer: `Six projects are on this site. For Boxes and Tales: ${page("scheduler", "Social Scheduler")}, ${page("intranet", "Company Intranet")}, ${page("genai-video", "Generative Food Films")} and ${page("resolve-autopilot", "Resolve Autopilot")}. Also ${page("nidzo", "NIDZO")}, a finance app, and ${page("iargo", "IARGO")}, a team project.`,
  },
  {
    name: /\b(about (kevin|him|her|them)|who(\s+is|'s) kevin|where (is|does|do|are) \w+ (live|based|from|located)|chennai|india)\b/i,
    words: [/^\W*(about|kevin)\W*$/i, /\b(based|location)\b/i, /\bwhere does \w+ live\b/i],
    answer: `Kevin is an ${profile.role} in ${profile.location}, building generative-AI pipelines and the full-stack products around them. [More about Kevin](#about).`,
  },
  {
    words: [/^\s*(hi|hello|hey|hiya|good (morning|afternoon|evening)|namaste|vanakkam)\b/i],
    answer: `Hi! Ask me about Kevin's projects, skills or experience, or pick a question below.`,
  },
  {
    words: [/\b(thanks?|thank you|cheers|great|cool|nice)\b/i],
    answer: `You're welcome! If there's more you'd like to know, ${email}.`,
  },
];

const unknown = `I don't have an answer for that one. I only know a set of things about Kevin's work, so try a question below or ${email}.`;

/** The best-matching answer, or an honest "I don't know". */
export function answer(question: string) {
  let best = { score: 0, text: unknown };
  for (const t of topics) {
    const score = (t.name?.test(question) ? 3 : 0) + (t.words ?? []).filter((w) => w.test(question)).length;
    if (score > best.score) best = { score, text: t.answer };
  }
  return best.text;
}

/** Three questions to offer next: new ones first, then any again once all are used. */
export function suggestions(asked: string[]) {
  const all = topics.flatMap((t) => (t.ask ? [t.ask] : []));
  const fresh = all.filter((q) => !asked.includes(q));
  return (fresh.length ? fresh : all).slice(0, 3);
}
