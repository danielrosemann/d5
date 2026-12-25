# d5 super-app API contract

Slice 1 (server-backed social core) and Slice 2 (server event log) are **Landed on `feature/slice-1-server`**. This file is the contract between `app/server.py` and `app/src/api.js`, plus the local run steps and the decisions for the slices that come later. The decision record and Slice 0 / Slice 1–2 implementation notes are in [docs/superapp-slices.md](superapp-slices.md).

No new dependencies are involved: `app/server.py` uses only the Python standard library and SQLite.

## Running locally

Build the app with Vite, then serve the build and the API from one Python process on port 3000:

```powershell
cd app
npm run build
python server.py
```

Open <http://localhost:3000>. `app/server.py` serves the built `app/dist` files, `app/segments`, and every `/api/...` endpoint.

For day-to-day work with live reload, run the Python server on port 3000 in one terminal and Vite dev on port 5173 in another:

```powershell
cd app
python server.py
```

```powershell
cd app
npm run dev
```

Open <http://localhost:5173>. The Vite dev server proxies requests starting with `/api` to `127.0.0.1:3000`, so the browser talks to the same API and uses the same session cookie in both setups. If you change `PORT` for the Python server, keep the Vite proxy target in sync.

## Environment variables

| Variable | Default | What it does |
| --- | --- | --- |
| `PORT` | `3000` | TCP port `app/server.py` listens on for both the built app and the API. |
| `D5_DB` | `app/data/d5.db` | Path to the SQLite database file. The default path is gitignored. |

## Endpoint contract

All API responses are JSON with `Cache-Control: no-store`. Authentication uses the `d5_session` cookie (`HttpOnly`, `SameSite=Lax`, `Path=/`, 30-day `Max-Age`; `Secure` is added when the server sees HTTPS). `app/src/api.js` sends `credentials: "same-origin"`. Register and login set the cookie; logout clears it, and the browser does not store a session token in JavaScript.

| Method | Path | Purpose | Body or query | Auth needed |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Check that the API is up (`{"ok": true, "service": "d5", "db": "sqlite"}`). | None | No |
| `POST` | `/api/auth/register` | Create an account with a PBKDF2 hash and start a session. | `{"name", "password", "handle"?, "color"?}` | No |
| `POST` | `/api/auth/login` | Verify the password and set `d5_session`. | `{"name", "password"}` | No |
| `POST` | `/api/auth/logout` | Delete the server session and clear the cookie. | None | No (clears cookie if present) |
| `GET` | `/api/me` | Return `{"user": ...}` for the signed-in user, or `{"user": null}`. | None | No |
| `PUT` | `/api/profile` | Update `name`, `handle`, or `color` and return `{"user": ...}`. | Fields to change | Yes |
| `GET` | `/api/social` | Return `{"following": [...], "followers": [...]}` (empty lists when signed out). | None | No |
| `POST` | `/api/follow` | Follow a user; returns `{"ok": true, "following": [...]}`. | `{"name"}` | Yes |
| `DELETE` | `/api/follow` | Unfollow a user; returns `{"ok": true, "following": [...]}`. | `{"name"}` in body or `?name=` in query | Yes |
| `GET` | `/api/feed` | Read the feed, newest first. | `scope=all\|following`, `limit=50` (max 100) | No; `following` uses the cookie if present |
| `POST` | `/api/posts` | Publish a post; returns `{"post": ...}`. | `{"text"}` | Yes |
| `POST` | `/api/posts/like` | Toggle a like on a post; returns `{"post": ...}`. | `{"id"}` | Yes |
| `POST` | `/api/posts/delete` | Delete one of your own posts; returns `{"ok": true}`. | `{"id"}` | Yes |
| `POST` | `/api/events` | Save one event in the shared log; returns `{"ok": true, "seq": N}`. | `{"id", "type", "source", "payload", "ts"}` | No (`actor` is the signed-in name or empty) |
| `GET` | `/api/events` | Read events newer than `since`, in ascending `seq` order. | `since=0`, `limit=200` (max 1000) | No |
| `GET` | `/api/stream` | Server-sent events (SSE) stream sending `event: change` when shared state changes. | None | No |

Errors use a non-2xx HTTP status and a JSON body such as `{"error": "invalid credentials"}`. Common cases are bad input (400), sign-in required (401), trying to delete someone else's post (403), a missing user or post (404), a wrong HTTP method for a known path (405), and a name or handle that is already taken (409).

The JSON examples below use the exact shapes implemented in `app/server.py` and read by `app/src/api.js`.

### Health

`GET /api/health` is the probe `api.js` uses to decide whether the server is reachable. It checks that `ok` is true and `service` is `"d5"`:

```json
{
  "ok": true,
  "service": "d5",
  "db": "sqlite"
}
```

### Register

Request: `POST /api/auth/register` (`handle` and `color` are optional)

```json
{
  "name": "alice",
  "password": "a long password only used for local testing",
  "handle": "alice"
}
```

Response (201) headers and body:

```text
Set-Cookie: d5_session=<random token>; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000
```

```json
{
  "user": {
    "id": 1,
    "name": "alice",
    "handle": "alice",
    "color": "#4f8ef7"
  }
}
```

The server derives and stores a PBKDF2-HMAC-SHA256 hash with 210,000 iterations and a random 16-byte salt per account. It never stores the plain password. Registering also starts a session and emits a `user_registered` event.

### Login

Request: `POST /api/auth/login`

```json
{
  "name": "alice",
  "password": "a long password only used for local testing"
}
```

Response (200) headers and body:

```text
Set-Cookie: d5_session=<random token>; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000
```

```json
{
  "user": {
    "id": 1,
    "name": "alice",
    "handle": "alice",
    "color": "#4f8ef7"
  }
}
```

A wrong name or password returns 401. `GET /api/me` returns the same `{"user": ...}` shape when the cookie is valid, or `{"user": null}` when it is not. `POST /api/auth/logout` returns `{"ok": true}` and sends a cookie header with `Max-Age=0` to clear the session.

### Feed

Request: `GET /api/feed?scope=all&limit=50` (the client also calls `scope=following`)

Response (200):

```json
{
  "posts": [
    {
      "id": "12",
      "author": "alice",
      "handle": "alice",
      "text": "Hello d5",
      "createdAt": "2026-12-24T12:00:00.000Z",
      "likes": 0,
      "reposts": 0,
      "replies": 0,
      "views": 0
    }
  ]
}
```

`scope=all` shows the public feed. `scope=following` narrows it to posts by accounts the signed-in user follows, or returns the public feed when there is no session. Post ids are strings in JSON. Online responses are cached under `d5:feed-server` and `d5:feed-server-following`.

### Posts

Publish a post with `POST /api/posts`:

```json
{
  "text": "Hello d5"
}
```

Response (201):

```json
{
  "post": {
    "id": "12",
    "author": "alice",
    "handle": "alice",
    "text": "Hello d5",
    "createdAt": "2026-12-24T12:00:00.000Z",
    "likes": 0,
    "reposts": 0,
    "replies": 0,
    "views": 0
  }
}
```

`POST /api/posts/like` sends `{"id": "12"}`, toggles the current user's like, and returns `{"post": {...}}` with the updated like count. `POST /api/posts/delete` sends `{"id": "12"}` and returns `{"ok": true}`. `POST /api/follow` and `DELETE /api/follow` send `{"name": "alice"}` and return `{"ok": true, "following": [...]}`.

### Events

Save an event with `POST /api/events`. The body matches the local `events.js` record:

```json
{
  "id": "1766550000000-abc123",
  "type": "feed_post",
  "source": "feed",
  "payload": {
    "id": "12",
    "text": "Hello d5"
  },
  "ts": 1766550000000
}
```

Response (201):

```json
{
  "ok": true,
  "seq": 1
}
```

Read new events with `GET /api/events?since=0&limit=200`, where `since` is the last `seq` the client saw:

```json
{
  "events": [
    {
      "seq": 1,
      "id": "1766550000000-abc123",
      "type": "feed_post",
      "source": "feed",
      "payload": {
        "id": "12",
        "text": "Hello d5"
      },
      "ts": 1766550000000,
      "actor": "alice"
    }
  ]
}
```

The client stores the highest `seq` in `d5:events-server-seq` and pulls only newer events on the next sync. Events written by the server itself (registration, login, profile updates, follow, post, like, delete) are stored in the same table with the acting user's name in `actor`.

### SSE stream

Request: `GET /api/stream`

The response uses `text/event-stream` and stays open. When shared state changes, the server sends a `change` event with a JSON payload; it also sends `: ping` comment lines to keep the connection alive:

```text
event: change
data: {"kind":"events"}

```

The `kind` field tells the client what changed, such as `events`, `feed`, or `social`. `app/src/App.jsx` subscribes through `apiStream(...)` and refreshes the feed, social state, and events. This is what makes `inbox.js`, `notifications.js`, `search.js`, `WhatHappened.jsx`, and cross-tool activity cards update across users and devices.

## Offline fallback rule

`app/src/api.js` is the single adapter between the app and these endpoints. Its rule is simple:

1. `checkApi()` probes `/api/health` once with a short timeout. If the server answers, `apiAvailable()` is true and the server is the source of truth.
2. When the server is available, `App.jsx` reads `d5:feed-server` and `d5:feed-server-following`, which `apiGetFeed` fills from `/api/feed`. When the server is not available, `getFeed()` reads the local `d5:feed` cache instead.
3. `events.js` posts new events to `/api/events` and pulls newer events with `GET /api/events?since=...`, merging them into the local `d5:events` log by event `id`. Local events stay in the log so offline views keep working.

`store.js` remains the only file that writes `localStorage`, and `identity.js` remains the only file that writes `sessionStorage`; `api.js` calls `store.js` instead of touching browser storage itself. Canonical keys stay `d5:<key>` as decided in Slice 0. Actions that need a server session, such as registering, logging in, following, liking, or publishing to the shared feed, cannot complete while offline; the fallback is for reading cached state and keeping local tools usable. Browser-only demo accounts created before this change are not copied to SQLite; register a server account when the API is running.

## Remaining slices (roadmap only)

Slices 3 to 6 are decisions for later work. Chats, the mini-app SDK, X OAuth, MFA, rate limiting, and microservices are **not** implemented in this branch.

| Slice | Plain-language goal | Key decision |
| --- | --- | --- |
| 3 — Chats and groups | Add shared chat rooms and direct messages after the feed works. | Reuse the Stream Studio chat and ClearCall room UI as clients, and add "share into chat" targets for tool results, instead of building a second messenger. |
| 4 — Mini-app platform | Let isolated segments act like mini-apps inside d5. | Add a manifest in `catalog.json` plus a `postMessage` bridge into the existing sandboxed iframe for `d5.identity`, `d5.share`, `d5.emit`, `d5.storage`, and `d5.wallet`. First-party tools call JS modules directly. |
| 5 — External services | Connect d5 to outside networks where that is realistic. | Add X OAuth login, share-to-X, and oEmbed links, and consider ActivityPub for the feed and Matrix for chat federation. Do not promise WeChat friend or timeline import: X API access is tier-limited and paid, and WeChat is closed and requires Chinese business verification without exposing a general social graph. |
| 6 — Trust and operations | Make the platform safe and operable for real users. | Add server-side MFA and credential storage, rate limits, moderation and reporting, end-to-end encryption for DMs, backups, and a lockfile with `npm ci` in CI/CD. Split into microservices only when one service becomes the bottleneck, so the current single SQLite service stays the smallest complete unit. |
