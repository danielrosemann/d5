# Shared State: Launcher wird App

"A launcher becomes an app when the services start sharing state, not
when they're in the same shell. One identity, one inbox, one
notification stream, one search across everything. Then the dashboard
isn't opening services, it's telling you what happened. Without that
it's just a start menu with better fonts." (Daniel, 2026-12-20)

## Phase 1: Ereignis-Kern

`app/src/events.js`: append-only Event-Log in localStorage, max 1000.
`emit(type, source, payload)`, `list`, `markRead`, `unreadCount`,
`subscribe`. Module emittieren statt nur lokal zu speichern.

Naechste Phasen: Inbox, Notification-Stream, Suche, Dashboard erzaehlt.
