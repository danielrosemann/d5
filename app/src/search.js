import { list } from "./events.js";
import { titleFor } from "./inbox.js";

function score(query, text) {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 60;
  let qi = 0;
  for (const ch of t) if (ch === q[qi]) qi += 1;
  return qi === q.length ? 30 : 0;
}

export function search(query, { catalog = [], limit = 20 } = {}) {
  if (!query.trim()) return [];
  const results = [];
  for (const item of catalog) {
    const s = score(query, `${item.name} ${item.category || ""}`);
    if (s) results.push({ kind: "segment", title: item.name, score: s, item });
  }
  for (const event of list()) {
    const title = titleFor(event);
    const s = score(query, `${title} ${event.source} ${event.type}`);
    if (s) results.push({ kind: "event", title, score: s, item: event });
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
