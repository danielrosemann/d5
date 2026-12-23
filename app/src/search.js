import { list } from "./events.js";
import { titleFor } from "./inbox.js";
import { storeGet } from "./store.js";

function score(query, text) {
  const q = query.toLowerCase();
  const t = String(text || "").toLowerCase();
  if (!t) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 60;
  let qi = 0;
  for (const ch of t) if (ch === q[qi]) qi += 1;
  return qi === q.length ? 30 : 0;
}

function push(results, query, item) {
  const s = score(query, item.text);
  if (s > 0) results.push({ ...item, score: s });
}

export function search(query, { catalog = [], limit = 20 } = {}) {
  if (!String(query || "").trim()) return [];
  const results = [];

  for (const item of catalog) {
    push(results, query, {
      kind: "segment",
      title: item.name,
      text: `${item.name} ${item.category || ""} ${item.stack || ""} ${item.slug || ""}`,
      item,
    });
  }

  for (const post of storeGet("feed", [])) {
    push(results, query, {
      kind: "post",
      title: String(post.text || "").slice(0, 60),
      text: `${post.text || ""}`,
      item: post,
    });
  }

  for (const entry of storeGet("guestbook", [])) {
    push(results, query, {
      kind: "guestbook",
      title: `${entry.name || "Guest"}: ${String(entry.message || "").slice(0, 50)}`,
      text: `${entry.name || ""} ${entry.message || ""}`,
      item: entry,
    });
  }

  for (const convo of storeGet("gbdms", [])) {
    const last = (convo.msgs || [])[convo.msgs.length - 1];
    const lastText = last ? (last.text || (last.audio ? "voice message" : "")) : "";
    push(results, query, {
      kind: "dm",
      title: `DM: ${convo.name || "Chat"}`,
      text: `${convo.name || ""} ${lastText}`,
      item: convo,
    });
  }

  for (const event of list()) {
    const title = titleFor(event);
    push(results, query, {
      kind: "event",
      title,
      text: `${title} ${event.source || ""} ${event.type || ""}`,
      item: event,
    });
  }

  const seen = new Set();
  return results
    .sort((a, b) => b.score - a.score)
    .filter((r) => {
      const key = r.kind + ":" + r.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
}
