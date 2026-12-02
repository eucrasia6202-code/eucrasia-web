/**
 * Client-side rate limiter to prevent excessive Supabase requests.
 * Protects against accidental abuse (spam refresh, bug loops) and reduces load.
 * Note: Real DDoS protection requires server-side (Supabase Edge Functions, Cloudflare).
 */

const MAX_REQUESTS_PER_MINUTE = 60;
const WINDOW_MS = 60_000;

const requests = [];
let blockedUntil = 0;

export function checkRateLimit() {
  const now = Date.now();

  if (now < blockedUntil) {
    throw new Error("Too many requests. Please wait a moment before refreshing.");
  }

  const windowStart = now - WINDOW_MS;
  const recent = requests.filter((t) => t > windowStart);

  if (recent.length >= MAX_REQUESTS_PER_MINUTE) {
    blockedUntil = now + 30_000; // Block for 30 seconds
    throw new Error("Rate limit exceeded. Please wait 30 seconds.");
  }

  requests.push(now);
  if (requests.length > MAX_REQUESTS_PER_MINUTE * 2) {
    requests.splice(0, requests.length - MAX_REQUESTS_PER_MINUTE);
  }
}

export function wrapWithRateLimit(fetchFn) {
  return async (...args) => {
    checkRateLimit();
    return fetchFn(...args);
  };
}
