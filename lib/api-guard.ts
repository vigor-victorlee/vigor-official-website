// Shared anti-abuse guards for the public lead APIs (/api/book, /api/contact).

const ALLOWED_HOSTS = new Set([
  "thevigor.co",
  "www.thevigor.co",
  "vigordigital.org",
  "www.vigordigital.org",
  "localhost",
  "127.0.0.1",
]);

// thevigor.co is Cloudflare-proxied in front of Vercel: Vercel overwrites
// x-forwarded-for with Cloudflare's egress IP, so the true client IP is in
// cf-connecting-ip. x-real-ip is set by the platform (not client-spoofable)
// and covers direct hits; the XFF tail is a last resort. "unknown" only
// happens in bare local dev, where all requests share one bucket.
export function getClientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ||
    "unknown"
  );
}

function getProxyIp(request: Request): string {
  return request.headers.get("x-real-ip") || "unknown";
}

// Browsers send Origin on cross- and same-origin POSTs; reject anything that
// names a foreign site. A missing Origin is allowed (non-browser clients are
// handled by the rate limit instead).
export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const { hostname } = new URL(origin);
    return ALLOWED_HOSTS.has(hostname) || hostname.endsWith(".vercel.app");
  } catch {
    return false;
  }
}

type Window = { count: number; resetAt: number };
const buckets = new Map<string, Window>();

// Fixed-window in-memory limiter. Per serverless instance, so it resets on
// cold start — good enough to stop burst abuse of the email relay.
function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 1000) {
    for (const [k, w] of buckets) {
      if (w.resetAt <= now) buckets.delete(k);
    }
  }
  const w = buckets.get(key);
  if (!w || w.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  w.count += 1;
  return w.count <= limit;
}

// Two buckets: fine-grained per client IP, plus a coarse cap keyed on the
// platform-set IP. The coarse cap holds even when an attacker bypasses
// Cloudflare and rotates forged cf-connecting-ip headers per request.
export function limitRequest(
  request: Request,
  scope: string,
  limit: number,
  windowMs: number,
): boolean {
  const fine = rateLimit(`${scope}:${getClientIp(request)}`, limit, windowMs);
  const coarse = rateLimit(`${scope}-proxy:${getProxyIp(request)}`, limit * 5, windowMs);
  return fine && coarse;
}
