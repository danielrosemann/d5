import { storeGet, storeSet } from "./store.js";

let available = false;
let probed = false;
let probe = null;

export function apiAvailable() {
  return available;
}

export async function checkApi() {
  if (probed && available) return true;
  if (probe) return probe;
  probed = true;
  probe = (async () => {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 1200) : null;
    try {
      const init = { credentials: "same-origin", cache: "no-store" };
      if (controller) init.signal = controller.signal;
      const response = await fetch("/api/health", init);
      if (!response.ok) return false;
      const data = await response.json();
      available = !!data && data.ok === true && data.service === "d5";
      return available;
    } catch {
      available = false;
      return false;
    } finally {
      if (timer) clearTimeout(timer);
      if (!available) probed = false;
      probe = null;
    }
  })();
  return probe;
}

export async function apiFetch(path, options = {}) {
  storeSet("api-error", "");
  const init = { ...options, credentials: "same-origin" };
  if (init.body !== undefined && typeof init.body !== "string") {
    init.body = JSON.stringify(init.body);
  }
  const headers = { ...(init.headers || {}) };
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  init.headers = headers;
  try {
    const response = await fetch(path, init);
    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        return null;
      }
    }
    if (!response.ok) {
      const message = data && typeof data.error === "string" ? data.error : "Request failed (" + response.status + ")";
      storeSet("api-error", message);
      return null;
    }
    return data;
  } catch {
    available = false;
    probed = false;
    return null;
  }
}

export async function apiUser() {
  const data = await apiFetch("/api/me");
  return data && data.user ? data.user : null;
}

export async function apiRegister(name, password, handle) {
  const body = { name, password };
  if (handle) body.handle = handle;
  const data = await apiFetch("/api/auth/register", { method: "POST", body });
  return data && data.user ? data.user : null;
}

export async function apiLogin(name, password) {
  const data = await apiFetch("/api/auth/login", { method: "POST", body: { name, password } });
  return data && data.user ? data.user : null;
}

export async function apiLogout() {
  const data = await apiFetch("/api/auth/logout", { method: "POST" });
  return !!data && data.ok === true;
}

export async function apiSaveProfile(patch) {
  const data = await apiFetch("/api/profile", { method: "PUT", body: patch });
  return data && data.user ? data.user : null;
}

export async function apiSocial() {
  const data = await apiFetch("/api/social");
  if (!data || !Array.isArray(data.following) || !Array.isArray(data.followers)) return null;
  return { following: data.following, followers: data.followers };
}

export async function apiFollow(name) {
  return apiFetch("/api/follow", { method: "POST", body: { name } });
}

export async function apiUnfollow(name) {
  return apiFetch("/api/follow", { method: "DELETE", body: { name } });
}

export async function apiGetFeed(scope = "all") {
  const data = await apiFetch("/api/feed?scope=" + encodeURIComponent(scope) + "&limit=50");
  if (!data || !Array.isArray(data.posts)) return null;
  if (scope === "all") storeSet("feed-server", data.posts.slice(0, 50));
  return data.posts;
}

export async function apiCreatePost(text) {
  const data = await apiFetch("/api/posts", { method: "POST", body: { text } });
  return data && data.post ? data.post : null;
}

export async function apiLikePost(id) {
  const data = await apiFetch("/api/posts/like", { method: "POST", body: { id } });
  return data && data.post ? data.post : null;
}

export async function apiDeletePost(id) {
  const data = await apiFetch("/api/posts/delete", { method: "POST", body: { id } });
  return !!data && data.ok === true;
}

export async function apiPostEvent(event) {
  const body = {
    id: event.id,
    type: event.type,
    source: event.source,
    payload: event.payload || {},
    ts: event.ts
  };
  return apiFetch("/api/events", { method: "POST", body });
}

export async function apiGetEvents(since = 0) {
  const data = await apiFetch("/api/events?since=" + encodeURIComponent(since) + "&limit=200");
  if (!data || !Array.isArray(data.events)) return null;
  const lastSeq = Number(storeGet("events-server-seq", 0)) || 0;
  let maxSeq = lastSeq;
  for (const event of data.events) {
    if (typeof event.seq === "number" && event.seq > maxSeq) maxSeq = event.seq;
  }
  if (maxSeq > lastSeq) storeSet("events-server-seq", maxSeq);
  return data.events;
}

export function apiStream(onChange) {
  if (typeof EventSource === "undefined") return () => {};
  const stream = new EventSource("/api/stream");
  const handler = (message) => {
    try {
      const data = JSON.parse(message.data);
      if (data && typeof onChange === "function") onChange(data);
    } catch {}
  };
  stream.addEventListener("change", handler);
  return () => {
    stream.removeEventListener("change", handler);
    stream.close();
  };
}

checkApi();
