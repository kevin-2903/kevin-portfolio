/*
 * A small in-memory limiter. Each server instance counts on its own and
 * forgets on restart, so this only softens bursts. The firm limits are a
 * Vercel Firewall rule on /api/chat and an AI Gateway budget (see README).
 */

type Window = { count: number; resetAt: number };
const windows = new Map<string, Window>();

function hit(key: string, limit: number, ms: number) {
  const now = Date.now();
  const w = windows.get(key);
  if (!w || w.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + ms });
    return true;
  }
  w.count += 1;
  return w.count <= limit;
}

/** False when this visitor, or everyone together, has asked too much. */
export function allowQuestion(visitor: string) {
  if (windows.size > 5000) {
    const now = Date.now();
    for (const [key, w] of windows) if (w.resetAt <= now) windows.delete(key);
  }
  return (
    hit(`minute:${visitor}`, 6, 60_000) &&
    hit(`day:${visitor}`, 40, 86_400_000) &&
    hit("everyone", 400, 86_400_000)
  );
}
