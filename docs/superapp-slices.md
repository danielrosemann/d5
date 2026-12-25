# d5 — Super-app slices: decision log

## Prompts that started this work

- "how would you bring this app to a real superapp with connected services like x or wechat?"
- "implement all slides. document all decisions in markdown. push everything to the same or multiple branches on github."
- "good please spin up a few sub agents to implement the rest of the slices"

"Slides" means the seven slices from the previous answer (Slice 0 to Slice 6).

## Scope decision

All seven slices cannot be finished and committed in one session without leaving stubs. Per `AGENTS.md` rule 9, this session lands Slice 0 completely and records the decisions for the remaining slices here. Nothing here is a placeholder or a "wired up later" component: every item marked **Landed** is fully implemented, and every item marked **Not landed** is a documented decision, not partial code.

No new dependencies were added. Nothing was built, tested, or run on this machine (`AGENTS.md` rule 2); verification was by reading code and tracing every call site.

## What was already on `main` before this session

Checking the actual code changed several assumptions from the earlier architecture answer:

- Login Demo already uses WebCrypto PBKDF2 with 210,000 iterations and a random 16-byte salt per account (`app/src/tools/Apps.jsx:848`). What was weak was the session value: a plain username in `sessionStorage`.
- Embedded segments already use `sandbox="allow-scripts"` without `allow-same-origin` (`app/src/App.jsx:553`).
- Tool views are already lazy-loaded, `app/server.py` already streams files with path containment and cache rules, and `app/tools/check.py` is a real consistency gate.
- `app/src/` already has shared `events.js`, `identity.js`, `inbox.js`, `search.js`, `dashboard.js`, `notifications.js`, `economy.js`, `wiring.js`, `wormhole.js`, and most tools already use `storeGet`/`storeSet` with the `d5:` prefix.

So Slice 0 was narrowed to the real remaining foundation work: finish the one storage namespace, finish the one session contract, and fix the identity import bug.

## Decision log

| Slice | Decision | Why | Status |
| --- | --- | --- | --- |
| 0 — Foundation | One `d5:` localStorage namespace with automatic one-time migration of all legacy keys; one verified session contract shared by Signin and Stream Studio. Keep PBKDF2 hashes, keep iframe sandbox. | Everything later rests on identity and shared state. Four conventions (`d5:`, `d5_*`, `d5-*`, `d5stream_*`) make cross-service references unreliable. | **Landed** |
| 1 — Twitter for d5 | Add a stdlib Python + SQLite API to `app/server.py` for accounts, profiles, follow graph, posts, and SSE realtime; swap `storeGet`/`storeSet` and `identity.js` to an API adapter with localStorage offline cache. | Matches `README.MD:14` (build the social network first). Keeping the store API unchanged means callers do not move. Needs a hosting decision from `docs/phase5-plan.md:5`. | **Landed on `feature/slice-1-server`** |
| 2 — Server event log | Mirror `events.js` on the server so `inbox.js`, `notifications.js`, `search.js`, `WhatHappened.jsx`, and cross-tool activity cards work across users and devices. | `wiring.js` already emits typed events from economy, letters, guestbook, and feed. Moving the event log server-side is what turns 61 tools into connected services. | **Landed on `feature/slice-1-server`** |
| 3 — Chats and groups | Server-backed rooms and DMs; reuse Stream Studio chat and ClearCall room UI as clients; add "share into chat" targets for tool results. | Follows `README.MD:14` (chats and groups come after the feed). Reuses existing UI instead of starting a second messenger. | Not landed |
| 4 — Mini-app platform | A manifest in `catalog.json` plus a `postMessage` bridge into the sandboxed iframe: `d5.identity`, `d5.share`, `d5.emit`, `d5.storage`, `d5.wallet`. First-party tools call JS modules directly. | WeChat's mini-program model works because isolated apps share login, sharing, and payments through one contract. The iframe sandbox for this already exists. | Not landed |
| 5 — External services | Add X OAuth login, share-to-X, and oEmbed links; consider ActivityPub for the feed/follow graph and Matrix for chat federation. Do not promise WeChat friend or timeline import. | X API access is tier-limited and paid; WeChat is a closed ecosystem whose Official Account and Mini Program APIs require Chinese business verification and do not expose a general social graph to third parties. Building the same capabilities inside d5 is achievable; importing WeChat's graph is not. | Not landed |
| 6 — Trust and operations | Server-side MFA and credential storage, rate limits, moderation and reporting, E2EE for DMs, backups, lockfile and `npm ci` in CI/CD. Split into microservices only when one service becomes the bottleneck. | `README.MD:3` asks for clear microservices, but one SQLite-backed service is the smallest complete unit that can ship Slice 1 safely. | Not landed |

## Slice 0 — implementation record

### One storage contract

`app/src/store.js` is now the only file in `app/src/` that touches `localStorage`. All reads and writes use the `d5:` prefix through `storeGet(key, fallback)` and `storeSet(key, value)`. `storeSet` now returns `true` on success and `false` on failure so callers such as Stream Studio can react to a full store.

`migrateLegacyKeys()` runs once when `store.js` is first imported, before any feature reads state. It moves legacy values without overwriting an existing canonical key, parses JSON values, skips corrupt values (leaving the raw key untouched), and removes the old key after a successful copy. `storeMigrateRawKey` gained an optional `plainText` flag for legacy keys that stored a plain string.

Legacy keys migrated:

| Legacy key | Canonical key (`d5:` + key) | Reader |
| --- | --- | --- |
| `d5_fav` | `fav` | `App.jsx` |
| `d5_recent` | `recent` | `App.jsx` |
| `d5_feed` | `feed` | `App.jsx`, `Apps.jsx`, `search.js` |
| `d5-events` | `events` | `events.js` |
| `d5-trip-lang` | `trip-lang` (plain text) | `trip-data.js`, `Trip.jsx` |
| `d5-trip-checklist` | `trip-checklist` | `Trip.jsx` |
| `d5:catalog-cache-v1` | `catalog-cache-v1` (was double-prefixed) | `resilience.js` |
| `d5:d5:orb-high` | `orb-high` (was double-prefixed) | `Games.jsx` |
| `d5stream_<name>` | `stream-<name>` (all 21 Stream Studio keys) | `Stream.jsx` |

Canonical key names stay `d5:<key>` rather than introducing a `d5:v1:` prefix. Reason: 61 native tools already read and write `d5:<key>`, so a prefix bump would force a rewrite of every tool for no user-facing gain. `docs/enhancements/worker-1/idea-2-unified-storage-state-layer.md` proposed `d5:v1:`; that proposal is explicitly not adopted here.

### One session contract

`app/src/identity.js` is now the only file in `app/src/` that touches `sessionStorage`. It exports `sessionName()`, `signInSession(name)`, and `signOutSession()`.

On a successful PBKDF2 login, `signInSession` creates a per-install random secret in `d5:session-secret`, derives a token from that secret plus the account name and its stored PBKDF2 hash, and stores `{ name, token }` in `sessionStorage["d5:session-v2"]`. `sessionName()` verifies the token against the registered account before returning a name. A legacy `d5:session` plain username is accepted once only if it matches a registered account, then upgraded and removed.

Both Signin (`app/src/tools/Apps.jsx`) and Stream Studio (`app/src/tools/Stream.jsx`) now use `sessionName()` instead of reading `sessionStorage` directly, so the signed-in user is consistent across both views.

Honest limit: this stops casual session forgery by setting a raw username, but it is still client-side demo auth. Anyone with full browser storage and devtools access can read the secret and recreate a token. Real authentication requires the server in Slice 1. The Signin UI states this plainly.

### Bug fixed on the way

`ViewSignin` called `setIdentity(...)` without importing it (`app/src/tools/Apps.jsx:906` on `main`), which would throw on a successful login. The function is now imported in the same statement as the other identity helpers.

### Files changed

- `app/src/store.js` — one namespace, migration, boolean `storeSet`, `esc`.
- `app/src/identity.js` — shared profile plus session helpers.
- `app/src/App.jsx` — removed local legacy-key migration now owned by `store.js`.
- `app/src/events.js` — event log through `storeGet`/`storeSet`.
- `app/src/trip-data.js`, `app/src/tools/Trip.jsx` — Trip language and checklist through the store.
- `app/src/resilience.js` — fixed double-prefixed catalog cache key.
- `app/src/tools/Games.jsx` — removed local Orb high-score migration now owned by `store.js`.
- `app/src/tools/Stream.jsx` — `stream-` namespace, shared session name.
- `app/src/tools/Apps.jsx` — shared session, missing `setIdentity` import fixed.
- `docs/SHELL.md`, `docs/phase5-plan.md`, `docs/superapp-slices.md` — documentation.

## Slice 1 and 2 — implementation record

These two slices landed on `feature/slice-1-server`. The full endpoint contract, JSON examples, and local run instructions live in [docs/superapp-api.md](superapp-api.md). Nothing here changes the Slice 0 decisions: canonical keys stay `d5:`, `store.js` stays the only localStorage owner, and `identity.js` stays the only sessionStorage owner. Existing browser-only demo accounts are not copied to the server; users register a server account once.

### What the server stores

`app/server.py` grows from a static file server into a single stdlib Python + SQLite service with no new dependencies. The database lives at `app/data/d5.db`, or wherever the `D5_DB` environment variable points; that file is gitignored. Six tables hold the shared state:

| Table | What it holds |
| --- | --- |
| `users` | Account name, PBKDF2 password hash and salt, handle, profile fields. |
| `sessions` | Random session tokens tied to a user. |
| `follows` | Who follows whom. |
| `posts` | Feed posts and their authors. |
| `post_likes` | Which user liked which post. |
| `events` | The shared activity log mirrored from `events.js`. |

The server also keeps serving the built `app/dist` files and `app/segments`, so one process serves both the app and the API.

### How login and the cookie work

Registration and login use PBKDF2-HMAC-SHA256 with 210,000 iterations and a random salt per account, matching the iteration count already used in the browser demo. On a successful login the server creates a session row and sends a `d5_session` cookie marked `HttpOnly` and `SameSite=Lax`. `HttpOnly` means page JavaScript cannot read the token, so a script on the page cannot steal it; `SameSite=Lax` limits when the browser sends it on cross-site requests. `GET /api/me` uses the cookie to answer who is signed in, and `POST /api/auth/logout` deletes the session row and clears the cookie. The browser no longer decides whether a session is valid.

### How the client falls back offline

`app/src/api.js` is the adapter that talks to `/api`. When the server answers normally, the shared feed, profile, and social data come from SQLite and the `d5_session` cookie. When the server cannot be reached, the adapter falls back to the browser's `d5:` localStorage cache through `store.js`, so the app still opens and existing local data stays usable offline. Reads that succeed online refresh that cache. `store.js` remains the sole localStorage owner and `identity.js` the sole sessionStorage owner; the adapter does not write to either directly. The `storeGet`/`storeSet` signature stays unchanged so the existing feed and profile callers do not need a rewrite.

### How events are shared

`app/src/events.js` now mirrors events to the server with `POST /api/events` and pulls the server history with `GET /api/events`. Whenever server state changes, `/api/stream` sends an SSE `event: change` notification so open tabs refresh without a page reload. That lets `inbox.js`, `notifications.js`, `search.js`, `WhatHappened.jsx`, and cross-tool activity cards see events from other users and other devices instead of only the current browser. Local event caching through `store.js` is kept so the same views still work when offline, and pending local events sync back when the server returns.

### What is still local-only

The 61 tools keep their own `d5:` localStorage state: preferences, game high scores, the trip checklist, Stream Studio settings, and local tool histories. Emitting an event shares the activity notice; it does not move every tool's private state onto the server. Profile and feed caches also remain in the browser for offline fallback. Server-backed chat rooms, mini-app storage, and cross-service wallet state belong to later slices, not this branch.

### Honest security limits

This is real server-backed login, not a finished production security system. There is no MFA, no rate limiting on login or posting, no end-to-end encryption, and no moderation or reporting yet — those are Slice 6. Sessions travel in a cookie over plain HTTP in local development, so this is not ready to expose on the public internet without HTTPS, backups, and the rest of Slice 6. Everything is one SQLite-backed service; splitting into microservices is deferred until one part becomes the bottleneck.
