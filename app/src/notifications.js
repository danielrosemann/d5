import { subscribe } from "./events.js";
import { titleFor } from "./inbox.js";

const IMPORTANT = new Set(["letter_drafted", "guestbook_entry", "deadline_missed"]);

export function shouldToast(event, now = new Date()) {
  const hour = now.getHours();
  if (hour >= 22 || hour < 7) return false;
  return IMPORTANT.has(event.type);
}

export function startNotifications(onToast) {
  return subscribe((event) => {
    if (shouldToast(event)) onToast({ title: titleFor(event), event });
  });
}
