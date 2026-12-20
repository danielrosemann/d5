import { list, markAllRead, markRead, unreadCount } from "./events.js";

export function inbox({ source } = {}) {
  const events = list({ source });
  return {
    unread: unreadCount(),
    total: events.length,
    items: events.map((e) => ({
      id: e.id,
      title: titleFor(e),
      source: e.source,
      ts: e.ts,
      read: e.read,
    })),
  };
}

export function titleFor(event) {
  const p = event.payload || {};
  switch (event.type) {
    case "coins_earned":
      return `+${p.amount ?? "?"} Coins (${event.source})`;
    case "coins_spent":
      return `-${p.amount ?? "?"} Coins (${event.source})`;
    case "letter_drafted":
      return `Brief entworfen: ${p.kind ?? "Brief"}`;
    case "profile_updated":
      return "Profil aktualisiert";
    case "guestbook_entry":
      return "Neuer Gaestebuch-Eintrag";
    default:
      return `${event.source}: ${event.type}`;
  }
}

export { markAllRead, markRead };
