import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import WorkStory from "@/components/work/WorkStory";
import { work } from "@/lib/content";

// Fully static, so an unknown slug answers with a real 404 instead of a streamed 200.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return work.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = work.find((w) => w.slug === slug);
  if (!item) return {};
  const title = `${item.title} — Kevin B`;
  const description = item.summary;
  const images = ["/opengraph-image"];
  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { title, description, type: "article", url: `/work/${slug}`, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** A project's story on its own page: the address the home page's overlay shares. */
export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const i = work.findIndex((w) => w.slug === slug);
  if (i < 0) notFound();
  const item = work[i];
  const next = work[(i + 1) % work.length];

  return (
    <div className="min-h-[100svh] bg-paper text-ink">
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-28 md:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink/70">
          {item.kicker} · {item.year}
        </p>
        <WorkStory item={item} as="h1" />
        <nav
          aria-label="Projects"
          className="mt-20 flex flex-wrap justify-between gap-6 border-t border-ink/15 pt-6 font-mono text-xs uppercase tracking-[0.14em]"
        >
          {/* A full load, so the home page's pinned scenes measure themselves afresh. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/#work" className="link-underline">
            ← All work
          </a>
          <Link href={`/work/${next.slug}`} className="link-underline">
            Next: {next.title} →
          </Link>
        </nav>
      </div>
    </div>
  );
}
