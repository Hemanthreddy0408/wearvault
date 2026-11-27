/**
 * Sliding-window limiter held in process memory.
 * Fine for a single Node server. On serverless / multi-instance hosting each instance keeps its
 * own counters, so the database-backed per-mobile limit in enquiry-service is the real backstop;
 * swap this for Upstash/Redis if you need a hard global limit.
 */
const hits = new Map<string, number[]>();
let lastSweep = 0;

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()) {
  if (now - lastSweep > 60_000) {
    lastSweep = now;
    for (const [k, v] of hits) if (v.every((t) => now - t > 3_600_000)) hits.delete(k);
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false as const, retryAfter: Math.max(1, Math.ceil((windowMs - (now - recent[0])) / 1000)) };
  }
  recent.push(now);
  hits.set(key, recent);
  return { ok: true as const, retryAfter: 0 };
}

export const resetRateLimits = () => hits.clear();

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}
