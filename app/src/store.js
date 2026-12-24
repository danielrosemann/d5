const PREFIX = "d5:";
const STREAM_PREFIX = "d5stream_";
const LEGACY_KEYS = [
  ["d5_fav", "fav"],
  ["d5_recent", "recent"],
  ["d5_feed", "feed"],
  ["d5-events", "events"],
  ["d5-trip-lang", "trip-lang"],
  ["d5-trip-checklist", "trip-checklist"],
  ["d5:catalog-cache-v1", "catalog-cache-v1"],
  ["d5:d5:orb-high", "orb-high"]
];
const PLAIN_TEXT_KEYS = new Set(["d5-trip-lang"]);
let migrated = false;

export function storeGet(key, fallback) {
  try {
    const v = localStorage.getItem(PREFIX + key);
    return v == null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}

export function storeSet(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function storeMigrateRawKey(fromRawKey, toKey, plainText = false) {
  try {
    if (localStorage.getItem(PREFIX + toKey) != null) return;
    const source = localStorage.getItem(fromRawKey);
    if (source == null) return;
    const value = plainText ? source : JSON.parse(source);
    storeSet(toKey, value);
    localStorage.removeItem(fromRawKey);
  } catch {}
}

export function migrateLegacyKeys() {
  if (migrated) return;
  migrated = true;
  for (const [from, to] of LEGACY_KEYS) {
    storeMigrateRawKey(from, to, PLAIN_TEXT_KEYS.has(from));
  }
  const keys = [];
  try {
    for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
  } catch {
    return;
  }
  for (const key of keys) {
    if (key && key.startsWith(STREAM_PREFIX)) {
      storeMigrateRawKey(key, "stream-" + key.slice(STREAM_PREFIX.length));
    }
  }
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}

migrateLegacyKeys();
