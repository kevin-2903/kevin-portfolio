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

## Kit, the chatbot

Kit answers questions about Kevin through `/api/chat`, using a Claude model on
[Vercel AI Gateway](https://vercel.com/docs/ai-gateway). It only knows what is in
`src/lib/agent.ts`, which is built from `src/lib/content.ts`.

- **On Vercel** there is no key to set: the deployment signs in by itself. The
  account needs AI Gateway credit.
- **Locally**, run `vercel link` and `vercel env pull .env.local` (the token lasts
  12 hours). Without it the chat still opens and points to the right section.
- **Model:** `anthropic/claude-opus-5.6`. Set `CHAT_MODEL` to use another, for
  example `anthropic/claude-haiku-5.5`, which costs much less.
- **Limits:** questions are capped in length and number. The in-memory limiter is
  best effort, so also add a Vercel Firewall rate limit on the path `/api/chat`
  and a project budget in AI Gateway, and leave auto-reload off.

## Notes

- Copy lives in `src/lib/content.ts`.
- Project images are in `public/work/`. NIDZO is a screenshot of the live site; the others are mockups with sample data.
- Light and dark themes; reduced-motion users get the finished layout without the long animations.
