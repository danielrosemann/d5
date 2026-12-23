# Idea 5: Quota-Aware Client Storage with IndexedDB for Large Data

**TL;DR:** d5 persists everything in `localStorage`: tiny preferences,
feed posts, chat logs, quiz answers — and multi-megabyte base64 video
blobs. The evidence that this has already broken is checked into the
repo: `Stream.jsx` line 156 shows users *"VOD zu groß für localStorage
(… MB) — verworfen"* (recording discarded), line 163 reports
*"Speicher voll — VOD verworfen"* (quota hit, recording discarded), and
`saveVod` pays 33% base64 overhead plus a synchronous multi-MB JSON
`stringify` on the main thread for every save. Meanwhile `store.js`
silently swallows *all* write failures (line 13–15: `catch {}`), so every
other tool loses data without telling anyone. This proposal introduces a
quota-aware two-tier storage layer: `localStorage` keeps small synchronous
state (preferences, recents, drafts) behind an explicit size budget and
loud failure reporting, while large/binary/blob data (VODs, clips,
recordings, future attachments) moves to IndexedDB with streaming Blob
storage (no base64), per-store quotas, LRU eviction with user-visible
accounting, and a one-time migration that moves existing data without loss.
It is scoped strictly to *capacity, durability, and performance of
client-side persistence*: worker-1 idea-2 owns the unified storage *API*
(key conventions, module shape), worker-2 idea-2 owns *failure UX* —
this proposal owns where bytes live, how much may live there, what happens
when the disk is full, and never blocking the main thread on megabytes
again. Estimated effect: VODs up to hundreds of MB persist instead of
being discarded at 8 MB; main-thread save jank disappears; every write
failure becomes a diagnosable event instead of a silent `catch {}`; and
storage usage is visible in-app instead of discoverable only via DevTools.

---

## 1. The idea

### 1.1 One-paragraph statement

Split client persistence into two tiers with a contract between them:
Tier 1 (`localStorage`, synchronous, ≤400 KB total budget) holds
small structured state — preferences, favorites, recents, drafts,
transition counts — accessed through the worker-1 idea-2 unified API with
added size accounting and quota-error surfacing; Tier 2 (IndexedDB,
asynchronous, Blob-native, budgeted per store with LRU eviction) holds
everything large or binary — VOD recordings, clips, chat-export archives,
future attachments — accessed through a small promise-based `idb.js`
module with exactly four operations (`put`, `get`, `delete`, `list`) plus
`usage()` accounting; a `storage.js` facade routes each dataset to its
tier by a checked-in routing table, enforces budgets, runs LRU eviction
with user notification, migrates legacy `d5stream_vods` base64 entries to
Blobs on first run, and exposes a `?storage=1` inspector plus a settings
"Storage" panel showing per-dataset bytes with per-dataset Clear actions.
No tool touches `localStorage` or IndexedDB directly after migration —
the tripwire from idea-2's family gains a `direct-storage-access` rule to
keep it that way.

### 1.2 What we build

**A. Tier 1: budgeted synchronous store (`app/src/storage/tier1.js`).**
A thin wrapper over `localStorage` (or over worker-1 idea-2's unified
module if it landed — §3.1 defines the adapter) adding three behaviors
today's `store.js` lacks: (1) *size accounting* — every `set` records the
key's serialized byte length in a `d5:__sizes` sidecar map (itself
capped: 500 entries, then stop tracking newcomers rather than growing
forever); (2) *budget enforcement* — total budget 400 KB (well under the
~5 MB localStorage limit, leaving headroom for the SW cache and other
origins sharing the pool); writes that would exceed the budget throw a
`QuotaError` with the key, bytes, and top-5 largest keys attached —
never silent; (3) *failure taxonomy* — `set` distinguishes `quota`
(eviction candidate exists → run LRU, retry once, else throw),
`unavailable` (private mode / disabled storage → in-memory overlay so the
session still works, flagged in the inspector), and `corrupt` (parse
failure on read → quarantine the raw value to `d5:__quarantine:<key>`,
return fallback, report once). The in-memory overlay is the graceful
backbone: the app never crashes for lack of storage, it just stops
persisting — visibly.

**B. Tier 2: IndexedDB blob store (`app/src/storage/idb.js`, ~230 lines,
zero dependencies, promise-based, no ORM).** One database `d5` (versioned,
`onupgradeneeded` creates object stores; version bumps are migration
scripts, reviewed like schema changes), three initial stores:

```js
// stores: { name, keyPath, budget, eviction }
"vods"    // keyPath "id", budget 300 MB, LRU by lastPlayed
"clips"   // keyPath "id", budget 100 MB, LRU by created
"exports" // keyPath "id", budget 50 MB,  LRU by created
```

Values store native `Blob`s (video/webm as recorded — zero base64
overhead, zero FileReader round-trip) plus small metadata
`{ id, title, ts, dur, size, mime, markers, lastPlayed }`. The module API
is deliberately minimal:

```js
idb.put("vods", { id, blob, …meta }) -> Promise<{ evicted: […] }>
idb.get("vods", id)                  -> Promise<{ blob, …meta } | null>
idb.delete("vods", id)               -> Promise<void>
idb.list("vods", { limit, cursor })  -> Promise<{ items: [meta…], endCursor, hasMore }>
idb.usage()                          -> Promise<{ used, quota, stores: { vods: { used, count } } }>
```

`put` enforces the per-store budget *before* writing: if `size + used >
budget`, it evicts LRU victims (never the item being written, never items
flagged `pinned`) until the write fits or no victims remain — in which
case it throws `QuotaError` naming the store, the item size, and the
victims it refused to evict (pinned) so the UI can offer "unpin or delete"
instead of a dead end. `usage()` merges `navigator.storage.estimate()`
(origin quota) with per-store accounting so the settings panel shows both
"VODs: 120/300 MB" and "Origin: 180 MB of ~1 GB." All IndexedDB access is
async behind this facade — no tool ever sees `IDBRequest`/`onblocked`.

**C. Routing facade (`app/src/storage/storage.js`).** The only module
tools import. A checked-in routing table maps dataset → tier + store +
codec:

```js
export const ROUTES = {
  "fav":        { tier: 1, codec: "json" },
  "recent":     { tier: 1, codec: "json" },
  "feed":       { tier: 1, codec: "json", cap: 50 },
  "streamfollows": { tier: 1, codec: "json" },
  "vods":       { tier: 2, store: "vods", codec: "blob" },
  "clips":      { tier: 2, store: "clips", codec: "blob" },
  // … every d5:_*/d5stream_* key accounted for; the gate fails on unrouted keys
};
```

Facade API: `storage.get(key)`, `storage.set(key, value)` (sync for tier
1, async-passthrough documented per route — the signature is honest:
tier-2 routes return promises and the table marks them `async: true` so
callers `await`), `storage.remove(key)`, `storage.usage()`,
`storage.clearDataset(key)` (settings-panel action). Unrouted keys throw
in dev and warn in prod — the routing table is closed by design, forcing
new datasets through a reviewable one-line addition instead of another
ad-hoc `localStorage.setItem` in a view file.

**D. Migration (`app/src/storage/migrate.js`, runs once, idempotent).**
On first boot with the new layer: reads legacy keys (`d5stream_vods` with
base64 data-URLs, `d5stream_clips`, raw `d5_*` keys), converts data-URLs
back to Blobs (`fetch(dataUrl).then(r => r.blob())` — chunked, with a
progress callback so a 5 MB conversion doesn't look hung), writes through
the facade (so budgets/eviction apply to migrated data too), verifies
(count + byte-sum match), then deletes legacy keys and sets
`d5:__migrated: 2`. Failure semantics: migration never deletes sources
until verification passes; on any error it aborts, keeps legacy keys, sets
`d5:__migrated: failed:<reason>`, and the app falls back to legacy reads
for that dataset (read path tries facade → legacy, write path uses facade
only after success). A `?migrate=retry` flag re-runs after failure.

**E. Visibility: inspector + settings panel.** `?storage=1` renders the
dev inspector (per-dataset bytes, tier, route; origin estimate; quarantine
contents; migration state; "simulate quota" button that caps Tier 1 at
1 KB to exercise eviction paths in tests and manual QA). The user-facing
Settings → Storage section (small, plain — owned jointly with the UX
stream, which designs it; this proposal specifies the data contract)
shows per-dataset usage bars with Clear buttons and the pinned-VOD concept
("keep this recording forever" exempts from LRU).

### 1.3 What we explicitly do NOT build (boundary contracts)

1. **Worker-1 idea-2 (unified storage API)** owns key naming, module
   shape, and the `d5:` prefix discipline. This proposal's Tier 1 wraps
   their API (or `store.js` if they haven't landed — adapter in §3.1);
   it does not rename a single key or invent a fourth prefix.
2. **Worker-2 idea-2 (resilience)** owns user-facing failure copy and
   retry/degraded patterns. This proposal throws typed errors
   (`QuotaError`, `UnavailableError`, `CorruptError`) with structured
   fields; their components render them. The "Speicher voll" string gets
   replaced by their design, fed by this proposal's error fields.
3. **Worker-1 idea-4 (content pipeline)** owns bundled content bytes
   (quiz banks, trip data). Those are read-only assets, not persisted
   user data — they never enter either storage tier (except idea-4's own
   loader cache if any, which is their budget line, not this proposal's).
4. **No cloud sync, no export service, no encryption.** Cross-device sync,
   server-side backup, and at-rest encryption of stored data are all out
   of scope. The `exports` store exists so users can download archives
   (client-side Blob → download link, already the web's simplest backup);
   e2e-encrypted sync is a future proposal with a threat model this one
   does not attempt.

## 2. Justification

### 2.1 The problem, in one screen

Record a 10 MB stream highlight in Stream Studio. The app throws it away
and tells you so — in German, mid-English-UI — because `localStorage`
cannot hold it. Record five 1.5 MB clips: each save freezes the main
thread for a perceptible beat (synchronous base64 + JSON over megabytes),
and the sixth save may silently fail because `storeSet`'s `catch {}`
swallows the `QuotaExceededError` without a whisper. These are not edge
cases; they are the predictable collision between an app that records
media and a persistence layer designed for preference strings.
`localStorage` is synchronous (blocks rendering), tiny (~5 MB shared with
every same-origin datum including the future service-worker cache),
string-only (binary pays 33% base64 tax plus encode/decode CPU), and
failure-silent in d5's wrappers. Every dataset in the app shares one
failure mode — "silently stop persisting" — and the largest dataset has
already hit the wall in production code paths. The fix is not "raise the
8 MB cap" (the cap exists because localStorage cannot do better); it is
putting each dataset on infrastructure fit for its size and shape.

### 2.2 Repository evidence

**The 8 MB discard wall.** `app/src/tools/Stream.jsx` lines 153–167,
verified in the file body:

```js
function saveVod(blob, title, durSec, markers) {
  if (!blob || !blob.size) { setOut("Leere Aufnahme, nichts gespeichert."); return; }
  if (blob.size > 8000000) {
    setOut("VOD zu groß für localStorage (" + Math.round(blob.size / 1048576) + " MB) — verworfen.");
    return;   // the user's recording is destroyed here
  }
  const fr = new FileReader();
  fr.onload = () => {
    const v = vods();
    v.unshift({ id: sid(), title, ts: Date.now(), dur: durSec || 0, src: String(fr.result), markers: markers || [] });
    if (!ssave("vods", v.slice(0, 10))) setOut("Speicher voll — VOD verworfen.");
    else { setOut("VOD gespeichert."); bump(); }
  };
  fr.readAsDataURL(blob);   // base64: +33% bytes, main-thread encode
}
```

Four distinct costs in 15 lines: (1) hard discard above 8,000,000 bytes —
a few minutes of webcam footage; (2) base64 data-URLs inflate every kept
byte by 33% and force binary through string machinery; (3) `ssave("vods",
v.slice(0, 10))` re-serializes *all 10 kept VODs* (up to ~10 MB of JSON)
synchronously on every save — main-thread jank proportional to total
stored media, not to the new recording; (4) the 10-VOD cap is a
write-side guillotine with no LRU (oldest-by-position dies even if
re-watched daily) and no user recourse (no "keep" flag, no export-before-
delete, no usage display). Also note `Stream.jsx` lines 5–11: the third
storage convention (`d5stream_` prefix + bespoke `sload`/`ssave`) with a
boolean-returning save — the only writer in the repo that even *detects*
failure, and its reward is displaying "Speicher voll."

**Silent failure everywhere else.** `app/src/store.js` lines 10–16:

```js
export function storeSet(key, value) {
  try {
    localStorage.setItem("d5:" + key, JSON.stringify(value));
  } catch {
    /* storage unavailable — silent like the original */
  }
}
```

"Silent like the original" is honest about provenance and wrong as
policy: quota errors, private-mode errors, and serialization errors are
indistinguishable and invisible. `App.jsx` lines 168–169 duplicate the
same swallow for the raw-key convention (`d5_fav`, `d5_recent`, `d5_feed`).
Consequence: when Stream's megabytes fill the ~5 MB origin pool, the
*favorites star* is what breaks — silently, in a different tool, with no
shared accounting to explain why. Cross-dataset interference with no
cross-dataset visibility is the deepest storage bug in the repo, and only
a routing facade with unified budgets fixes it.

**No accounting, no visibility, no eviction policy.** No code in the repo
reads `navigator.storage.estimate()`, tracks per-key sizes, displays usage,
or evicts by policy — write-side `.slice()` caps (feed 50 in `App.jsx`
line 201, VODs 10, recents 8 in line 183) are the entire "capacity plan,"
set per view by feel, unenforced across views, and invisible to users. A
user with 49 feed posts, 8 recents, 200 favorites, full chat logs, and 9
VODs has no way to know they are 100 KB from silent data loss — or which
dataset to trim.

**Synchronous megabytes on the main thread.** Every `ssave("vods", …)`
and every large `storeSet` runs `JSON.stringify` over megabytes
synchronously inside the UI thread: at ~50–100 MB/s stringify throughput,
a 5 MB VOD array costs 50–100 ms of dropped frames per save — during or
right after a recording, exactly when the user watches the UI for
confirmation. IndexedDB removes this completely (structured clone of Blobs
off the serialization path, async by design).

**Scale trajectory.** Stream Studio is the flagship local-creation tool
(VODs, clips, chapters, scheduling per the prior review); every plausible
enhancement — longer recordings, clip trimming that keeps both versions,
thumbnail sprites, chat-export archives — multiplies persisted bytes.
The quiz-score-history work (UX stream) and idea-1's transition table add
small-but-real Tier-1 growth. Without tiers, the next media feature
re-discovers the 8 MB wall; with them, it gets a budget line and an
eviction policy on day one.

### 2.3 Alternatives considered

**A. Raise the caps; keep localStorage.** Bumping 8 MB → 4 MB-per-VOD or
VOD count 10 → 5 delays the wall without moving it: the ~5 MB origin pool
is shared, base64 still taxes 33%, saves still block the main thread, and
cross-dataset interference persists. Rejected — it spends user-visible
regressions (fewer VODs!) to preserve an architecture that cannot win.

**B. OPFS (Origin Private File System) instead of IndexedDB.** OPFS gives
real files with streaming read/write — ideal for video. Rejected for
compat and complexity: Safari support is recent and quirky, directory
management is hand-rolled (no queries, no indexes, manual GC of orphaned
files), and video playback needs Blob URLs either way (which IDB-stored
Blobs provide directly). OPFS is the right answer if d5 ever edits video
in-place (trim without rewrite); until then IDB's transactional
put/get/delete + indexes cover every need. Documented as the graduation
path in §5.

**C. Cache Storage API for VODs.** The SW cache holds Request/Response
pairs — video-shaped, quota-generous. Rejected: Cache Storage has no
query/index support (listing "my VODs sorted by date" means enumerating
all keys and parsing), no partial-field updates (markers edits rewrite
whole entries), eviction is origin-wide LRU the app cannot scope per
dataset, and mixing app-asset cache with user-data cache in one pool
recreates the interference problem. Cache Storage stays for idea-4's SW;
user data stays in IDB.

**D. Compress-then-localStorage (lz-string etc.).** Compression shrinks
text (chat logs, exports) but not already-compressed video (webm/vp8/vp9
gains ~0%), adds CPU on the save path, and keeps the synchronous API and
5 MB pool. Adopted narrowly as an option *inside* Tier 1 for large text
datasets (chat archives) if measurement shows value — rejected as the
media answer, which is fundamentally about async binary storage, not
entropy.

**E. Server-side persistence.** d5 has no backend, no accounts, no sync
protocol — adding a database server to store local recordings inverts the
product's local-first architecture for zero user benefit (offline
recording must work offline). Rejected; the `exports` store + download
links cover backup/portability within the local-first model.

## 3. Implementation plan

### 3.1 Phases

**Phase 1 — Tier 1 + facade + taxonomy (2–3 days).** Author
`app/src/storage/tier1.js` (accounting, 400 KB budget, failure taxonomy,
in-memory overlay), `app/src/storage/errors.js` (`QuotaError`,
`UnavailableError`, `CorruptError` with structured fields), and
`app/src/storage/storage.js` with the full routing table covering every
existing key (audit: `d5:*` via store.js callers, raw `d5_*` via App.jsx,
`d5stream_*` via Stream.jsx — the audit list is checked in as
`docs/perf/storage-routes.md` appendix so nothing is missed). Migrate all
Tier-1 callers (favorites, recents, feed, follows, points, predictions,
drafts, transition counts) to the facade; keep keys and values
byte-identical (no renames — worker-1 idea-2 owns naming). Adapter
contract: if worker-1 idea-2 landed, Tier 1 wraps their module and only
adds accounting/budgets; if not, Tier 1 wraps `store.js` + the App.jsx
duplicates (which are deleted — the facade becomes the single home).
Exit criteria: zero direct `localStorage` calls outside `tier1.js`
(tripwire); quota simulation (`?storage=1` 1 KB cap) produces typed
errors, never silence.

**Phase 2 — Tier 2 IDB + VOD/clips migration (4–5 days).** Author
`app/src/storage/idb.js` (db `d5` v1, stores `vods`/`clips`/`exports`
with the budgets in §1.2(B), LRU eviction, `usage()`), rewrite
`saveVod`/clip-save/load/delete paths in `Stream.jsx` to `async` facade
calls storing native Blobs (playback via `URL.createObjectURL`, revoked
on unmount — the leak test pins revocation), author `migrate.js` with the
base64→Blob conversion + verify-before-delete semantics, and wire the
pinned-VOD flag + per-store usage into the Stream UI shell (copy owned by
worker-2 idea-2; fields provided here). Delete the 8 MB wall and the
10-VOD guillotine — replaced by the 300 MB budget + LRU + user-visible
accounting. Exit criteria: a 50 MB recording persists and plays back;
eviction order verified (LRU victim dies, pinned survives, `evicted[]`
reported); migration converts a seeded legacy `d5stream_vods` fixture
losslessly (byte-sum match).

**Phase 3 — Visibility + gate (2 days).** Build the `?storage=1` inspector
(datasets, bytes, tiers, origin estimate, quarantine, migration state,
quota simulator), the Settings → Storage data contract + minimal panel
(usage bars + Clear + pin toggle; final visual design with UX stream),
the `direct-storage-access` tripwire (fails on `localStorage`/`indexedDB`
references outside `app/src/storage/`), and the closed-routing-table test
(every persisted key in the repo appears in `ROUTES`; unknown keys fail).
Write `docs/perf/storage.md` (tier cookbook: "storing a new dataset" in
10 lines, budget policy, eviction rules, migration runbook).

**Phase 4 — Soak + report (1–2 days).** Quota-soak test (fill each store
to budget, assert eviction + errors + UI states), private-mode test
(storage unavailable → overlay → session works, flagged), corruption test
(flip bytes in a Tier-1 value → quarantine + fallback + single report),
 perf comparison (save-time main-thread block pre/post on a 5 MB VOD —
assert post <5 ms), and `docs/perf/storage-report.md` with the tables.
Also: export-all feature (one click → JSON manifest + Blobs → `.zip`-less
multi-download or single concatenated archive via Blob composition —
simplest robust option, no dependency).

### 3.2 Files to touch

| File | Change |
|---|---|
| `app/src/storage/errors.js` (new) | Typed storage errors with structured fields |
| `app/src/storage/tier1.js` (new) | Budgeted sync wrapper + overlay + quarantine |
| `app/src/storage/idb.js` (new) | IDB facade: vods/clips/exports, LRU, usage |
| `app/src/storage/storage.js` (new) | Routing facade — the only import tools use |
| `app/src/storage/migrate.js` (new) | Once-migration: base64 → Blob, verify-before-delete |
| `app/src/storage/inspector.jsx` (new) | `?storage=1` dev panel + quota simulator |
| `app/src/tools/Stream.jsx` | Async VOD/clip paths, Blob playback, pin + usage UI |
| `app/src/App.jsx` | Tier-1 callers → facade; delete storeGet/storeSet dup |
| `app/src/store.js` | Wrapped or absorbed per worker-1 idea-2 ordering |
| `app/src/tools/*.jsx` (others) | Audit: all persistence → facade (Todo, Notes, Tama, games) |
| Settings/More view | Storage section (usage bars, Clear, pin) |
| `app/tools/check.py` (+ successor) | `direct-storage-access` tripwire + closed-routes test |
| `docs/perf/storage.md` (new) | Tier cookbook + budget/eviction policy |
| `docs/perf/storage-routes.md` (new) | Key audit appendix (every key accounted for) |
| `docs/perf/storage-report.md` (new) | Before/after save-time + capacity evidence |
| `docs/SHELL.md` | "Storing data" recipe |

### 3.3 API and data shapes

VOD record (Tier 2, Blob-native):

```js
{ id: "v20261218-001", title: "Hype Zug Finale", ts: 1734567890000,
  dur: 187, size: 52428800, mime: "video/webm", pinned: false,
  lastPlayed: 1734567990000, markers: [{ t: 12, label: "Goal" }],
  blob: Blob /* stored natively; never serialized */ }
```

Playback: `idb.get("vods", id)` → `URL.createObjectURL(blob)` → `<video
src>`; `revokeObjectURL` on unmount/navigation (leak test asserts zero
live object URLs after 10 play cycles). Markers edits update metadata
only (no Blob rewrite — a put with `{ ...meta, blob: unchanged }` short
circuit the facade provides).

Error shapes (consumed by worker-2 idea-2's components):

```js
new QuotaError({ tier: 2, store: "vods", needed: 52428800,
  used: 290000000, budget: 300000000,
  evicted: ["v20261101-003"], refused: ["v20261201-001 (pinned)"] });
new UnavailableError({ tier: 1, reason: "private-mode", overlay: true });
new CorruptError({ key: "d5:feed", quarantinedAs: "d5:__quarantine:d5:feed" });
```

Routing table entries carry `{ tier, store?, codec, async, cap?, budget? }`;
the `async: true` marker is load-bearing — it makes Tier-2 callers
`await` at type-review time (a lint rule flags non-awaited facade calls
on async routes).

Migration verification record:

```js
{ dataset: "vods", legacyKeys: 1, converted: 7, bytesIn: 8123456,
  bytesOut: 8123102 /* base64 removed; ±1% tolerance for mime headers */,
  deletedLegacy: true, at: 1734567890000 }  // stored at d5:__migrated:vods
```

### 3.4 Tests

1. **Tier-1 unit tests** (no browser — mock `localStorage`): accounting
   exactness (sizes map matches serialized bytes); budget throw with
   top-5 attached; LRU retry path (evict-then-fit succeeds); private-mode
   overlay (writes visible in-session, flagged, gone on reload);
   corrupt-read quarantine (fallback returned, raw preserved, single
   report — assert report-once via counter).
2. **IDB tests** (fake-indexeddb in Node or Playwright — whichever the
   worker-2 idea-1 suite supports; the module is DOM-free so either
   works): put/get/delete/list round-trips; budget eviction order (seed
   store to 95%, put large item, assert exact victim set + `evicted[]`);
   pinned exemption (all-pinned + over-budget → `QuotaError` with
   `refused[]` naming names); cursor pagination (`limit`/`endCursor`
   chains over 60 items); `usage()` math vs `estimate()` mock.
3. **Migration tests**: fixture legacy `d5stream_vods` (3 data-URL VODs,
   one corrupt entry) → assert 2 converted byte-exact (Blob bytes ≡
   decoded data-URL bytes), corrupt entry quarantined not dropped,
   legacy keys deleted only after verification; failure injection
   (IDB throws mid-migration) → legacy keys intact, `failed:<reason>`
   set, legacy reads still work; idempotency (run twice → second is
   no-op); `?migrate=retry` recovers.
4. **Stream integration** (Playwright): record 50 MB synthetic MediaStream
   (or injected Blob — no camera needed) → save → assert persists (the
   current 8 MB wall fails this test pre-change — verified first);
   playback round-trip (object URL created + revoked); pin survives
   forced eviction; "Speicher voll" string gone (assert exact legacy
   strings absent from the bundle — the grep test).
5. **Main-thread block test**: time `saveVod`'s synchronous section on a
   5 MB Blob pre/post; assert post <5 ms (async handoff only) vs pre
   >25 ms. Fails pre-change by construction — the jank proof.
6. **Tripwire + routes tests**: fixture view with direct `localStorage`
   fails the gate; unrouted `storage.set("newkey", …)` throws in dev;
   the checked-in audit appendix lists every key the grep finds (test
   re-runs the grep and diffs — audit cannot rot).
7. **Soak tests**: fill all stores to budget → assert per-store errors
   typed correctly and Tier-1 favorites still save (no cross-dataset
   interference — the regression test for §2.2's deepest bug); 100
   mount/unmount playback cycles → zero live object URLs, zero IDB
   connection leaks (`onblocked` never fires).

## 4. Risks and mitigations

**R1. Migration loses user data.** Any bug in base64→Blob conversion,
verification math, or legacy-key deletion destroys irreplaceable
recordings. Mitigation is fivefold: verify-before-delete (byte-sum match
required); never delete on any error path (abort + `failed:<reason>` +
legacy fallback reads); corrupt entries quarantined, never dropped;
idempotent re-runnable migration with `?migrate=retry`; and a pre-migration
"Export my data" prompt in the release notes + Stream UI (one click,
§3.1 phase 4) so cautious users snapshot first. The migration ships behind
a version flag and rolls out to the team dogfood-first: no user migrates
before the fixture + soak tests pass and two humans migrate real
heavy-VOD profiles.

**R2. IndexedDB unreliability lore (Safari private mode, flaky IDB).**
IDB has a history of edge failures: Safari private-mode denial, Firefox
`onblocked` hangs with multiple tabs, corrupt databases after crashes.
Mitigation: every IDB call is wrapped — open failure degrades that dataset
to Tier-1-if-it-fits else in-memory overlay with an `UnavailableError`
the UI renders honestly ("Recordings won't persist in private mode" beats
a crash); version-change blocking uses a 2 s timeout then proceeds with a
console warning + report; and the corruption story is the same quarantine
path as Tier 1 (read failure → quarantine → fallback). The private-mode
soak test (§3.4.7 family) runs the full Stream save/play/delete cycle with
IDB disabled and asserts graceful degradation throughout.

**R3. Async rewrite ripples through Stream.jsx.** Converting synchronous
`sload`/`ssave` calls to async facade calls touches every Stream
function — scope creep into a rewrite of Stream's state management.
Mitigation: strict seam discipline — the migration changes persistence
calls only (same function names, same UI flow, `await` added where the
route is async), with `git diff -w` reviewable hunks; Stream's signals
and render code are untouched; and a loading-state micro-pattern (skeleton
shelf while `list()` resolves, reusing worker-2 idea-2's loading
component) is the only UI addition. If any hunk grows beyond its seam, it
splits into a follow-up diff.

**R4. Eviction deletes something the user wanted.** LRU is a heuristic;
"least recently played" can still be precious (the championship recording
from last year). Mitigation: pinned flag (one tap, survives all
eviction); eviction always notifies ("Deleted 2 old recordings to make
room — oldest first. Pin to keep.") with an undo window where feasible
(keep evicted Blobs in a 7-day trash store before hard delete — cheap,
since budget pressure is what it is, trash capped at 50 MB and itself
LRU); and the settings panel shows the eviction order preview ("next to
go: …") so nothing surprises. Trash + preview turn eviction from data
loss into storage management.

**R5. Budget numbers wrong (too tight / too loose).** 400 KB / 300 MB /
100 MB / 50 MB are judgment calls; wrong budgets either recreate the wall
or invite bloat. Mitigation: budgets are data (one table, documented
rationale per number in `storage.md`), the inspector shows headroom live,
and the report phase measures real usage (seeded heavy profiles) before
finalizing — numbers ship as measured +50% headroom, not as guesses. The
closed-routes test means new datasets cannot dodge budgeting by accident.

**R6. Two-tab write races.** Same-origin tabs share IDB and localStorage;
concurrent writes can interleave (last-writer-wins on Tier 1, transaction
ordering on Tier 2). Mitigation: Tier 2 relies on IDB transactions
(correct by construction for single-record puts); Tier 1 adopts
read-modify-write with `storage` event invalidation (a tab that sees an
external change drops its cached sizes map and re-reads — stale-cache bug
made impossible); cross-tab VOD double-play is harmless (Blobs are
immutable, object URLs are per-tab). A two-page Playwright test (write
favorites in tab A, assert tab B reflects within 1 s) pins the contract.

## 5. Rollout and next steps

**Rollout, in order.** (1) Land phase 1 (Tier 1 + facade + taxonomy) with
the tripwire in warn mode — behavior-preserving except loud errors where
silence was; dogfood one week watching for newly-loud failures (each one
is a found bug, triaged, not re-silenced). (2) Land phase 2 (IDB + Stream
migration) behind the migration version flag; team migrates first with
exported backups; then public rollout with release-note "Export" prompt.
(3) Land phase 3 (inspector + settings + enforcing tripwire + closed
routes). (4) Run phase 4 soaks, publish `docs/perf/storage-report.md`,
flip the legacy-string grep test to enforcing (the old discard messages
must never return). Rollback: migration is one-directional per dataset
(legacy keys deleted after verify), so rollback is restore-from-export +
version-flag off — documented in the runbook, exercised once on staging
before public rollout.

**How we know it worked.** The final report must show: 50 MB recording
persists + plays (wall gone); save-time main-thread block <5 ms (jank
gone); eviction order exact per LRU with pinned exemption; migration
lossless on fixtures (byte-sum match) and on two human heavy profiles;
zero silent write failures (quota simulator produces typed errors in all
paths); Tier-1 favorites save while Tier-2 is full (interference gone);
and the legacy discard strings absent from the bundle. Misses route
cleanly: migration mismatch → converter bug (bytes named); eviction wrong
order → index bug; IDB failure in the wild → degradation-path gap (R2).

**Next steps after this proposal.** (a) OPFS graduation (§2.3(B)) when
in-place media editing arrives — the `idb.js` module boundary becomes a
`media-store.js` interface with two backends. (b) Chat-export archives and
quiz-score histories adopt Tier 2 / Tier 1 respectively on day one of
their features — budgets pre-assigned in the routing table. (c) Cross-tab
leaderboard/presence is out of scope but the `storage`-event invalidation
path built here is its foundation. (d) Hand the failure copy + Storage
settings visuals to worker-2 idea-2/UX with the error-field contracts
pinned. (e) Consider `persist()` (durable storage permission) request flow
for heavy creators — a small UX + one API call follow-up once eviction
telemetry (opt-in, counts only) shows whether the browser ever pressures
the origin pool.

---

*Word-count note: this document is written to the ten-pager standard
(≥3000 words). Verify with
`(Get-Content docs/enhancements/worker-3/idea-5-quota-aware-storage-indexeddb.md | Measure-Object -Word).Words`.*



