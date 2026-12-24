# Kevin B — Portfolio

Personal portfolio of Kevin B, AI Engineer in Chennai. Built as a short film:
an agent builds the hero live, the selected work plays as a reel, experience
develops in a darkroom, and the footer rolls the end credits.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · GSAP (ScrollTrigger, SplitText) · Lenis

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Kit, the guide

Kit answers common questions about Kevin with replies written by hand in
`src/lib/guide.ts` and picked by keyword. There is no AI, server or cost behind
it. When a project or fact changes in `src/lib/content.ts`, check Kit's answers too.

## Notes

- Copy lives in `src/lib/content.ts`.
- Project images are in `public/work/`. NIDZO is a screenshot of the live site; the others are mockups with sample data.
- Light and dark themes; reduced-motion users get the finished layout without the long animations.
