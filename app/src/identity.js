import { storeGet, storeSet } from "./store.js";

const SESSION_KEY = "d5:session-v2";
const SECRET_KEY = "session-secret";

export function getIdentity() {
  return storeGet("identity", { name: "d5niel", handle: "@d5_iel", color: "#1d9bf0", createdAt: null });
}

export function setIdentity(patch) {
  const next = { ...getIdentity(), ...patch };
  if (!next.createdAt) next.createdAt = new Date().toISOString();
  storeSet("identity", next);
  return next;
}

function tokenFor(name, hash) {
  const secret = storeGet(SECRET_KEY, "");
  if (!secret) return "";
  const text = secret + ":" + name + ":" + hash;
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(36);
}

export function signInSession(name) {
  const entry = storeGet("users", {})[name];
  if (!entry || !entry.hash) return false;
  let secret = storeGet(SECRET_KEY, "");
  if (!secret) {
    if (typeof crypto === "undefined" || !crypto.getRandomValues) return false;
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    let text = "";
    for (let i = 0; i < bytes.length; i++) text += String.fromCharCode(bytes[i]);
    secret = btoa(text);
    storeSet(SECRET_KEY, secret);
  }
  const token = tokenFor(name, entry.hash);
  if (!token) return false;
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ name, token }));
    sessionStorage.removeItem("d5:session");
    return true;
  } catch {
    return false;
  }
}

export function sessionName() {
  let raw = null;
  try {
    raw = sessionStorage.getItem(SESSION_KEY);
  } catch {
    return "";
  }
  if (!raw) {
    let legacy = null;
    try {
      legacy = sessionStorage.getItem("d5:session");
    } catch {
      return "";
    }
    if (legacy && storeGet("users", {})[legacy] && signInSession(legacy)) return legacy;
    return "";
  }
  let saved = null;
  try {
    saved = JSON.parse(raw);
  } catch {
    return "";
  }
  if (!saved || typeof saved.name !== "string" || typeof saved.token !== "string") return "";
  const entry = storeGet("users", {})[saved.name];
  if (!entry || !entry.hash) return "";
  return saved.token === tokenFor(saved.name, entry.hash) ? saved.name : "";
}

export function signOutSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem("d5:session");
  } catch {}
}
