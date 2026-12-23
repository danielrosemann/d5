# Idea 2: A Unified Storage and State Layer for the Super-App

**TL;DR:** Persistent client state in d5 is currently spread across **four**
incompatible storage conventions: `app/src/store.js` (`d5:` prefix + JSON),
`app/src/App.jsx` lines 168–169 (raw keys like `d5_fav`, `d5_recent`, `d5_feed`),
`app/src/tools/Stream.jsx` (`d5stream_` prefix + own `sload`/`ssave`), and
`app/src/tools/Trip.jsx` (raw `localStorage` calls with keys like
`d5-trip-checklist`). There is no schema, no versioning, no migration path, no quota
handling, and no cross-tab synchronization — and quiz/game progress (CCNA, OS Picker)
is not persisted at all. This proposal consolidates everything into one versioned,
namespaced store module (`app/src/state/`) with typed per-domain slices (favorites,
recents, feed, tool-state, quiz-progress), one-shot migration of legacy keys,
graceful quota degradation, and `storage`-event cross-tab sync. Every tool migrates to
`useStore(slice)` / `store.get/set` and the three duplicate helper implementations are
deleted. Estimated effect: one documented persistence contract instead of four
tribal conventions, zero silent data loss on quota errors, and free cross-tab
consistency for favorites, feed, and game best-scores.

---

## 1. The idea

### 1.1 What we build

A single state module that owns **all** `localStorage`/`sessionStorage` access in the
app:

```
app/src/state/
  index.js        # public API: store, useStore, slices, migrate(), storageInfo()
  schema.js       # slice definitions: key, version, default, validate, migrateFrom
  backends.js     # localStorage/sessionStorage/memory backends with uniform interface
  migrations.js   # legacy-key migrations (d5_fav, d5stream_*, d5-trip-*, d5:* v0)
  sync.js         # cross-tab sync via storage events + BroadcastChannel fallback
```

Public API (framework-light; Solid bindings are a thin wrapper):

```js
import { store, useStore, SLICES } from "../state/index.js";

// One-shot at startup (idempotent, safe to call twice):
await store.init();   // runs migrations, loads slices, subscribes to sync

// Typed slice access:
store.get("favorites");            // -> string[] (tool ids), validated, default []
store.set("favorites", ["snake"]); // validated + persisted + broadcast to tabs
store.update("recents", (r) => [id, ...r.filter(x => x !== id)].slice(0, 8));

// Solid reactive binding (the only Solid import in most tools):
const [favs, setFavs] = useStore("favorites");

// Diagnostics (used by a future settings/debug view + by tests):
store.storageInfo();  // { bytesUsed, quota, perSlice: { favorites: 128, … } }
```

Slice catalog (initial; every existing persisted key maps to exactly one slice):

| Slice |Canonical key | Replaces legacy keys | Default | Sync |
|---|---|---|---|---|
| `favorites` | `d5:v1:favorites` | `d5_fav` (App.jsx) | `[]` | yes |
| `recents` | `d5:v1:recents` | `d5_recent` (App.jsx) | `[]` | yes |
| `feed` | `d5:v1:feed` | `d5_feed` (App.jsx) | `[]` | yes |
| `splitwise` | `d5:v1:tool:splitwise` | `d5:splitwise` (store.js) | fresh db | no |
| `bw-lb` | `d5:v1:tool:bw-lb` | `d5:bw-lb` | `{w:0,l:0}` | no |
| `tablist` | `d5:v1:tool:tablist` | `d5:tablist` | seed players | no |
| `lock-pin` | `d5:v1:tool:lock-pin` | `d5:lock-pin` | `"1234"` | no |
| `stream:*` | `d5:v1:stream:<name>` | `d5stream_<name>` (Stream.jsx, ~15 keys) | per-key | no |
| `trip-checklist` | `d5:v1:trip:checklist` | `d5-trip-checklist` (Trip.jsx) | `{}` | no |
| `trip-lang` | `d5:v1:trip:lang` | `LANG_KEY` (trip-data.js) | `"en"` | yes |
| `quiz.ccna` | `d5:v1:quiz:ccna` | *(new — currently unpersisted)* | `{answers:{},best:{}}` | no |
| `quiz.osquiz` | `d5:v1:quiz:osquiz` | *(new — currently unpersisted)* | `{answers:{},runs:[]}` | no |
| `game.best` | `d5:v1:game:best` | scattershot `d5:<game>-best` etc. | `{}` | no |
| `session` | `session:d5:v1:session` | `d5:session` in sessionStorage (Stream `gme()`) | `""` | n/a |

Key design decisions:

1. **One canonical key format: `d5:v1:<domain>:<name>`.** The `v1` segment is the
   schema version of that slice family; bumping a slice to `v2` later means adding a
   `migrateFrom` entry, not a flag day. The `d5:` prefix is kept (it is already the
   majority convention via `store.js`) so the migration is additive: new keys are
   written, legacy keys are read once during migration and then deleted. There is no
   in-between state where two writers disagree, because after migration all writers
   use the new keys.

2. **Validation on read, not just on write.** Today's `storeGet` does
   `JSON.parse(localStorage.getItem(...))` inside try/catch and returns the fallback
   on *any* error — including a structurally valid JSON value of the wrong shape
   (e.g. a string where an array is expected after a half-written update). The new
   slices declare `validate(value) -> boolean` predicates (hand-written, dependency-
   free: `Array.isArray(v) && v.every(x => typeof x === "string")`), and a failed
   validation returns the default **and quarantines the corrupt value** to
   `d5:v1:quarantine:<slice>:<timestamp>` for debugging instead of silently dropping
   it. Corrupt-data bugs become diagnosable for the first time.

3. **Quota errors become visible degradation, not silent loss.** Today every helper
   swallows write exceptions (`catch { /* ignore */ }`). The composer therefore
   reports a successful post while the write failed — the post vanishes on reload.
   The new backend catches `QuotaExceededError` specifically, evicts the largest
   evictable slice payload (feed history beyond 20 posts, VOD chapter blobs — each
   slice declares `evictable: (value) => trimmedValue | null`), retries once, and if
   it still fails surfaces a `store.on("quota", handler)` event the shell renders as
   a banner ("Storage full — oldest posts were trimmed" or "Storage full — your
   change was kept for this session only"). Session-only fallback keeps the in-memory
   value live so the current tab keeps working.

4. **Cross-tab sync for shared slices.** Favorites, recents, feed, and language are
   user-identity-level state that should agree across tabs. The `sync.js` module
   listens to `window` `storage` events (fired in all tabs *except* the writer) and
   re-emits them as slice updates; where `BroadcastChannel` is available it is used
   instead for same-origin immediacy including the writer tab's other frames. Tool
   saves and quiz answers stay tab-local (no sync) to avoid clobbering an in-progress
   game in another tab — the slice table's `Sync` column documents the decision per
   slice, and changing it later is a one-line config edit.

5. **`useStore` is the only storage API tools ever import.** The Solid binding returns
   a `[getter, setter]` pair mirroring `createSignal`, so migrating a tool is a
   mechanical substitution:

```jsx
// Before (App.jsx / tools today — four variants of the same thing):
const [db, setDb] = createSignal(storeGet("splitwise", fresh()));
const save = (d) => { setDb(d); storeSet("splitwise", d); };
// After:
const [db, setDb] = useStore("splitwise");  // load+validate+save+sync handled inside
```

### 1.2 What we explicitly do not do

- We do **not** add a server backend, cloud sync, or accounts. All persistence stays
  local-first in `localStorage`/`sessionStorage`. The slice abstraction would *allow*
  a future sync backend (the `backends.js` interface is `{ read, write, remove,
  bytes }`), but no network code ships in this proposal.
- We do **not** change what is persisted semantically — except the two explicit
  additions (`quiz.ccna`, `quiz.osquiz`, which fix the "refresh wipes progress" bug
  from the prior review) and the `game.best` consolidation. Favorites stay a plain
  id list; feed stays capped at 50 posts; Stream's data model is untouched.
- We do **not** encrypt anything new. `ViewNotes` (NoteNest, AES-GCM) keeps its own
  crypto envelope; the unified store persists its ciphertext blob opaquely. Key
  management is out of scope.
- We do **not** migrate `sessionStorage` usage beyond the single `d5:session` key
  (Stream's `gme()`). Session semantics stay session-scoped; only the key name and
  the accessor change.

### 1.3 Layering

```
tools/*.jsx ──┐
shell/* ──────┼──> state/index.js ──> state/schema.js (pure: defaults, validators)
routes/* ─────┘         ├──> state/backends.js (storage I/O, quota, memory fallback)
                        ├──> state/migrations.js (legacy -> canonical, one-shot)
                        └──> state/sync.js (storage events / BroadcastChannel)
```

`state/` imports nothing from `shell/`, `routes/`, `registry/`, or `tools/` — it is a
leaf layer beside `store.js`/`logic.js` (which it supersedes for storage; `logic.js`
pure functions are untouched). Enforcement: the import-direction gate from Idea 1
gains a rule — `state/*` may import only `solid-js` (for `useStore`) and relative
siblings. No tool may import `localStorage`/`sessionStorage` directly after migration
(enforced by a `check.py` grep gate: `localStorage|sessionStorage` outside `state/`
fails the build, with an allowlist that shrinks to zero over the migration PRs).

---

## 2. Justification

### 2.1 Problem statement

Four storage conventions coexist today, each with its own prefix, serialization, and
failure behavior — and none of them know about the others:

1. **`app/src/store.js`** (21 lines, the *intended* shared module): `d5:` prefix,
   `JSON.parse`/`JSON.stringify`, silent fallback on any error. Used by most tools
   (`Games.jsx`, `Apps.jsx`, `Apps2.jsx`, `McGames.jsx`, `McTools.jsx`, `McMisc.jsx`
   all `import { storeGet, storeSet } from "../store.js"`).
2. **`app/src/App.jsx` lines 168–169** (private duplicates): identical logic but
   **without** the `d5:` prefix — raw keys `d5_fav`, `d5_recent`, `d5_feed`. The
   shell's favorites, recents, and composer feed therefore live in a different
   namespace than everything else, for no reason except that the shell predates (or
   was ported separately from) the shared module. Any future "export all d5 data"
   feature must know both conventions.
3. **`app/src/tools/Stream.jsx`** (`d5stream_` prefix + `sload`/`ssave` at the top of
   the file): a third copy of the same try/catch JSON logic with a third prefix.
   Stream additionally reads `sessionStorage.getItem("d5:session")` directly in
   `gme()` — a fourth access pattern (session scope, no helper at all).
4. **`app/src/tools/Trip.jsx`** (direct `localStorage` calls): `loadCheck()` reads
   `d5-trip-checklist` with inline try/catch, and the language toggle writes
   `LANG_KEY` (defined in `trip-data.js`) directly. No shared helper, no validation:
   a corrupt checklist value throws inside `JSON.parse` and is caught, but the
   corrupt bytes stay in storage forever — every load pays the parse failure, and
   nothing ever repairs or reports it.

Consequences, ordered by user impact:

- **Silent data loss on quota exhaustion.** All four conventions swallow write errors.
   `localStorage` quotas are small (typically 5–10 MB) and Stream alone can fill a
   large fraction with clips/VOD metadata. When the quota trips, the composer
   *appears* to post (in-memory signal updates, feed re-renders) but the write failed
   — the post is gone after reload, with no error anywhere. This is the worst kind of
   bug: the UI confirms success for an operation that failed.
- **Refresh wipes quiz progress.** `ViewCcna` and `ViewOsquiz` (in `Games.jsx`) keep
   answers in `createSignal` only — no `storeSet` call anywhere in either view
   (verified by reading the Games.jsx quiz sections; contrast `ViewTama`/`ViewSnake`
   which persist best-scores via `store.js`). A 79-question CCNA session (14 quizzes
   in `ccna-data.js`) cannot survive a reload, a crash, or an accidental navigation.
   The prior review flagged this; the root cause is architectural (no quiz slice
   exists), not a one-line omission.
- **Inconsistent reads across tabs.** Favorite a tool in tab A; tab B's `Following`
   view still shows the old list until reload, because nothing listens to `storage`
   events. The `favVer`/`feedVer` signals (App.jsx lines 172, 196) are per-tab
   module state. Users experience this as "my star disappeared" when they switch tabs.
- **Unmigratable schema.** There is no version anywhere in any key or value. If the
   feed post shape changes (say, adding `edited: true`), old stored posts either
   crash the new reader or must be handled by ad-hoc `x.field || default` chains
   scattered across readers — the `gbNorm` function in `Apps.jsx` (guestbook
   normalization with ~12 `raw.x || default` lines) is a preview of this future, and
   it exists precisely because the guestbook evolved without a schema.
- **Storage forensics are impossible.** Four prefixes + unprefixed session keys + no
   inventory means "how much space does d5 use, and which feature uses it?" has no
   answer. Debugging quota issues today means manually dumping `localStorage` in
   devtools and eyeballing keys.

### 2.2 Repo evidence (inspected file bodies)

- `app/src/store.js` (21 lines, read in full): `storeGet`/`storeSet` with `"d5:"`
  prefix; `catch { return fallback; }` / `catch { /* silent */ }`. Also exports
  `esc()` (HTML escaping — unrelated to storage; stays in a shared util, see Idea 3
  for the `esc`/`bbcode`/`emoteify` text-pipeline consolidation note).
- `app/src/App.jsx` lines 168–184: `storeGet(k, fb)` / `storeSet(k, v)` duplicates
  without prefix; `favs()` reads `d5_fav`; `pushRecent` reads/writes `d5_recent`
  (cap 8); lines 196–203: `getFeed`/`addFeedPost` on `d5_feed` (cap 50, unshift with
  `Date.now()` id). Lines 172/196: `favVer`/`feedVer` per-tab signals with no
  cross-tab listener. Line 514: `draft` composer signal, never persisted (a reload
  loses a half-written post — the new `feed.draft` slice fixes this as a freebie).
- `app/src/tools/Stream.jsx` head (read): `const P = "d5stream_";` +
  `sload(k, d)`/`ssave(k, v)` duplicating store.js logic; `gme()` reading
  `sessionStorage.getItem("d5:session")` directly; `EMOTES` table and `emoteify()`
  (text pipeline, out of scope except as a consumer that must not break).
- `app/src/tools/Trip.jsx` head (read): `CHECK_KEY = "d5-trip-checklist"` with inline
  `loadCheck()` try/catch; language toggle writing `LANG_KEY` from `trip-data.js`
  directly via `localStorage.setItem`. `trip-data.js` head confirms `LANG_KEY` and
  `initialLang()` live in the *data* file, not a state module — another misplaced
  responsibility this proposal relocates (re-exported from `state/` for compat).
- `app/src/tools/Games.jsx` quiz sections (read per prior review + verified imports):
  `ViewCcna` indexes `q.options[answers()[i()]]` with answers in a bare signal; no
  persistence calls. `ViewOsquiz` same shape. Contrast `ViewSnake`/`ViewTama` best-
  score persistence via `store.js` — the codebase already proves the pattern works;
  the quizzes just never got it.
- `app/src/tools/Apps.jsx` `gbNorm` (read): 12-field normalization with per-field
  fallbacks — the ad-hoc schema migration this proposal replaces with versioned
  slices. Guestbook posts are the most evolved persisted shape in the app and
  therefore the strongest argument for `schema.js` + `migrateFrom`.
- `app/tools/check.py`: no storage checks exist today (no key-convention gate, no
  direct-`localStorage` gate). The grep gates proposed here are new coverage, not
  replacements.

### 2.3 Alternatives considered

**Alternative A: Just unify the prefix (mechanical `d5_fav` → `d5:fav` rename).**
Cheapest fix: make App.jsx import `store.js` and rename its three keys. This removes
one duplication but leaves quota silence, no validation, no versioning, no sync, no
quiz persistence, and Stream/Trip untouched (two more renames, each with its own
migration hazard, deferred to "later"). Verdict: reject as the end state — but accept
as *Phase 1* of this proposal (the shell slice migration is exactly this, done safely
under the new module with tests).

**Alternative B: Adopt an off-the-shelf persisted store (e.g. `solid-persist`, zustand
persist, localForage).** Pros: battle-tested serialization, ready-made Solid bindings,
localForage adds IndexedDB with a localStorage fallback (larger quota). Cons: new
dependency while `app/package.json` is in flux; IndexedDB is async-only, which would
force every current synchronous `storeGet` call site (dozens, many inside render
paths like `favs().includes(id)`) into async loaders withSuspense — a far larger
refactor than the sync localStorage wrapper proposed here; and none of these
libraries solve the *migration* problem (four legacy conventions → one), which is
most of the work anyway. Verdict: reject. Revisit IndexedDB only if `storageInfo()`
telemetry (shipped in this proposal) shows real users near quota after eviction —
i.e. let data, not speculation, drive the backend upgrade. The `backends.js`
interface is the seam that makes that upgrade non-breaking.

**Alternative C: Per-tool storage autonomy (document the four conventions, don't
unify).** Write down "shell uses `d5_*`, tools use `d5:*`, Stream uses `d5stream_*`" as
the blessed contract and enforce it with check.py. Cost: near zero. Benefit: also
near zero — it canonizes the fragmentation, still leaves quota/versioning/sync
unsolved, and every new tool author must choose a convention (they will choose wrong;
there are three wrong answers). Verdict: reject. Conventions that need a document to
explain why there are four of them are not conventions, they are accidents.

**Alternative D: Full reactive global store (Redux-like single atom + selectors).**
Replace per-slice signals with one global state atom, actions, and subscriptions.
This is the "proper" state-management architecture — and wildly disproportionate for
an app whose shared mutable state is three small lists (favorites, recents, feed)
plus ~20 independent per-tool blobs that never interact. The per-slice `useStore`
API gives tools the same ergonomics (`[get, set]` pairs) with no action boilerplate,
no selector memoization pitfalls, and no framework lock-in. Verdict: reject; the
slice store is the smallest design that solves the stated problems.

### 2.4 Expected impact

- One persistence contract: `docs/STORAGE.md` (~2 pages) replaces four tribal
  conventions. New-tool onboarding: "call `useStore('<domain>.<name>')`" — no prefix
  choice, no serialization code, no try/catch.
- Zero silent write failures: quota path is tested (see Section 3) and user-visible.
- Quiz progress survives reload (CCNA + OS Picker slices with per-question answers +
  best-score history) — closes two prior-review findings.
- Favorites/recents/feed/language agree across tabs within ~50 ms (storage-event
  latency), eliminating the "my star disappeared" class of reports.
- `storageInfo()` gives the first honest answer to "what uses my quota", and the
  quarantine directory makes corrupt-data bugs diagnosable instead of silent.

---

## 3. Implementation plan

### Phase 0 — Inventory and characterization (0.5 day)

1. Write `app/tools/storage-audit.py`: greps `app/src` for `storeGet|storeSet|sload|
   ssave|localStorage|sessionStorage` and emits a table of (file, line, key
   expression, resolved literal key where statically known). Run it on the base
   commit and freeze the output as the migration checklist — every row must map to a
   slice in Section 1.1 or be explicitly deleted.
2. Write characterization tests *against the old helpers* (temp file, deleted after
   migration): seed each legacy key with representative values, call the old readers,
   snapshot the results. These snapshots become the migration-correctness oracle in
   Phase 2 (migrated reads must return the same values for the same seeds).
3. Confirm the Stream key inventory: `Stream.jsx` builds keys dynamically
   (`ssave("clips", …)`, `ssave("vods", …)`, …) — enumerate them by reading the file
   body fully (prior review sampled only the head). Same for `McGames`/`McTools`
   best-score keys. Any key missed here becomes an unmigrated orphan, so this step
   gates Phase 2.

### Phase 1 — Build `state/` + migrate the shell (1.5 days)

New files:

- `app/src/state/schema.js` — slice definitions. Shape per slice:

```js
export const SLICES = {
  favorites: {
    key: "d5:v1:favorites",
    default: () => [],
    validate: (v) => Array.isArray(v) && v.every(x => typeof x === "string"),
    sync: true,
    evict: null,                      // never evicted (tiny)
    legacy: [{ get: () => rawRead("d5_fav"), remove: () => rawRemove("d5_fav") }],
  },
  feed: {
    key: "d5:v1:feed",
    default: () => [],
    validate: (v) => Array.isArray(v) && v.every(isFeedPost),
    sync: true,
    evict: (posts) => posts.length > 20 ? posts.slice(0, 20) : null,
    legacy: [{ get: () => rawRead("d5_feed"), remove: () => rawRemove("d5_feed") }],
  },
  // … one entry per row in the Section 1.1 table
};
```

- `app/src/state/backends.js`:

```js
// Uniform backend interface; localBackend wraps localStorage, sessionBackend
// wraps sessionStorage, memoryBackend is the fallback + the test double.
export function createLocalBackend() {
  return {
    read(k) { const v = localStorage.getItem(k); return v == null ? undefined : v; },
    write(k, s) { localStorage.setItem(k, s); },   // may throw QuotaExceededError
    remove(k) { localStorage.removeItem(k); },
    bytes(k) { const v = localStorage.getItem(k); return v == null ? 0 : v.length * 2; },
  };
}
```

- `app/src/state/migrations.js`:

```js
// Runs once per browser profile. For each slice: if canonical key exists, done.
// Else, try legacy readers in order; first hit is validated, written to the
// canonical key, and the legacy key is removed. Records a receipt at
// d5:v1:migrated:<slice> so re-runs are O(1) no-ops.
export function migrateAll(slices, backend) { … }
```

- `app/src/state/sync.js`: `subscribe(slice, listener)` + `broadcast(slice)` using
  `storage` events (with a `BroadcastChannel("d5:v1")` fast path when available).
  Only slices with `sync: true` broadcast. Incoming updates re-validate before
  applying (a corrupt write in another tab must not crash this tab).

- `app/src/state/index.js`: `store.init/get/set/update/on/storageInfo` + Solid
  `useStore(slice)`:

```js
import { createSignal, onCleanup } from "solid-js";
export function useStore(slice) {
  const [val, setVal] = createSignal(store.get(slice));
  const unsub = store.subscribe(slice, setVal);
  onCleanup(unsub);
  return [val, (next) => store.set(slice, typeof next === "function" ? next(val()) : next)];
}
```

Migration steps (shell only in this phase):

1. Replace App.jsx (or, if Idea 1 Phase 2 has landed, `shell/composer.js`) `favs`,
   `toggleFav`, `pushRecent`, `getFeed`, `addFeedPost` internals with `store`
   calls. Keep function signatures identical so all call sites keep working.
2. Delete App.jsx lines 168–169 (`storeGet`/`storeSet` duplicates).
3. Add the `feed.draft` slice (persist composer draft on each keystroke, debounced
   300 ms; clear on post). Restores half-written posts after reload — a two-line
   change once the store exists.
4. Wire `store.on("quota")` to a shell banner (in `Shell`/`CenterHead`): dismissible,
   with a "what uses space" line from `storageInfo()`.

Tests (Phase 1):

- `app/src/state/schema.test.js`: every slice default passes its own validator;
  every `evict` output passes its validator or is null; legacy readers list is
  non-empty for migrated slices.
- `app/src/state/store.test.js` (memory backend): get-default, set-round-trip,
  update-functional, corrupt-value → default + quarantine receipt, unknown slice →
  throw with slice name in message.
- `app/src/state/migrations.test.js`: seed legacy keys (`d5_fav`, `d5_feed`,
  `d5_recent`) with characterization snapshots → `migrateAll` → canonical reads
  equal snapshots; legacy keys removed; receipts written; second run is a no-op;
  canonical-already-present wins over legacy (no clobber).
- `app/src/state/backends.test.js`: quota simulation — a backend whose `write`
  throws `QuotaExceededError` once, then succeeds: store evicts feed to 20, retries,
  emits `quota` event with `{ slice, evicted }`. Persistent-failure variant: emits
  `quota-exhausted`, keeps in-memory value, marks slice `sessionOnly`.
- `app/src/state/sync.test.js`: two store instances over a shared event bus (test
  double for `storage` events): set in A → listener in B fires with validated value
  within one microtask; non-sync slice set in A → B silent; corrupt broadcast
  payload → B keeps old value + quarantine receipt.
- Shell regression: favorites/recents/feed characterization snapshots still pass
  through the new code paths (same seeds, same visible results).

Acceptance: shell uses zero raw keys; `storage-audit.py` shows App.jsx/shell rows at
zero; all state tests green; `check.py` gains the `localStorage`-outside-`state/`
grep gate with an allowlist containing exactly the remaining (tool) files.

### Phase 2 — Migrate tools, Stream, Trip (2 days)

Order by blast radius (smallest first):

1. **Simple `store.js` consumers** (`McTools.jsx`, `McMisc.jsx`, `CalcTools` n/a):
   mechanical `storeGet(k, fb)` → `store.get("tool:k") ?? fb` — except defaults now
   come from the schema, so most call sites drop the fallback argument entirely.
   `storeSet(k, v)` → `store.set("tool:k", v)`. One PR per file or one combined PR;
   each is a few dozen lines.
2. **Guestbook (`Apps.jsx`)**: `gbNorm` stays as the *record* normalizer (it handles
   per-post shape), but the *collection* moves to a `guestbook` slice with
   `validate: Array.isArray(v) && v.every(isGbPost)` and `migrateFrom` applying
   `gbNorm` to each legacy element. This is the first slice whose migration
   *transforms* rather than copies — it proves the `migrateFrom` hook.
3. **Stream (`Stream.jsx`)**: replace `sload`/`ssave` with `store.get/set` on
   `stream:<name>` slices; replace `gme()` with the `session` slice; delete `P`,
   `sload`, `ssave`. Stream has the most keys (~15) and the largest payloads (clips/
   VODs), so its slices get `evict` functions first (trim VOD chapters to the 5 most
   recent, cap clips at 50). Requires the full Stream body read from Phase 0.
4. **Trip (`Trip.jsx` + `trip-data.js`)**: checklist → `trip-checklist` slice;
   `LANG_KEY`/`initialLang()` → `trip-lang` slice (keep re-exports in `trip-data.js`
   for back-compat, marked deprecated). Delete `loadCheck` and the direct
   `localStorage` calls.
5. **Delete `app/src/store.js`** once its last importer migrates — replaced by
   `state/` with a compat shim only if Idea 3's per-tool split needs a transition
   window (prefer no shim: the migration PRs are mechanical and few).

### Phase 3 — New persistence: quizzes + game bests (1 day)

1. `quiz.ccna` slice: `{ answers: { [quizId]: { [qIdx]: optionIdx } },
   best: { [quizId]: { score, total, at } }, updatedAt }`. `ViewCcna` loads answers
   on mount, writes through on each answer (debounced), records best on quiz
   completion, and offers "Resume" vs "Restart" when answers exist. Also fixes the
   prior-review crash (`q.options[answers()[i()]]` on skipped questions) by
   distinguishing "unanswered" (`undefined`) from answered — the slice default makes
   the distinction explicit.
2. `quiz.osquiz` slice: `{ answers: [...], runs: [{ at, result }] }` capped at 10
   runs. Same resume semantics.
3. `game.best` slice: `{ [gameId]: number }` consolidating the per-game best keys
   (`bw-lb` stays separate — it is `{w,l}`, not a scalar best — but moves under the
   canonical prefix in Phase 2; scalar bests like snake/orb/tank unify here).
4. Tests: quiz resume round-trip (answer 3 of 10 → reload → 3 answers restored,
   review screen renders without crash on the 7 skipped); best-score update only on
   improvement; runs cap enforced.

### Files touched (summary)

| Action | Files |
|---|---|
| Create | `app/src/state/{index,schema,backends,migrations,sync}.js`, `docs/STORAGE.md`, `app/tools/storage-audit.py`, `app/src/state/*.test.js` (5) |
| Migrate | `app/src/App.jsx` (or `shell/composer.js` if Idea 1 landed), all 9 `app/src/tools/*.jsx`, `app/src/trip-data.js` (LANG_KEY re-export) |
| Delete | `app/src/store.js`, `sload`/`ssave`/`P` in Stream.jsx, `loadCheck`/`CHECK_KEY` in Trip.jsx, App.jsx `storeGet`/`storeSet` |
| Update | `app/tools/check.py` (direct-storage grep gate + slice-inventory check), `app/src/shell/*` (quota banner) |
| Unchanged | `app/src/logic.js`, `app/src/router/*`, `app/src/registry/*`, servers, styles |

### Test matrix (all phases)

| Suite | Keys covered | Cases | Gate |
|---|---|---|---|
| Characterization (temp, vs old code) | all legacy keys | ~30 seeds | Snapshots frozen before Phase 1 |
| `schema.test.js` | all slices | 3 per slice (~45) | Phase 1 merge |
| `store.test.js` | representative 5 slices | ~20 | Phase 1 merge |
| `migrations.test.js` | all migrated slices | legacy→canonical equality + idempotence + no-clobber (~40) | Phase 1 (shell) + Phase 2 (tools) |
| `backends.test.js` | feed, stream:vods | quota-evict-retry, quota-exhausted, sessionOnly (~8) | Phase 1 merge |
| `sync.test.js` | favorites (sync), splitwise (no-sync) | propagate / silent / corrupt (~6) | Phase 1 merge |
| Quiz persistence | quiz.ccna, quiz.osquiz | resume, restart, best-update, skipped-render (~12) | Phase 3 merge |
| `storage-audit.py` + check.py gate | whole tree | allowlist empty at end | Zero-direct-access at Phase 2 end |

---

## 4. Risks and mitigations

### R1 — Migration loses or corrupts existing user data

**Risk:** This is the highest-stakes risk in the proposal: `migrateAll` touches real
user data (favorites, feed posts, guestbook entries, Stream clips) in browsers we
cannot inspect. A bug (wrong legacy key, transform that drops fields, validation too
strict rejecting valid legacy values) destroys data the user cannot recover.

**Mitigations (layered):**

1. **Copy-then-verify-then-delete.** The migration writes the canonical key, re-reads
   it, deep-compares against the validated legacy value, and only then removes the
   legacy key. If verification fails, the legacy key stays and a receipt
   `d5:v1:migrate-failed:<slice>` is written — the next load retries, and the old
   data is intact for manual recovery.
2. **Legacy validation is lenient; canonical validation is strict.** Legacy readers
   accept anything `JSON.parse` yields (like today); the `migrateFrom` transform
   normalizes (via `gbNorm`-style per-record normalization); only the *normalized*
   value must pass the strict validator. A legacy value that cannot be normalized is
   preserved verbatim under `d5:v1:quarantine:<slice>:legacy` and the slice starts
   from default — data is moved, never deleted.
3. **Backup key.** Before removing any legacy key, the migration writes it verbatim
   to `d5:v1:backup:<legacy-key>`. Backups are retained for 30 days (timestamped;
   swept lazily on init) and documented in `docs/STORAGE.md` with recovery steps
   (one devtools command to restore). Belt and suspenders — but user data deserves
   both.
4. **Characterization oracle.** Phase 0 snapshots guarantee migrated reads return
   identical values for representative seeds; the migration test suite replays every
   snapshot.
5. **Staged rollout.** Shell slices migrate first (3 keys, simple shapes, Phase 1);
   tools follow per-file (Phase 2); each migration PR ships behind the receipts so a
   revert is safe (legacy keys are only removed after successful canonical write —
   reverting to old code re-reads legacy keys that... wait, they were removed. See
   R2 for the revert story.)

### R2 — Rollback after migration is asymmetric

**Risk:** Once `migrateAll` removes legacy keys, downgrading to the pre-migration app
version shows empty favorites/feed (old code reads legacy keys that no longer
exist). A bad release cannot be cleanly rolled back from the user's perspective.

**Mitigation:** (1) The 30-day `d5:v1:backup:<legacy-key>` copies from R1 make
rollback recoverable: a documented one-click "restore pre-migration data" snippet
(and, better, automatic detection — old code could ship a micro-patch that checks
backups, but we do not control released versions retroactively, so documentation +
devtools command is the honest fallback). (2) Keep the migration *additive* for one
release before enabling legacy-key removal: release N writes canonical keys and
reads canonical-first-with-legacy-fallback but does *not* delete legacy keys;
release N+1 (after bake time with no corruption reports) enables deletion. This makes
release-N rollback trivially safe (old code still finds its keys). The cost is one
release of dual writes — cheap and worth it. (3) Dual-write period is time-boxed in
code (`REMOVE_LEGACY_AFTER = "2026-03-01"` style constant + TODO) so it cannot become
permanent.

### R3 — `storage` events do not fire in the writer tab (and Safari quirks)

**Risk:** The `storage` event fires in all same-origin tabs *except* the one that
wrote. Same-tab multi-frame setups (the segment `<iframe>` embeds in `Segment.jsx`
for RUNNABLE entries — same origin when served from the same dev/prod server) may or
may not receive events depending on the browser; Safari has historically been
inconsistent with `storage` events in iframes.

**Mitigation:** `sync.js` uses `BroadcastChannel("d5:v1")` as the primary transport
where available (all modern browsers except very old Safari), with `storage` events
as the fallback — BroadcastChannel *does* deliver to all contexts including same-tab
frames. The shell never depends on receiving its own broadcasts (the writer updates
its in-memory signal synchronously at `set` time; broadcasts are for *other*
contexts). The iframed RUNNABLE segment pages are legacy static files that do not
import `state/` at all, so iframe delivery semantics are irrelevant in practice —
noted here only to pre-empt the question. Tests use an injected event bus, not real
browser events, so they are deterministic across runners.

### R4 — Performance: validating + broadcasting on every keystroke

**Risk:** Naively persisting the composer draft or quiz answers on every keystroke/
click could cause jank: `JSON.stringify` of a 50-post feed is ~10–20 KB, trivial —
but Stream VOD metadata could reach hundreds of KB, and `localStorage.setItem` is
synchronous (blocks the main thread).

**Mitigation:** (1) Debounce: `useStore` persistence is synchronous for small slices
(<4 KB serialized, measured — favorites, recents, quiz answers) and debounced
(300 ms trailing) for large ones (feed, stream slices, guestbook). The in-memory
signal updates immediately in both cases, so UI responsiveness never waits for I/O.
(2) Slice granularity: Stream's keys stay separate slices (clips ≠ vods ≠ settings)
so a chat-settings tweak does not re-serialize VOD metadata. (3) A `perf` assertion
in tests: `store.set` on the largest realistic feed fixture completes in <16 ms on
the memory backend (serialization cost) — the localStorage syscall itself is
browser-bounded and out of our control, but serialization is the part we own.

### R5 — Private-mode / disabled-storage browsers

**Risk:** In Safari private mode (older versions) and hardened Firefox profiles,
`localStorage.setItem` throws on *every* write (or `localStorage` access itself
throws `SecurityError`). Today the app silently works session-only (all helpers
swallow errors). The new store must preserve that graceful degradation, not turn it
into crashes or nag banners.

**Mitigation:** `store.init()` probes the backend (write + read + remove a probe key
in try/catch); if probing fails, the entire store runs on the memory backend for the
session and sets `store.ephemeral = true`. No quota banners (nothing is failing —
there is simply no disk), no migration attempts, no sync subscriptions. `useStore`
works identically (signals + memory). One subtle behavior change: cross-tab sync is
silently unavailable — acceptable, since private windows are already isolated by the
browser. Tests: memory-fallback suite simulating a throwing backend end to end.

### R6 — Scope creep into "fix every tool's data model"

**Risk:** While migrating 9 tool files, the temptation is to "improve" each tool's
persisted shape (normalize the guestbook further, restructure Stream's clip format,
dedupe McGames stats). Each improvement is a second migration hazard stacked on the
first.

**Mitigation:** Hard rule, enforced in review: Phase 2 migrations are **byte-
preserving** except the guestbook `gbNorm` application (which is itself the legacy
behavior — `gbNorm` already runs on every legacy read today, so applying it at
migration time changes nothing observable). Any data-model improvement is filed as a
follow-up issue against the new slice (with a `v2` migration plan), never bundled
into the unification PRs. The PR template for Phase 2 includes the checkbox: "This
PR changes no persisted shape — characterization snapshots pass unmodified."

---

## 5. Rollout and next steps

### 5.1 Sequencing

- **After Idea 1 Phase 2** (composer extraction): the composer becomes the first
  `state/` consumer. If Idea 1 is delayed, Phase 1 can target `App.jsx` directly and
  rebase later — the `store.*` call sites move with the functions that contain them.
- **Before Idea 3** (per-tool split): tools should migrate to `useStore` while they
  are still 9 files (fewer move-then-edit conflicts). Idea 3's per-tool modules then
  import `state/` from day one.
- **Independent of Ideas 4–5** (data layer, servers): no shared files except
  `check.py` gates (additive, non-conflicting).

### 5.2 PR plan

| PR | Content | Size | Risk |
|---|---|---|---|
| #B1 | Phase 0: `storage-audit.py` + frozen inventory + characterization snapshots | Small (tooling) | None |
| #B2 | Phase 1: `state/` module + 5 test suites + shell migration + quota banner + `docs/STORAGE.md` | Large (~700 new, ~60 migrated) | Medium — first user-data touch; mitigated by R1/R2 dual-write |
| #B3–B5 | Phase 2: tool migrations in 3 batches (simple / guestbook+trip / stream) + allowlist shrinkage | 3× small-medium | Low each — mechanical, snapshots guard |
| #B6 | Phase 2 finale: delete `store.js`, close allowlist to zero, enable legacy-removal (or schedule N+1) | Small | Low — deletions only after green |
| #B7 | Phase 3: quiz slices + `game.best` + ViewCcna/ViewOsquiz resume UI + skipped-answer crash fix | Medium (~300 lines) | Low — additive state, guarded by new tests |

#B2 requires two reviewers (state-module owner + shell owner). #B3–B5 need one each.
#B6 must not merge until #B2 has baked for one release if the dual-write strategy
(R2) is adopted — the release train, not the PR queue, gates it.

### 5.3 Post-merge follow-ups (not in scope)

- **Settings/debug view.** `storageInfo()` + quarantine inventory + per-slice reset
  buttons would make a genuinely useful `#/settings/storage` page (and the first
  consumer of the diagnostics API outside tests). Effort ~0.5 day. Also the natural
  home for a future "export/import all d5 data" (JSON download/upload) — frequently
  requested for local-first apps, now trivially implementable as
  `Object.fromEntries(slices.map(serialize))`.
- **IndexedDB backend for Stream media metadata.** Only if `storageInfo()` telemetry
  (add anonymous size logging? — no, local-first means no telemetry; instead handle
  user quota reports) shows real pressure. The `backends.js` seam keeps this open
  without touching call sites. Note the async caveat from Alternative B: an IDB
  backend would need a sync-memory-cache + async-flush design to preserve the
  synchronous `store.get` contract — solvable (load eagerly at `init()`, flush
  debounced), but not free.
- **Feed post editing/deletion.** `Apps.jsx` guestbook already supports edits/pins/
  mutes on its own posts; the shell feed (`d5_feed`) supports neither. With the feed
  as a proper slice, adding edit/delete is a `store.update` + UI affordance. Tracked
  as a UX issue, not architecture.
- **Legacy-backup sweep + removal-timer.** The 30-day backup sweep and the
  `REMOVE_LEGACY_AFTER` dual-write expiry need calendar tracking, not just code
  TODOs — file issues with the target release numbers at #B2 merge time.

### 5.4 Definition of done

- [ ] `app/src/state/` exists with the 5 modules; `docs/STORAGE.md` documents the
      contract (key format, slice table, migration policy, quota behavior).
- [ ] Zero `localStorage`/`sessionStorage` references outside `app/src/state/`
      (check.py gate green, allowlist empty).
- [ ] `app/src/store.js` deleted; `sload`/`ssave`, `loadCheck`, App.jsx duplicates
      deleted (grep for `d5_fav|d5stream_|d5-trip-checklist` returns only
      `migrations.js` legacy readers + docs).
- [ ] All state test suites green (≥110 cases total); characterization snapshots pass
      through new code paths.
- [ ] Quiz resume works for CCNA + OS Picker (manual QA script: answer → reload →
      resume → complete → best recorded); skipped-question review renders without
      crash.
- [ ] Quota path manually verified (devtools storage pressure or a test-double story)
      showing evict → retry → banner, and exhausted → session-only banner.
- [ ] Cross-tab check: favorite in tab A appears in tab B's Following within 1 s;
      post in tab A appears in tab B's feed within 1 s.
- [ ] Dual-write/release plan for legacy-key removal documented in the #B6 PR
      description with target release numbers.

---

*End of Idea 2. Word-count target: ≥3000. Verify with the shell before submitting.*
