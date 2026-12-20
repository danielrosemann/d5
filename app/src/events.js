const KEY = "d5-events";
const MAX = 1000;
const listeners = new Set();

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

function save(events) {
  try {
    localStorage.setItem(KEY, JSON.stringify(events.slice(-MAX)));
  } catch {}
}

export function emit(type, source, payload = {}) {
  const event = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    source,
    payload,
    ts: Date.now(),
    read: false,
  };
  const events = load();
  events.push(event);
  save(events);
  for (const fn of listeners) fn(event);
  return event;
}

export function list({ source, type, unreadOnly } = {}) {
  return load()
    .filter((e) => !source || e.source === source)
    .filter((e) => !type || e.type === type)
    .filter((e) => !unreadOnly || !e.read)
    .reverse();
}

export function markRead(id) {
  const events = load();
  const event = events.find((e) => e.id === id);
  if (event) event.read = true;
  save(events);
}

export function markAllRead() {
  const events = load();
  for (const e of events) e.read = true;
  save(events);
}

export function unreadCount() {
  return load().filter((e) => !e.read).length;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
