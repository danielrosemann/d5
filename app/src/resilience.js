import "./store.js";

export function ok(value) {
  return { ok: true, value };
}

export function err(code, message, cause) {
  return { ok: false, error: { code, message, cause } };
}

export async function fetchWithRetry(url, options = {}) {
  const {
    tries = 3,
    baseMs = 300,
    timeoutMs = 8000,
    fetchFn = fetch,
    wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  } = options;
  let lastError = err("NETWORK", "Request failed.");
  for (let attempt = 0; attempt < tries; attempt += 1) {
    if (attempt > 0) await wait(baseMs * 2 ** (attempt - 1));
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetchFn(url, { signal: ctrl.signal });
      if (res.ok) return ok(res);
      lastError = err("HTTP_" + res.status, "Request failed with status " + res.status);
      if (res.status >= 400 && res.status < 500 && res.status !== 429) break;
    } catch (e) {
      const timedOut = e && e.name === "AbortError";
      lastError = err(timedOut ? "TIMEOUT" : "NETWORK", timedOut ? "Request timed out." : String((e && e.message) || e), e);
    } finally {
      clearTimeout(timer);
    }
  }
  return lastError;
}

export function checkCatalogShape(entries) {
  if (!Array.isArray(entries) || entries.length === 0) {
    return err("SHAPE", "Catalog is empty or malformed.");
  }
  for (const entry of entries) {
    if (!entry || typeof entry !== "object" || typeof entry.slug !== "string" || !entry.slug || typeof entry.path !== "string" || !entry.path) {
      return err("SHAPE", "A catalog entry is missing its slug or path.");
    }
  }
  return ok(entries);
}

const CACHE_KEY = "catalog-cache-v1";
const CACHE_VERSION = 1;
const MAX_CACHE_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function readCachedCatalog(storage = localStorage, now = Date.now) {
  try {
    const raw = storage.getItem("d5:" + CACHE_KEY);
    if (raw == null) return err("MISS", "No cached catalog.");
    const envelope = JSON.parse(raw);
    const shape = envelope && checkCatalogShape(envelope.entries);
    if (!envelope || envelope.v !== CACHE_VERSION || !shape || !shape.ok) {
      return err("CORRUPT", "Cached catalog is unusable.");
    }
    const cachedAt = envelope.cachedAt;
    if (typeof cachedAt !== "number" || !Number.isFinite(cachedAt) || cachedAt > now() || now() - cachedAt > MAX_CACHE_AGE_MS) {
      return err("EXPIRED", "Cached catalog is too old.");
    }
    return ok({ entries: envelope.entries, cachedAt });
  } catch (e) {
    return err("CORRUPT", "Cached catalog could not be read.", e);
  }
}

export function writeCachedCatalog(entries, storage = localStorage, now = Date.now) {
  try {
    storage.setItem("d5:" + CACHE_KEY, JSON.stringify({ v: CACHE_VERSION, cachedAt: now(), entries }));
    return ok(true);
  } catch (e) {
    return err("UNAVAILABLE", "Storage is unavailable.", e);
  }
}

export async function loadCatalog(options = {}) {
  const {
    baseUrl = import.meta.env.BASE_URL,
    fetchFn = fetch,
    storage = localStorage,
    now = Date.now
  } = options;
  const cached = readCachedCatalog(storage, now);
  const fresh = await fetchWithRetry(baseUrl + "catalog.json", { fetchFn });
  let error = fresh.error || null;
  if (fresh.ok) {
    try {
      const parsed = await fresh.value.json();
      const checked = checkCatalogShape(parsed);
      if (checked.ok) {
        writeCachedCatalog(checked.value, storage, now);
        return { state: "ready", catalog: checked.value, cachedAt: null, error: null };
      }
      error = checked.error;
    } catch (e) {
      error = err("BAD_JSON", "Catalog data could not be read.", e);
    }
  }
  if (cached.ok) {
    return { state: "stale", catalog: cached.value.entries, cachedAt: cached.value.cachedAt, error };
  }
  return { state: "failed", catalog: [], cachedAt: null, error };
}
