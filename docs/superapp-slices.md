# d5 — Super-app slices: decision log

## Prompts that started this work

- "how would you bring this app to a real superapp with connected services like x or wechat?"
- "implement all slides. document all decisions in markdown. push everything to the same or multiple branches on github."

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
| 1 — Twitter for d5 | Add a stdlib Python + SQLite API to `app/server.py` for accounts, profiles, follow graph, posts, and SSE realtime; swap `storeGet`/`storeSet` and `identity.js` to an API adapter with localStorage offline cache. | Matches `README.MD:14` (build the social network first). Keeping the store API unchanged means callers do not move. Needs a hosting decision from `docs/phase5-plan.md:5`. | Not landed |
| 2 — Server event log | Mirror `events.js` on the server so `inbox.js`, `notifications.js`, `search.js`, `WhatHappened.jsx`, and cross-tool activity cards work across users and devices. | `wiring.js` already emits typed events from economy, letters, guestbook, and feed. Moving the event log server-side is what turns 61 tools into connected services. | Not landed |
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
