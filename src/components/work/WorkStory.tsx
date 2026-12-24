import type { Work } from "@/lib/content";
import ProjectShot from "./ProjectShot";

/** A project's full story. Shared by the home page overlay and /work/[slug]. */
export default function WorkStory({ item, as: Heading, titleId }: { item: Work; as: "h1" | "h2"; titleId?: string }) {
  return (
    <div className="mt-12 grid gap-10 md:mt-20 md:grid-cols-[1.2fr_1fr] md:gap-16">
      <div className="min-w-0">
        {item.status && (
          <p data-in className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-accent-ink">
            ● {item.status}
          </p>
        )}
        <Heading
          id={titleId}
          data-in
          className="font-display text-[clamp(3rem,9vw,8.5rem)] font-black uppercase leading-[0.86] tracking-[-0.03em] [font-stretch:75%]"
        >
          {item.title}
        </Heading>
        <p data-in className="mt-8 max-w-[48ch] text-lg leading-relaxed text-ink/80 md:text-xl">
          {item.summary}
        </p>

        <ul className="mt-10 border-t border-ink/15">
          {item.points.map((p) => (
            <li key={p} data-in className="flex gap-4 border-b border-ink/15 py-4 text-base md:text-lg">
              <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 bg-accent" />
              {p}
            </li>
          ))}
        </ul>

        <div data-in className="mt-8 flex flex-wrap gap-2">
          {item.stack.map((s) => (
            <span key={s} className="rounded-full border border-ink/25 px-3 py-1 font-mono text-xs uppercase tracking-[0.1em]">
              {s}
            </span>
          ))}
        </div>

        {item.link && (
          <a
            data-in
            href={item.link.href}
            target="_blank"
            rel="noreferrer"
            className="btn btn-ink mt-10 inline-flex"
            data-cursor="Visit"
          >
            {item.link.label} <span aria-hidden>↗</span>
          </a>
        )}
      </div>

      <div data-in className="md:sticky md:top-24 md:self-start">
        <div className="keep-dark relative aspect-[16/11] w-full overflow-hidden rounded-sm bg-ink text-paper">
          <ProjectShot item={item} />
        </div>
        {/* Key to the numbered dots on the image. */}
        <ol className="mt-4 space-y-2 text-[15px]">
          {item.beats.map((b, k) => (
            <li key={b} className="flex gap-3">
              <span aria-hidden className="beat-num">
                {k + 1}
              </span>
              {b}
            </li>
          ))}
        </ol>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/70">
          {item.shot.kind === "live" ? "Screenshot of the live site" : "Mockup with sample data"}
        </p>
      </div>
    </div>
  );
}
