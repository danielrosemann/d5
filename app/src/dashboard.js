import { inbox } from "./inbox.js";

export function whatHappened({ limit = 10 } = {}) {
  const box = inbox();
  if (!box.total) {
    return {
      headline: "Noch nichts passiert.",
      unread: 0,
      items: [],
      hint: "Sobald Segmente Ereignisse teilen, erzaehlt das Dashboard hier, was war.",
    };
  }
  return {
    headline: box.unread
      ? `${box.unread} neue Ereignisse seit deinem letzten Blick.`
      : "Alles gelesen. Das war zuletzt:",
    unread: box.unread,
    items: box.items.slice(0, limit),
  };
}
