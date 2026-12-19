import Image from "next/image";
import type { Work } from "@/lib/content";

/*
 * A project's screen with three numbered callouts, one per story beat.
 * Callouts carry data-beat="0|1|2" so the reel timeline lights them up in
 * step with the copy; without JS they are simply all visible.
 */
export default function ProjectShot({ item, priority = false }: { item: Work; priority?: boolean }) {
  return (
    <div className="absolute inset-0">
      <Image
        src={item.shot.src}
        alt={item.shot.alt}
        fill
        sizes="(min-width: 900px) 58vw, 100vw"
        priority={priority}
        className="object-cover"
      />
      {item.shot.spots.map(([x, y], k) => (
        <span
          key={k}
          data-beat={k}
          aria-hidden
          className={`shot-spot ${x > 60 ? "shot-spot-left" : ""}`}
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <span className="shot-dot">{k + 1}</span>
          <span className="shot-label">{item.beats[k]}</span>
        </span>
      ))}
    </div>
  );
}
