/* Shared localStorage helpers (mirrors store in archive/app-static/apps.js etc.). */
export function storeGet(key, fallback) {
  try {
    const v = localStorage.getItem("d5:" + key);
    return v == null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}
export function storeSet(key, value) {
  try {
    localStorage.setItem("d5:" + key, JSON.stringify(value));
  } catch {
    /* storage unavailable — silent like the original */
  }
}
export function storeMigrateRawKey(fromRawKey, toKey) {
  try {
    if (localStorage.getItem("d5:" + toKey) != null) return;
    const source = localStorage.getItem(fromRawKey);
    if (source == null) return;
    localStorage.setItem("d5:" + toKey, source);
    localStorage.removeItem(fromRawKey);
  } catch {}
}
export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}
