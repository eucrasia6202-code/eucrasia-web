import { checkRateLimit } from "./rateLimiter";

/**
 * Request coalescing: prevents duplicate in-flight requests.
 * Includes rate limiting (60 req/min) to protect from abuse.
 */
const requestCache = new Map();

export async function fetchWithCoalescing(key, fetchFn) {
  if (requestCache.has(key)) {
    return requestCache.get(key);
  }

  const promise = (async () => {
    checkRateLimit();
    return fetchFn();
  })()
    .finally(() => requestCache.delete(key));

  requestCache.set(key, promise);
  return promise;
}

/**
 * TTL cache: memory (5 min) + localStorage (30 min).
 * Stale-while-revalidate: return cached immediately, fetch fresh in background.
 */
const cache = new Map();
const TTL_MS = 5 * 60 * 1000; // 5 minutes in-memory
const STORAGE_PREFIX = "eucrasia_cache_";
const STORAGE_TTL_MS = 30 * 60 * 1000; // 30 minutes in localStorage

function getStorageKey(key) {
  return `${STORAGE_PREFIX}${key.replace(/:/g, "_")}`;
}

export function getCachedData(key) {
  const memEntry = cache.get(key);
  if (memEntry && Date.now() - memEntry.timestamp <= TTL_MS) {
    return memEntry.data;
  }
  if (memEntry) cache.delete(key);

  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(getStorageKey(key));
      if (!raw) return null;
      const { data, timestamp } = JSON.parse(raw);
      if (Date.now() - timestamp <= STORAGE_TTL_MS) {
        cache.set(key, { data, timestamp: Date.now() });
        return data;
      }
      window.localStorage.removeItem(getStorageKey(key));
    } catch {
      return null;
    }
  }

  return null;
}

export function setCachedData(key, data) {
  const entry = { data, timestamp: Date.now() };
  cache.set(key, entry);

  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const toStore = JSON.stringify(entry);
      if (toStore.length < 2_000_000) {
        window.localStorage.setItem(getStorageKey(key), toStore);
      }
    } catch {
      // Quota exceeded
    }
  }
}

/**
 * Stale-while-revalidate: return cached immediately, fetch fresh in background.
 * Optional onRevalidate(fresh) callback to update UI when fresh data arrives.
 */
export async function getWithSWR(key, fetchFn, onRevalidate) {
  const cached = getCachedData(key);
  if (cached) {
    fetchFn()
      .then((fresh) => {
        if (fresh !== undefined && fresh !== null) {
          setCachedData(key, fresh);
          onRevalidate?.(fresh);
        }
      })
      .catch(() => {});
    return cached;
  }

  const fresh = await fetchFn();
  setCachedData(key, fresh);
  return fresh;
}

function getKeysToInvalidate(keyOrPrefix) {
  if (!keyOrPrefix) return [...cache.keys()];
  if (typeof keyOrPrefix === "string" && keyOrPrefix.endsWith(":")) {
    return [...cache.keys()].filter((k) => k.startsWith(keyOrPrefix));
  }
  if (typeof keyOrPrefix === "string" && keyOrPrefix.endsWith("*")) {
    const prefix = keyOrPrefix.slice(0, -1);
    return [...cache.keys()].filter((k) => k.startsWith(prefix));
  }
  return [keyOrPrefix];
}

export function invalidateCache(keyOrPrefix) {
  const keysToDelete = getKeysToInvalidate(keyOrPrefix);

  if (!keyOrPrefix) {
    cache.clear();
  } else {
    keysToDelete.forEach((k) => cache.delete(k));
  }

  if (typeof window !== "undefined" && window.localStorage) {
    keysToDelete.forEach((k) => window.localStorage.removeItem(getStorageKey(k)));
    if (!keyOrPrefix || (typeof keyOrPrefix === "string" && (keyOrPrefix.endsWith(":") || keyOrPrefix.endsWith("*")))) {
      const base = !keyOrPrefix ? "" : keyOrPrefix.replace(/:|\*$/g, "_");
      const storagePrefix = !keyOrPrefix ? STORAGE_PREFIX : getStorageKey(base);
      for (let i = window.localStorage.length - 1; i >= 0; i--) {
        const k = window.localStorage.key(i);
        if (k?.startsWith(storagePrefix)) window.localStorage.removeItem(k);
      }
    }
  }
}
