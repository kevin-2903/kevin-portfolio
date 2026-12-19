// All copy for the site lives here. Keep it true: no metrics, clients or
// testimonials that Kevin has not confirmed. Client names are never shown.

export const profile = {
  name: "Kevin B",
  role: "AI Engineer",
  location: "Chennai, India",
  timezone: "Asia/Kolkata",
  email: "kevinbaskaran29@gmail.com",
  linkedin: "https://www.linkedin.com/in/kevin-b-a01946280",
  github: "https://github.com/kevin-2903",
  resume: "/Kevin-B-Resume.pdf",
  intro:
    "I build generative-AI pipelines and the full-stack products around them: from a single photo to a finished video ad, from a blank repo to a shipped app.",
  manifesto:
    "Models are only half the job. The other half is the product around them: the queue, the editor, the calendar, the button a real person presses. I like owning both halves, so the AI part actually ships.",
};

export type Work = {
  slug: string;
  title: string;
  kicker: string;
  year: string;
  status?: string;
  summary: string;
  logline: string;
  beats: [string, string, string];
  points: string[];
  stack: string[];
  link?: { label: string; href: string };
  // Two accent colours for the project.
  hue: [string, string];
  // The screen shown in the reel. Mockups use sample data; no client screens.
  shot: { src: string; alt: string; kind: "mockup" | "live"; spots: [[number, number], [number, number], [number, number]] };
};

export const work: Work[] = [
  {
    slug: "scheduler",
    title: "Social Scheduler",
    kicker: "Boxes and Tales",
    year: "2026",
    status: "In progress",
    summary:
      "A self-built scheduling platform so a small team can plan and publish content for many brands from one calendar, on the platforms' official APIs.",
    logline: "Many brands, one calendar, every platform.",
    beats: ["Plan the month on a calendar", "Drop media straight onto a date", "Publish everywhere (next stage)"],
    points: [
      "Month, week and day calendar with drag-to-reschedule",
      "Single, carousel and story post editor",
      "Drag files onto a date: presigned uploads to Cloudflare R2",
      "Per-client time zones and brand voice",
      "Publishing to Facebook, Instagram, LinkedIn and X is the next stage",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Cloudflare R2", "GitHub Actions"],
    hue: ["#ff4f1f", "#2a0c04"],
    shot: { src: "/work/scheduler.webp", alt: "Mockup of the scheduler: a month calendar of posts for several brands, with a new-post drawer for dropping media and choosing platforms", kind: "mockup", spots: [[42, 52], [86, 27], [86, 52]] },
  },
  {
    slug: "intranet",
    title: "Company Intranet",
    kicker: "Boxes and Tales",
    year: "2026",
    summary:
      "The team's home base: training, shared AI skills, people and announcements in one fast, accessible hub.",
    logline: "Where the team learns, shares and finds things fast.",
    beats: ["Search training in a keystroke", "Share AI skills with the team", "Admins review and approve"],
    points: [
      "Training hub with search and category filters",
      "AI skills catalog: members upload, admins approve",
      "Role-based access with Supabase Auth and row-level security",
      "Team directory and a Ctrl+K search palette",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Vercel"],
    hue: ["#d9d6cc", "#1b2a3a"],
    shot: { src: "/work/intranet.webp", alt: "Mockup of the intranet: Ctrl K search for training, shared AI skill cards and an admin review queue", kind: "mockup", spots: [[44, 22], [38, 58], [86, 24]] },
  },
  {
    slug: "genai-video",
    title: "Generative Food Films",
    kicker: "Boxes and Tales",
    year: "2026",
    summary:
      "Pipelines that turn one dish photo into a set of short-form video ads: placement, reveal, close-up and finish, all on brand.",
    logline: "One photo in. A finished ad out.",
    beats: ["Start from a single dish photo", "Generate four on-brand shots", "Cut them into one short ad"],
    points: [
      "Image and video generation workflows on Higgsfield",
      "Reference-driven prompts so every dish shares one look",
      "Background extension and reframing instead of cropping",
      "Packaged as repeatable Claude Code skills for the team",
    ],
    stack: ["Generative AI", "Higgsfield", "Prompt Engineering", "Claude Code"],
    hue: ["#ffb347", "#3a1206"],
    shot: { src: "/work/genai-video.webp", alt: "Mockup of the food-film pipeline: one source dish photo, four generated shots and the cut 15-second ad", kind: "mockup", spots: [[30, 60], [72, 30], [56, 76]] },
  },
  {
    slug: "resolve-autopilot",
    title: "Resolve Autopilot",
    kicker: "Boxes and Tales",
    year: "2026",
    summary:
      "Video editing driven by an AI agent: one approved edit becomes a template, and every new dish gets its own finished reel timeline.",
    logline: "An editor that never gets tired of the template.",
    beats: ["Approve one reference edit", "The agent swaps clips, voice and titles", "Every dish gets its own reel"],
    points: [
      "DaVinci Resolve controlled through MCP and Python scripting",
      "Clips, voice, titles and captions swapped in per dish",
      "Remotion motion graphics for looping screen content",
    ],
    stack: ["MCP", "Python", "DaVinci Resolve", "Remotion", "React"],
    hue: ["#9be15d", "#07210f"],
    shot: { src: "/work/resolve-autopilot.webp", alt: "Mockup of the editing autopilot: a reel timeline being rebuilt per dish, with an agent log and finished reels", kind: "mockup", spots: [[84, 63], [80, 22], [84, 36]] },
  },
  {
    slug: "nidzo",
    title: "NIDZO",
    kicker: "AI personal finance",
    year: "2025",
    summary:
      "An AI-powered personal finance web app with real-time expense tracking and budget insights.",
    logline: "Money, explained back to you.",
    beats: ["Log an expense", "Watch spending in real time", "Get budget insights"],
    points: ["Real-time expense tracking", "Intelligent budget insights", "Deployed on Vercel"],
    stack: ["React", "Next.js", "Firebase", "Python"],
    link: { label: "Live app", href: "https://ai-finance-assistant-b6pz.vercel.app/" },
    hue: ["#7aa2ff", "#0b1230"],
    shot: { src: "/work/nidzo.webp", alt: "Screenshot of the live NIDZO site: an AI finance assistant with a financial summary of income, expenses and savings", kind: "live", spots: [[17, 49], [74, 37], [72, 90]] },
  },
  {
    slug: "iargo",
    title: "IARGO",
    kicker: "Flight booking",
    year: "2024",
    summary:
      "A full-stack flight booking app: search, book and manage trips, with secure authentication.",
    logline: "From search to seat, in one flow.",
    beats: ["Search flights", "Book a seat", "Manage the trip"],
    points: ["Flight search and booking", "Booking management", "Secure authentication"],
    stack: ["MongoDB", "Express", "React", "Node.js"],
    link: { label: "Source", href: "https://github.com/kevin-2903/Flight-Booking-App" },
    hue: ["#e8e8e8", "#202020"],
    shot: { src: "/work/iargo.webp", alt: "Mockup of IARGO: a flight search from Chennai to New Delhi, results, a seat map and a boarding pass", kind: "mockup", spots: [[46, 29], [80, 52], [82, 86]] },
  },
];

export const experience = [
  {
    role: "AI Engineer",
    company: "Boxes and Tales",
    period: "Sep 2026 — Now",
    note: "Generative-AI content pipelines, video automation, and the team's web platforms.",
  },
  {
    role: "Web Developer",
    company: "Zhaivon Digital",
    period: "Feb — Jun 2026",
    note: "eCommerce on WordPress and WooCommerce; React and Next.js sites, including the company portfolio.",
    link: "https://www.zhaivondigital.com/",
  },
  {
    role: "Application Support Associate",
    company: "Bubble Organic",
    period: "Nov 2025 — Jan 2026",
    note: "Kept a live store and app healthy: monitoring, catalogue, data checks and clear bug reports.",
  },
];

export const stackRows = [
  ["Generative AI", "Claude Code", "MCP", "AI Agents", "Prompt Engineering", "Higgsfield", "Remotion", "DaVinci Resolve"],
  ["TypeScript", "Next.js", "React", "Node.js", "Python", "FastAPI", "Supabase", "PostgreSQL", "MongoDB", "Tailwind CSS"],
];

// The words the twisting band cycles through. Same length keeps columns aligned.
export const twistWords = ["AI AGENTS", "PIPELINES", "WORKFLOWS", "WEB APPS "];
