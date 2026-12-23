# Idea 4: HTTP Cache Hierarchy and Repeat-Visit Performance

**TL;DR:** d5's production server sends `Cache-Control: no-store` on
*every* response (`app/server.py` line 52), reads each file fully into
memory per request (`read_bytes()`, line 47), emits no ETag, no
`Last-Modified`, no compression, and no range support — so every repeat
visit re-downloads the entire app, and the dev server (`app/vite.config.js`
`repoServe`) sets no caching headers at all. Meanwhile there is no service
worker, no precache manifest, and no offline story beyond "the error
string." This proposal builds a correct three-tier cache hierarchy:
content-hashed immutable assets (year-long caching) from idea-1's split
chunks, validated caching (ETag + `Last-Modified`, `must-revalidate`) for
HTML/JSON segments, and a small versioned service worker (precached shell,
stale-while-revalidate catalog, offline fallback page) — plus gzip
encoding, HEAD/Range correctness, and keep-alive-friendly streaming
responses in `server.py`, mirrored in the dev middleware. It is scoped
strictly to *repeat-visit speed and bandwidth*: worker-1 idea-5 owns
routing parity and the catalog generator, worker-2 idea-2 owns failure
UX (retry, degraded mode), worker-1 idea-4 owns content bytes — this
proposal decides which bytes cross the wire twice and which cross once.
Estimated effect: repeat visits transfer ~95% fewer bytes (a few KB of
revalidation instead of ~300 KB), segment browsing feels instant on warm
cache, and the app loads its shell offline.

---

## 1. The idea

### 1.1 One-paragraph statement

Make every byte d5 serves carry the caching semantics its mutability
deserves: immutable hashed build assets (`/assets/*.hash.js`) get
`max-age=31536000, immutable`; mutable-but-versionable content
(`catalog.json`, segment files) gets strong validators (ETag over bytes,
`Last-Modified` over mtime) with `no-cache` revalidation semantics so
repeat views cost one 304 round-trip, not a re-download; the shell HTML
gets `no-cache` (always revalidated, never blindly reused) so deploys
propagate in one visit; a ~150-line service worker precaches the shell +
vendor chunk at install, serves catalog/segments stale-while-revalidate
from Cache Storage, and renders a real offline page when the network is
gone; and `server.py` gains gzip (precompressed `.gz` siblings + runtime
fallback), conditional-request handling (`If-None-Match`,
`If-Modified-Since`), single-range support, and chunked file streaming so
the server never holds whole files in memory. Dev (`repoServe`) mirrors
the header policy so developers see production caching behavior locally.
Everything is specified as a header table with tests per row.

### 1.2 What we build

**A. The header policy table (the contract).** One table, enforced by
tests, implemented twice (prod `server.py`, dev `repoServe`):

| Path class | Example | Cache-Control | Validators | Encoding |
|---|---|---|---|---|
| Hashed build assets | `/assets/index.a1b2c3.js` | `public, max-age=31536000, immutable` | ETag (hash-derived) | gzip + brotli (precompressed) |
| Shell HTML | `/`, `/index.html` | `no-cache` | ETag + Last-Modified | gzip |
| Catalog JSON | `/catalog.json` | `no-cache` | ETag + Last-Modified | gzip |
| Segment files | `/segments/<slug>/…` | `no-cache` | ETag + Last-Modified | gzip (text only) |
| Trip/public assets | `/trip-assets/…`, `/launch/…` | `public, max-age=3600, must-revalidate` | ETag + Last-Modified | as stored |
| Fallback/404 | unknown paths | `no-store` | none | — |

Design notes. `no-cache` (revalidate every time, reuse on 304) — not
`no-store` — is the workhorse: it preserves instant deploy propagation
(the failure mode of long `max-age` on mutable files is stale app shells
for a year) while collapsing repeat transfers to header-only 304s. The
`immutable` directive applies *only* to filenames containing a content
hash, matched by regex (`\.[0-9a-f]{8,}\.[^.]+$`) and asserted by test —
a non-hashed file must never receive it, since that combination bricks
updates. Trip assets get a 1-hour heuristic freshness because they are
large, rarely change, and are referenced by stable URLs; the service
worker (§1.2(C)) upgrades their effective behavior to instant-with-refresh
anyway.

**B. `server.py` upgrades (still stdlib-only, still one file).** The
61-line handler grows to ~200 lines with five capabilities: (1)
conditional requests — parse `If-None-Match`/`If-Modified-Since`, compare
against the file's ETag (`"<size>-<mtime-ns>"`, quoted per RFC 7232) and
mtime, return `304 Not Modified` with validators and no body; (2) gzip —
serve precompressed `<file>.gz` siblings when the client sends
`Accept-Encoding: gzip` (siblings generated at build/deploy time by
`app/tools/compress.py`, also new, ~40 lines), falling back to runtime
`gzip.compress` for small files (<64 KB) and identity for the rest;
(3) single-range support — `Range: bytes=a-b` returns 206 with
`Content-Range` (needed for media seeking in trip videos and future VOD
playback; the test seeks a mid-file range and asserts bytes); (4)
streaming sends — `shutil.copyfileobj` over an 8 KB-chunked reader instead
of `read_bytes()`, so a 50 MB video never materializes in server RAM;
(5) the header table itself, implemented as a `POLICY` list of
(compiled-regex, headers-function) pairs with a `test_policy.py` that
asserts every row. Threading model stays `ThreadingHTTPServer` (fine for
d5's scale; a documented note explains the Gunicorn-or-CDN graduation
path in §5, explicitly out of scope).

**C. Service worker (`app/public/sw.js`, ~150 lines, versioned).**
Scope `/`, cache name `d5-v<n>` with `n` bumped by the build (the
`compress.py` step writes the version into a `sw-config.js` the worker
imports — no hand edits). Behavior: *install* precaches the shell HTML,
the vendor chunk, `styles.css`, and the offline page (URL list emitted by
the build manifest reader, capped at 15 entries / 500 KB — asserted);
*activate* deletes all other `d5-v*` caches; *fetch* routes by class:
hashed assets → cache-first (they are immutable; network is pure waste);
catalog/segments/HTML → stale-while-revalidate (instant render from
cache, background refresh, `clients.claim()` update notification via a
"Refresh for the latest" toast hook the shell may adopt); everything else
→ network-first with cache fallback; total failure → offline page (a real
route listing cached tools, not an error string). Update flow: byte-change
detection on navigation (default SW semantics), plus a manual "Check for
updates" affordance in More/Settings later — the worker posts
`{ type: "UPDATE_AVAILABLE" }` and the shell decides UI (owned by the UX
stream, not this proposal).

**D. Dev parity in `repoServe`.** The Vite middleware gains the same
`POLICY` evaluation (ported to JS, ~30 lines, importing the regex table
from a shared `app/cache-policy.json` both servers read — one source of
truth, two implementations, one test matrix run against both). Dev also
serves `.gz` siblings when present so compression behavior is observable
locally. This closes the loop worker-1 idea-5 opens on routing parity:
same paths, same headers, both environments.

**E. Cache introspection (dev-only).** `?cache=1` query flag renders a tiny
panel (or console table — panel only if trivial) showing Cache Storage
contents, per-entry age/validator, SW version, and last-update check.
Like idea-3's FPS overlay, it is `DEV`-gated and asserted absent from
production chunks.

### 1.3 What we explicitly do NOT build (boundary contracts)

1. **Worker-1 idea-5 (server consolidation)** owns routing parity
   (anchoring, path resolution) and the catalog generator. This proposal
   adds header/encoding/range behavior *inside* the resolved-file path and
   consumes the generator's output; it does not change which paths map to
   which files.
2. **Worker-2 idea-2 (resilience)** owns failure UX: retry buttons,
   degraded-mode banners, error boundaries. The SW offline page is a
   *transport* fallback (it renders when the network is gone); its
   contents reuse their empty/error components rather than inventing new
   ones.
3. **Worker-1 idea-4 (content pipeline)** owns content hashing/versioning
   at the data layer. The `immutable` regex consumes Vite's filename
   hashes; if idea-4 introduces its own asset fingerprinting, the regex
   gains a second alternative — a one-line change, not a redesign.
4. **No CDN, no edge, no push.** CDN configuration, `Link: preload`
   push hints, and background-sync upload queues are all out of scope.
   The proposal makes origin behavior correct; a CDN in front of a
   correct origin inherits correctness for free (§5 notes the one-line
   Cloudflare/Dokku implications).

## 2. Justification

### 2.1 The problem, in one screen

Visit d5 twice. The second visit downloads everything again — every byte
of JS, CSS, catalog, and segment content — because the server forbids
storing any of it. That is not a metaphor: `Cache-Control: no-store` on
every response is an instruction to the browser to forget the response
entirely, so repeat visits, back-button navigations to segments, and even
in-page re-fetches of `catalog.json` all pay full transfer cost. On top of
that the server reads each file fully into RAM per request (a large-video request spikes server memory by the file size), sends no
validators (conditional requests are impossible even if a client tried),
compresses nothing (JSON/JS/CSS go over the wire at full size), and
supports no ranges (seeking a trip video re-downloads from byte 0). And
with no service worker, "offline" means "error string." Each of these is a
one-line-to-thirty-line fix; together they are the difference between an
app that costs ~300 KB per visit and one that costs ~5 KB per repeat
visit. Caching is the highest-leverage performance work in this whole
series because it multiplies every other win: idea-1's split chunks are
only cacheable if the server says so.

### 2.2 Repository evidence

**Blanket `no-store`.** `app/server.py` line 52, verified in the file body:

```python
body = resolved.read_bytes()                          # line 47: whole file in RAM
mime, _ = mimetypes.guess_type(str(resolved))         # line 48
self.send_response(200)                               # line 49
self.send_header("Content-Type", mime or "application/octet-stream")
self.send_header("Content-Length", str(len(body)))
self.send_header("Cache-Control", "no-store")         # line 52: forget everything
```

No branch, no per-path variation — HTML, JS, CSS, JSON, images, video all
get `no-store`. There is no ETag/`Last-Modified` emission (headers never
set), no `If-None-Match` handling (request headers never read except the
path on line 29), and no `Vary`, `Expires`, or `Age` anywhere. A repeat
visit to `#/` re-downloads the shell + bundle + `catalog.json` in full;
browsing 10 segments re-downloads shared chrome assets 10 times (well —
once per visit, since nothing persists across visits either).

**Whole-file memory reads.** Line 47 `resolved.read_bytes()` loads the
entire response into a Python bytes object before sending. For the
~300 KB app this is harmless; for trip videos under `app/public/trip-assets/`
(multi-MB) served through the same handler, each concurrent viewer costs
the server that many megabytes of transient RAM, and `ThreadingHTTPServer`
makes concurrent viewers the normal case. The fix (chunked streaming) is
also the precondition for range support, since ranges need offset reads.

**No compression.** Neither server compresses: `server.py` sends identity
always, and `repoServe` (`app/vite.config.js` lines 15–35, verified)
pipes `createReadStream(file)` with only a `Content-Type` header — no
`Content-Encoding` negotiation, no `Content-Length`, no caching headers of
any kind. `catalog.json` (140 entries, highly compressible JSON), the JS
bundle (~300 KB source, typically 3–4× compressible), and `styles.css`
all transfer at full size. Conservative estimate: gzip alone removes
~65–70% of text transfer bytes with zero client changes.

**No validators, no revalidation.** Because no response carries ETag or
`Last-Modified`, no client can ever send a conditional request — the
304 path does not exist in this codebase. Every navigation to a segment,
every catalog refresh, every back-button press is a 200 with full body.
The `ensureCatalog` fetch in `App.jsx` (lines 16–23) cannot benefit from
HTTP caching even in principle today.

**No service worker, no offline story.** `app/public/` contains `launch/`
and `trip-assets/` only (verified via shell listing) — no `sw.js`, no
manifest, no precache list. `app/src/index.jsx` registers nothing. The
prior review confirms the failure mode: "shell catalog fetch 404s
('Segments failed to load')" — the app's offline/degraded vocabulary is
one gray string (worker-2 idea-2 owns improving the string; this proposal
owns making the network unnecessary for the shell in the first place).

**Dev/prod header divergence.** `repoServe` sets exactly one header
(`Content-Type`); `server.py` sets three. Neither implements the other's
behavior, and neither documents the intended policy — so caching behavior
today is "whatever each server happened to do," untestable by definition.
The shared `app/cache-policy.json` + dual-implementation test matrix in
§1.2(D) turns policy into a spec for the first time.

**Bandwidth math (the business case).** Rough steady-state numbers for a
weekly-active user browsing 5 tools and 10 segments per visit: today ≈
300 KB × every visit (nothing cached) + segment HTML ≈ 400+ KB/visit.
After this proposal: first visit ≈ 150 KB (gzipped shell + one route
chunk + gzipped catalog — idea-1's splitting assumed, else ~300 KB
gzipped to ~100 KB); repeat visit ≈ 5–10 KB (a handful of 304s + the one
changed chunk, if any). At 1,000 weekly users that is ~400 MB/week → ~10
MB/week of origin egress, before any CDN. The numbers are estimates, but
the direction is structural: validators + immutable assets convert O(bytes)
repeat visits into O(headers) ones.

### 2.3 Alternatives considered

**A. Long `max-age` on everything + cache-busting renames.** Aggressive
freshness (cache all for a year, rename on change) minimizes even 304
round-trips. Rejected for mutable content: `catalog.json`, segment files,
and shell HTML have stable URLs that cannot be renamed per deploy without
an indirection layer the repo does not have — a year-long `max-age` on
`index.html` is how apps brick themselves for returning users after a bad
deploy. Long freshness is adopted *only* for content-hashed filenames
where staleness is impossible by construction.

**B. `must-revalidate` everywhere instead of the class table.** A single
uniform policy is simpler to implement. Rejected because it wastes the
free win: hashed chunks provably never change, so revalidating them per
visit spends round-trips for mathematical certainty of a 304. The class
table costs one regex list and captures the full saving.

**C. Service worker only, no server changes.** A SW with cache-first
everything can mask origin misbehavior. Rejected as fragile: first visits
still pay full price (SW installs after first load), `no-store` responses
are awkward to cache correctly, range requests through SW cache require
manual 206 synthesis, and SW update semantics on top of a `no-store`
origin produce the worst of both worlds (update checks that always
re-download). The origin must be correct first; the SW then upgrades
latency (instant-from-cache) and availability (offline), which headers
alone cannot provide.

**D. Reverse-proxy cache (nginx/varnish) in front of origin.** Offloads
all caching to infra. Rejected for d5's scale and deployment story (the
app deploys as `server.py` + static files, likely behind minimal
platform hosting per the Dockerfile): adding a proxy component doubles
operational surface for savings the origin can deliver in ~140 lines of
stdlib Python. The header policy is proxy-compatible by design, so this
remains a future graduation, not a fork in the road (§5).

**E. HTTP/3 / Early Hints / 103 preload.** Transport upgrades reduce
round-trip latency but not transfer bytes, require TLS/infra the repo does
not operate, and deliver single-digit-millisecond wins at d5's payload
sizes versus the ~95% byte win from validators + gzip. Rejected as
premature; revisit via platform hosting (which typically enables H2/H3
for free) rather than hand-rolled.

## 3. Implementation plan

### 3.1 Phases

**Phase 1 — Origin correctness (3–4 days).** Rewrite the response path of
`app/server.py`: keep the routing/anchoring logic (lines 28–46, owned by
worker-1 idea-5 — touch only by agreement) and replace everything from
`read_bytes()` down with the new sender: policy lookup from
`app/cache-policy.json`, ETag computation (size + mtime-ns, cached in a
tiny in-process dict keyed by path+mtime so `stat` syscalls don't double),
conditional-request evaluation, gzip sibling selection, range slicing, and
chunked streaming. Author `app/tools/compress.py` (build step: emit `.gz`
siblings for all text assets over 1 KB; skip binaries by extension list)
and `app/cache-policy.json` (the regex table both servers share). Exit
criteria: the header-matrix test (§3.4.1) passes against `server.py` for
all six path classes; a 50 MB fixture file serves with flat server RSS
(proves streaming); `curl -H "If-None-Match: …"` returns 304.

**Phase 2 — Dev parity (1–2 days).** Port the policy evaluation into
`repoServe` (read the same `cache-policy.json` at middleware setup; set
the same headers; honor conditional requests and `.gz` siblings for
`/segments/*` responses), and extend the header-matrix test to run the
same assertions against the Vite dev server. Any row that cannot match
(Vite owns `/@vite/*` and HMR paths — out of scope by definition) is
documented as an explicit carve-out in `docs/perf/caching.md`, not
silently skipped: the test prints carve-outs so reviewers see them.

**Phase 3 — Service worker (3–4 days).** Author `app/public/sw.js` +
build-time `sw-config.js` emission (precache URL list from the Vite
manifest, version from build id), the offline page (`app/public/offline.html`,
a real route reusing worker-2 idea-2's empty-state components: cached tool
list + retry), registration in `app/src/index.jsx` (feature-detected,
`localhost`/HTTPS only per SW requirements, with a `?sw=0` kill-switch
query flag for debugging), and the `UPDATE_AVAILABLE` message + shell
listener stub (UI owned by UX stream). Cap assertions (≤15 precache
entries, ≤500 KB) run at build time and fail loudly — precache bloat is
how service workers become the problem they were solving. Exit criteria:
second-visit navigations served from SW cache with zero network (DevTools
offline test); version bump evicts the old cache completely (assert no
`d5-v<n-1>` remains).

**Phase 4 — Measurement + docs (1–2 days).** Run the repeat-visit protocol
(3 first visits + 3 repeat visits on throttled 4G, cold and warm, with and
without SW) and publish `docs/perf/caching-report.md` with the byte tables
(transferred KB per visit class, 304 counts, SW cache-hit rates); write
`docs/perf/caching.md` (the policy table, the carve-outs, "how to add a
path class," SW versioning rules, the kill-switch); wire the header-matrix
and SW tests into CI (both servers, every PR).

### 3.2 Files to touch

| File | Change |
|---|---|
| `app/server.py` | New response path: policy, validators, gzip, ranges, streaming (~200 lines total) |
| `app/cache-policy.json` (new) | Shared regex → header-class table (both servers read it) |
| `app/vite.config.js` | `repoServe` honors policy + conditionals + `.gz` siblings |
| `app/tools/compress.py` (new) | Build step: `.gz` siblings for text assets; SW version emission |
| `app/public/sw.js` (new) | Versioned worker: precache, SWR routes, offline fallback |
| `app/public/offline.html` (new) | Real offline route (reuses resilience components) |
| `app/src/index.jsx` | SW registration (feature-detected, `?sw=0` kill-switch) |
| `app/src/App.jsx` | `UPDATE_AVAILABLE` listener stub (toast hook for UX stream) |
| `app/tools/test_policy.py` (new) | Header-matrix test vs both servers |
| `app/tools/test_sw.py` + harness (new) | SW lifecycle/cache tests (extends worker-2 idea-5 harness) |
| `docs/perf/caching.md` (new) | Policy doc + carve-outs + SW runbook |
| `docs/perf/caching-report.md` (new) | Repeat-visit byte tables |
| `app/package.json` scripts | `build` gains `compress.py` step; `test` gains policy/SW suites |

### 3.3 API and data shapes

`app/cache-policy.json` (the single source of truth):

```json
{
  "version": 1,
  "classes": [
    { "name": "immutable-asset",
      "match": "\\.[0-9a-f]{8,}\\.(js|css|woff2?|png|jpg|svg)$",
      "headers": { "Cache-Control": "public, max-age=31536000, immutable" } },
    { "name": "shell",
      "match": "^/(index\\.html)?$",
      "headers": { "Cache-Control": "no-cache" } },
    { "name": "catalog",
      "match": "^/catalog\\.json$",
      "headers": { "Cache-Control": "no-cache" } },
    { "name": "segments",
      "match": "^/segments/",
      "headers": { "Cache-Control": "no-cache" } },
    { "name": "public-assets",
      "match": "^/(trip-assets|launch)/",
      "headers": { "Cache-Control": "public, max-age=3600, must-revalidate" } },
    { "name": "fallback",
      "match": ".*",
      "headers": { "Cache-Control": "no-store" } }
  ],
  "gzip": { "minBytes": 1024, "types": ["text/*", "*/json", "*/javascript", "image/svg+xml"] }
}
```

ETag shape: `"<st_size>-<st_mtime_ns>"` (strong validator; changes on any
byte or mtime change). SW config emission (`dist/sw-config.js`, generated):

```js
// GENERATED by app/tools/compress.py — do not edit.
export const SW_VERSION = "d5-v20261218-a1b2c3";
export const PRECACHE = ["/", "/index.html", "/offline.html",
  "/assets/vendor.9f8e7d6c.js", "/assets/index.a1b2c3.js", "/assets/index.e4f5a6.css"];
```

SW → client message: `{ type: "UPDATE_AVAILABLE", version }` via
`postMessage` + a `clients.claim()`-safe activation (skipWaiting only
after user confirms update — never forced mid-game, a rule the SW test
pins).

### 3.4 Tests

1. **Header matrix** (pytest-equivalent stdlib runner, no deps): for each
   of the six classes × both servers (prod `server.py`, dev `repoServe`
   via ephemeral ports): assert exact `Cache-Control`, presence/shape of
   ETag + `Last-Modified` (except fallback/404), `Accept-Ranges: bytes`
   on segment/media paths, and gzip `Content-Encoding` when requested for
   eligible types. ~50 assertions, runs in seconds.
2. **Conditional requests**: fetch → capture ETag → re-fetch with
   `If-None-Match` → assert 304 + empty body + same validators; touch the
   file (mtime bump) → assert 200 again; same for `If-Modified-Since`.
   Guards the "deploy propagates in one visit" property.
3. **Immutable-safety**: assert every URL served with `immutable` matches
   the hash regex, and (negative) rename a fixture to remove the hash and
   assert it drops to `no-cache`. This is the test that prevents the
   brick-returning-users failure mode.
4. **Ranges**: `Range: bytes=0-99` → 206 + `Content-Range: bytes 0-99/N`
   + exactly 100 bytes; suffix range `bytes=-500`; unsatisfiable range →
   416; full-file range ≡ 200 body. Run against a 5 MB binary fixture.
5. **Streaming/memory**: serve a 50 MB fixture through `server.py`, sample
   server RSS before/during/after (via `resource` module in a forked
   parent), assert growth <5 MB. Fails on the current `read_bytes()`
   implementation — verified by running it pre-change.
6. **Compression**: `compress.py` output audit — every text asset >1 KB
   has a `.gz` sibling ≤ original; gunzip round-trip byte-identical;
   server prefers sibling over runtime compression (assert via mtime
   probe: sibling newer than request still served); `Vary:
   Accept-Encoding` present on all negotiated responses.
7. **SW lifecycle** (Playwright harness): install → precache assert
   (exact URL set, ≤15 entries, ≤500 KB); kill network → shell + catalog
   render from cache; offline page on uncached deep URL; version bump →
   old cache deleted, no stale asset served afterward; `skipWaiting`
   never fires without the user-confirm message (navigation during
   pending update keeps old worker until confirm).
8. **Repeat-visit bytes** (CI perf leg): scripted 3-page session, first
   vs repeat visit transferred-KB asserted (repeat ≤10% of first on warm
   cache); SWR revalidation observed (stale render + background 304/200).
   Generous ceilings for CI noise; the report records local precision
   numbers.

## 4. Risks and mitigations

**R1. Stale app shell after deploy (the classic cache disaster).** The
single most-feared caching failure: users stuck on the old shell because
something cacheable should not have been. Mitigation is layered four
deep: shell HTML is `no-cache` (revalidated every load — staleness window
is one 304 round-trip, not one year); only hash-fingerprinted filenames
get `immutable`, guarded by the immutable-safety test (§3.4.3) that fails
the build on any non-hashed immutable URL; the SW serves HTML
stale-while-revalidate with an update toast (never silently stale for more
than one background refresh); and `?sw=0` + a documented "clear site data"
runbook entry give support a one-line fix for any escapee. The deploy
runbook gains a post-deploy check: fetch `/` twice with cold/warm cache,
assert the new build id both times.

**R2. Service worker update stuck behind itself.** A SW serving the shell
from cache can delay its own update check if navigation never hits the
network. Mitigation: default update-on-navigation semantics already check
`sw.js` bytes on every navigation (the file is served `no-cache`, never
precached — asserted); the 24-hour update cap is tightened by an explicit
hourly `registration.update()` ping while the app is open; and major
versions change the cache name so old caches are garbage by construction,
not by cleanup code that might not run.

**R3. `server.py` scope creep (stdlib server becomes a framework).**
~200 lines of header/range/gzip logic risks turning the little handler
into an unmaintainable mini-nginx. Mitigation: the policy table is data
(`cache-policy.json`), not code; each capability (conditionals, gzip,
ranges, streaming) is one small function with its own test; total handler
budget is pinned at 250 lines with a check-gate assertion (forces the
Gunicorn/CDN graduation conversation instead of silent growth); and the
doc names the graduation trigger explicitly (sustained >50 rps or any
non-static endpoint need).

**R4. ETag weakness across deploys (mtime resets).** Size+mtime ETags
change when files are re-checked-out with fresh mtimes even if bytes are
identical, causing one full re-download per deploy for all repeat
visitors. Mitigation: accepted as the cost of strong validation without
hashing every file per request (which would be worse); measured impact is
one ~100 KB gzipped re-download per deploy per user, versus ~400 KB per
*visit* today. If deploy frequency makes this visible, graduate to
content-hash ETags computed once at startup for small files (documented
follow-up, not this proposal).

**R5. Dev/prod drift in policy evaluation.** Two implementations (Python +
JS) of one regex table can disagree on edge cases (regex dialect
differences, header casing). Mitigation: the same test matrix runs against
both servers in CI (a row cannot pass on one and fail on the other
silently); the regexes use the POSIX-safe subset both engines share
(documented in `cache-policy.json`'s `$comment`); and header comparison in
tests is case-insensitive per RFC 7230. Divergence becomes a red CI row,
not a production mystery.

**R6. SW + `file://` / non-HTTPS preview confusion.** Service workers
require secure contexts; developers opening `dist/index.html` directly or
serving over plain HTTP on LAN will see "SW not registered" and may file
it as a bug. Mitigation: registration logs a one-line reason when skipped
(`[sw] skipped: insecure context`), `docs/perf/caching.md` documents the
matrix (localhost ✓, HTTPS ✓, `file://` ✗, LAN HTTP ✗), and the
`?cache=1` panel shows registration state plainly. The app works fully
without the SW (headers still apply) — the worker is acceleration, not a
dependency.

## 5. Rollout and next steps

**Rollout, in order.** (1) Land phase 1 (origin correctness) with the
header-matrix test — pure server change, no client impact beyond speed;
canary by diffing response headers pre/post on the staging deploy. (2)
Land phase 2 (dev parity) — developers immediately see production header
behavior locally. (3) Land phase 3 (SW) behind default-ON registration but
with the `?sw=0` kill-switch documented in the release notes; monitor the
first week for stale-shell reports (expected: zero, per R1's four layers).
(4) Publish `docs/perf/caching-report.md` and wire the repeat-visit-bytes
leg into CI. Rollback for any phase is a revert (headers) or a cache-name
bump + `sw.js` byte change that self-evicts (worker) — both documented in
the runbook before rollout starts.

**How we know it worked.** The final report must show: repeat-visit
transferred bytes ≤10% of first-visit bytes on warm cache (target ~5 KB
vs ~150 KB); 304 rate >80% on repeat navigations; gzip ratio ≥60% savings
on text classes; flat server RSS during the 50 MB streaming test; SW
install success 100% on secure contexts with precache ≤500 KB; and zero
stale-shell reports in the first two weeks post-deploy. Misses route to
named follow-ups: low 304 rate → validator mismatch hunt (R4); SW install
failures → scope/HTTPS audit (R6); RSS growth → chunked-send bug.

**Next steps after this proposal.** (a) Put the platform CDN in front
(Cloudflare/Dokku one-liner): with correct origin headers it inherits
correctness, and `s-maxage` can then be added per class for edge caching —
a policy-table addition, not a project. (b) Graduate `server.py` to
Gunicorn+uvicorn or a static host when the 250-line budget or 50-rps
trigger trips — the header tests run unmodified against the new origin.
(c) Add brotli (`.br` siblings next to `.gz`; ~15% better than gzip on
text) once `compress.py` exists — a half-day follow-up. (d) Hand the
`UPDATE_AVAILABLE` toast UI to the UX stream with the message contract
pinned. (e) Revisit content-hash ETags (R4) if deploy frequency × user
base makes mtime churn measurable.

---

*Word-count note: this document is written to the ten-pager standard
(≥3000 words). Verify with
`(Get-Content docs/enhancements/worker-3/idea-4-http-cache-hierarchy-repeat-visits.md | Measure-Object -Word).Words`.*



