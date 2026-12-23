# Idea 4: A Data Layer and Content Pipeline for Quiz Banks, Trip Content, and Segments

**TL;DR:** d5's content currently ships as JavaScript source: `app/src/ccna-data.js`
(975 lines / 53 KB, 14 quizzes, 79 questions) is statically imported by `Games.jsx`
so the whole question bank lands in every visitor's initial bundle; `app/src/trip-
data.js` (269 lines / 31.6 KB, EN+DE trip content) mixes data, UI strings, and
storage keys (`LANG_KEY`, `initialLang`); and the 140-entry segment catalog exists
only as a runtime-fetched `app/public/catalog.json` with no build-time validation or
fallback. This proposal introduces a proper data layer: content lives as validated
JSON/YAML assets under `app/content/`, a schema-validated loader (`app/src/content/`)
fetches each dataset lazily with caching + offline fallback + integrity hashes, and
a build pipeline (`app/tools/build-content.py`) validates, bundles, and version-
stamps every dataset at build time. Estimated effect: CCNA + trip bytes leave the
initial bundle entirely (fetched on first visit to those tools, then cached);
content edits no longer require JS literacy or a code PR review process (schema
validation guards correctness); and the segment catalog gains a build-time snapshot
fallback so a missing `catalog.json` degrades instead of bricking the app.

---

## 1. The idea

### 1.1 What we build

**A. Content moves out of `src/` into `app/content/`.**

```
app/content/
  README.md                # content-authoring guide (who edits what, validation, preview)
  schema/
    quiz.schema.json       # JSON Schema for quiz banks (CCNA + future quizzes)
    trip.schema.json       # JSON Schema for trip content (days/legs/checklist/budget/sights)
    catalog.schema.json    # JSON Schema for the segment catalog (moved from implicit check.py rules)
    strings.schema.json    # JSON Schema for per-tool/per-locale UI strings (i18n seed)
  quizzes/
    ccna-itn-1-3.json      # one file per quiz (14 files; today's CCNADATA quizzes[] split up)
    ccna-itn-4-5.json
    …                      # … total 14
    index.json             # { quizzes: [{ id, title, file, questionCount, sha256 }] }
  trip/
    days.en.json           # TRIP.days (legs, times, sights)
    days.de.json           # TRIP_DE.days
    strings.en.json        # STR.en (UI labels)
    strings.de.json        # STR.de
    checklist.json         # checklist items + budget + sights metadata
    index.json             # { version, locales: ["en","de"], files: {…sha256} }
  catalog/
    catalog.json           # MOVED from app/public/catalog.json (source of truth lives here now)
  strings/                 # (seeded, not fully populated — the i18n workstream fills it)
    _template.en.json      # { "tool.<id>.<key>": "…" } shape exemplar
```

Design rules for the content tree:

1. Every dataset directory has an `index.json` manifest (file list + per-file
   `sha256` + dataset `version`). The loader fetches `index.json` first (small),
   then only the files the current view needs. Adding a 15th CCNA quiz means adding
   one JSON file + one index row — no JS edit, no bundle change.
2. Every JSON file validates against its schema at *build time* (pipeline) and its
   integrity hash is verified at *load time* (loader compares fetched bytes against
   the index hash — catches CDN/proxy corruption and partial writes, not just
   malice).
3. Content files are locale-suffixed (`.en.json`, `.de.json`) where localized. The
   loader resolves the active locale with fallback (`de` → `en` → key name), and
   the pipeline fails the build when a non-default locale is missing keys present
   in `en` (missing-translation gate with an explicit allowlist for intentionally
   untranslated strings).
4. `app/content/README.md` documents the authoring workflow in one page: edit JSON →
   `npm run content:check` (schema + hash refresh) → preview via dev server →
   commit. No JS knowledge required — a content contributor never opens `src/`.

**B. A typed loader in `app/src/content/`.**

```
app/src/content/
  index.js       # public API: loadQuiz(id), loadTrip(locale), loadCatalog(), prefetch()
  fetch.js       # cached fetch with index-manifest resolution + hash verification + retries
  cache.js       # CacheStorage-first wrapper with localStorage-metadata fallback + version purge
  fallback.js    # build-time embedded snapshots (last-resort when network + cache both miss)
  types.js       # JSDoc typedefs for Quiz/Question/TripDay/CatalogEntry (+ runtime shape guards)
```

Public API:

```js
import { loadQuiz, loadTrip, loadCatalog, prefetchDataset } from "../content/index.js";

// Quizzes: one quiz file per call (not the whole 79-question bank).
const quiz = await loadQuiz("ccna-itn-1-3");
// -> { id, title, description, questions: [{ q, options, answer, explain }] }

// Trip: locale bundle (days + strings + checklist for one locale).
const trip = await loadTrip("de");
// -> { days: [...], strings: {...}, checklist: [...], budget: {...} }

// Catalog: live fetch with snapshot fallback (Idea 1's resolveCatalog moves here).
const { entries, stale } = await loadCatalog();

// Prefetch (hover intent; fire-and-forget, populates cache):
prefetchDataset("quiz", "ccna-itn-4-5");
```

Loader semantics (each point tested, see Section 3):

1. **Cache-first with versioned purge.** `cache.js` stores fetched datasets in
   `CacheStorage` (`d5-content-v<BUILD_ID>` cache name) with the dataset version
   from `index.json`. A new build id purges old caches on activation (no stale
   content after deploy, no unbounded growth). Where `CacheStorage` is unavailable
   (older browsers, some private modes), the loader degrades to network + in-memory
   memo (per-session caching, no persistence) — never to failure.
2. **Retry with backoff, then fallback.** `fetch.js` retries twice (300 ms, 1200 ms)
   on network errors; on final failure it serves the embedded snapshot from
   `fallback.js` (generated at build time — the same snapshot Idea 1 embeds for the
   catalog, extended to quizzes + trip) and marks the result `stale: true` so views
   render a banner. The app therefore renders *something correct-but-older* in every
   failure mode except a first-visit with no network and no snapshot (impossible —
   snapshots ship in the bundle).
3. **Hash verification.** After fetching a dataset file, the loader SHA-256s the
   bytes (via `crypto.subtle`, with a pure-JS fallback for non-secure contexts)
   and compares against `index.json`. Mismatch → treat as fetch failure (retry,
   then snapshot). This is primarily a corruption detector (truncated writes,
   proxy mangling), not a security boundary — documented as such so nobody mistakes
   it for signature verification.
4. **Locale fallback chain.** `loadTrip("de")` fetches `days.de.json` +
   `strings.de.json`; any missing file or missing key falls back to the `en`
   asset per-key (not per-file — a half-translated file still renders, with the
   gaps in English and a dev-mode console warning listing them).

**C. A build pipeline in `app/tools/build-content.py`.**

```
npm run content:build   # validate + hash + emit index.json files + fallback.js snapshots
npm run content:check   # validate only (CI gate; fails on schema/translation/hash drift)
```

Pipeline stages:

1. **Validate:** every `app/content/**/*.json` (except `index.json`) against its
   `schema/*.schema.json` (Python `jsonschema` if available, else a vendored
   minimal validator covering the subset we use: types, required, enum, min/max,
   pattern — pinned to keep the toolchain dependency-free).
2. **Cross-check:** quiz ids unique across `quizzes/`; trip `days.en/de` leg-count
   parity (same itinerary structure, translated text may differ); catalog entries
   match segment dirs on disk (this absorbs half of today's `check.py` catalog
   assertions — see Idea 5 for the full check.py disentangling; the catalog half
   moves here, the registry half stays with the registry generator).
3. **Hash + index:** recompute per-file `sha256`, rewrite each `index.json`
   (`files: { name: { sha256, bytes } }`, `version` bumped iff any hash changed —
   content-addressed versions, no manual bumping).
4. **Snapshot:** emit `app/src/content/fallback.js` (generated, checked in):
   minified snapshots of `catalog.json`, each quiz index row (not full questions —
   snapshots cover metadata + the 3 most-visited quizzes' full text, configurable),
   and the trip EN bundle. Size budget: ≤40 KB source (enforced — the snapshot must
   not reintroduce the bundle problem it mitigates).
5. **Copy:** validated content + indexes copy to `dist/content/` (prod) and are
   served from `app/content/` in dev (Vite `publicDir` addition or a `repoServe`
   route — see Idea 5's server consolidation; this proposal only requires the
   *paths* `content/quizzes/…` to resolve in both environments).

**D. View migrations (thin).**

- `ccna/view.jsx` (post-Idea-3): replaces `import { CCNADATA }` with
  `const [quiz, setQuiz] = createSignal(null); onMount(() => loadQuiz(id))` +
  `<Suspense>` loading state + stale banner. Quiz *selection* screen loads only
  `quizzes/index.json` (14 rows, ~1 KB) instead of all 79 questions.
- `osquiz/view.jsx`: its 4 questions + scoring table are small enough to inline —
  but they move to `app/content/quizzes/os-picker.json` anyway for uniformity
  (one quiz format, one QuizRunner consumer shape, one validation path). Size is
  not the reason; uniformity is.
- `trip/view.jsx`: replaces the `trip-data.js` import with `loadTrip(lang())`;
  `LANG_KEY`/`initialLang` move to the Idea 2 `trip-lang` slice (re-exported from
  `trip-data.js` during transition, then deleted). Checklist/budget/sights render
  from the loaded bundle.
- `Segment` route (Idea 1): `loadCatalog()` replaces the raw `catalog.json` fetch;
  snapshot fallback + stale banner come free.

### 1.2 What we explicitly do not do

- We do **not** build a CMS, an admin UI, or a content-editing surface. Authors edit
  JSON in their editor with schema-aware autocomplete (the `$schema` pointer +
  checked-in schemas give VS Code validation + hover docs for free). A web editor is
  a separate product decision.
- We do **not** translate anything.** The `.de.json` trip files move verbatim; the
  prior review's i18n finding (mixed DE/EN strings *inside views*) is a view-layer
  concern for the i18n workstream. This proposal only ensures the *pipeline* knows
  about locales (fallback chains, missing-key gates) so that workstream has
  somewhere to land.
- We do **not** change the CCNA question content, the trip itinerary, or the catalog
  entries' semantics. The JSON split is byte-preserving at the data level (verified
  by a round-trip test: `CCNADATA === reassemble(split(CCNADATA))` on the base
  commit).
- We do **not** introduce YAML/TOML/Markdown-frontmatter authoring. JSON is duller
  than YAML but needs no parser dependency in the browser, no indentation-discipline
  failures, and `JSON.parse` error positions are good enough with the pipeline's
  file/line reporting. Authors who hate JSON can use the schema-guided editor
  support; the format stays JSON.
- We do **not** put user-generated content (feed posts, guestbook, Stream clips)
  through this pipeline. The content layer is for *shipped* datasets (maintainer-
  authored, versioned, cached); user data stays in Idea 2's state slices. The
  boundary rule: if the bytes ship in git, they go through `build-content.py`; if
  the bytes originate in a browser, they go through `state/`.

### 1.3 Data-flow architecture

```
maintainer edits app/content/**/*.json
        │  (git commit)
        ▼
build-content.py: validate → cross-check → hash/index → snapshot → copy to dist/
        │                                              │
        ▼                                              ▼
  CI gate (content:check)                    dist/content/** (served assets)
        │                                              │
        └──────────────┬───────────────────────────────┘
                       ▼
        browser: loadQuiz/loadTrip/loadCatalog
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
   CacheStorage   network fetch   fallback.js
   (versioned)    (+hash verify)  (embedded snapshot)
          └────────────┼────────────┘
                       ▼
              view renders { data, stale }
```

---

## 2. Justification

### 2.1 Problem statement

**Content-as-code inflates the bundle and the review process.** `ccna-data.js`
(53,035 bytes, 975 lines: `CCNADATA.quizzes[14].questions[79]` with options,
correctAnswer, explanation) is imported at `Games.jsx` line 4 — unconditionally,
statically, for every visitor. A user opening the BMI calculator downloads 79 CCNA
questions they will never see. The same file must be parsed (not just downloaded)
before first paint, since it is in the entry graph. `trip-data.js` (31,576 bytes)
is marginally better (imported only by `Trip.jsx`) but still ships both locales +
all 5 tabs' content to every Trip visitor regardless of locale or tab. Together the
two datasets are ~85 KB of source (~25–30 KB gzip est.) that no first-paint route
needs.

**Data, strings, and logic share files.** `trip-data.js` exports `TRIP`, `TRIP_DE`
(itinerary data), `STR` (UI labels in two locales), `TABS` (navigation structure),
`LANG_KEY` (a storage key!), and `initialLang()` (a storage *reader* — it touches
`localStorage` at import-adjacent call time). A translator editing German day
descriptions must open a JS module containing storage logic; a developer changing
the language-persistence behavior must touch the file translators edit. The
merge surface is shared for no reason. `ccna-data.js` is cleaner (pure data) but
still JS-wrapped: editing a question requires matching JS object syntax (trailing
commas, quote escaping — the file already contains encoding-mangled sequences like
`gem���Y` and `fǬr` suggesting past encoding incidents that a validated pipeline
with explicit UTF-8 handling would have caught).

**The catalog has no build-time existence.** `app/public/catalog.json` (140 entries;
currently deleted from the working tree) is a runtime asset fetched by
`ensureCatalog()` (App.jsx lines 16–23). Nothing validates it at build time except
`check.py`'s post-hoc assertions (which crash outright when the file is missing —
`json.loads(...read_text...)` at line 24 with no guard, per prior review). Nothing
embeds a fallback. The failure mode for "catalog.json missing or corrupt" is a
total app outage (lines 649–650 gate the entire shell). For a static super-app
whose core promise is "works offline from one deploy," the registry of all content
being a single unguarded runtime fetch is the architectural contradiction at the
heart of the last outage.

**Content changes require code review.** Fixing a typo in a CCNA explanation today
means editing a 975-line JS file, in a PR reviewed as code, invalidating the JS
bundle cache for all users. There is no distinction between "changed a question"
(content, cache-bust only the quiz file) and "changed the quiz runner" (code,
cache-bust the chunk). Every content edit pays the code-deploy cost, and every code
reviewer must skim content diffs.

**No locale infrastructure.** The `.de`/`en` split in `trip-data.js` is a one-off
convention (suffixed const names) with no loader support (both locales ship always),
no fallback (a missing German string is `undefined`, rendered as blank — or worse,
`STR[lang()][k]` throws when the whole key is absent), and no completeness gate
(nothing reports untranslated keys). The next localized tool will invent its own
convention. The i18n workstream (prior-review theme 5) needs a floor to stand on;
this proposal pours it.

### 2.2 Repo evidence (inspected file bodies)

- `app/src/ccna-data.js` (53,035 bytes; head read + prior-review full read): single
  `export const CCNADATA = { quizzes: [14 × { id, title, description, questions:
  [{ question, options[4], correctAnswer, explanation }] }] }`. 79 questions total.
  German-language content. Imported only by `Games.jsx` line 4 (verified via the
  sampled import blocks — no other module references `CCNADATA`). Self-contained:
  zero imports, zero logic — the ideal extraction candidate (pure data already,
  just in the wrong format and location).
- `app/src/trip-data.js` (31,576 bytes; head read): `TRIP.days[5+]` with timed legs
  (`['05:30', 'Alarm in Hanau…']` pairs), `TRIP_DE` mirror, `STR = { en: {...}, de:
  {...} }`, `TABS`, `LANG_KEY`, `initialLang()`. Imported only by `Trip.jsx`
  (verified). Mixed concerns per Section 1 (data + strings + storage). Note the
  encoding-mangled sequences visible in the sampled head (`�?\"`, `��'`) — the file
  has already suffered at least one encoding incident, supporting the pipeline's
  explicit-UTF-8 handling.
- `app/src/tools/Trip.jsx` (5,612 bytes; head read): `import { TRIP, TRIP_DE, STR,
  TABS, LANG_KEY, initialLang } from "../trip-data.js"` — consumes all six exports
  including the storage key + reader. `loadCheck()` reads `d5-trip-checklist`
  directly (Idea 2 moves this). Language toggle writes `LANG_KEY` directly.
- `app/src/tools/Games.jsx` line 4: `import { CCNADATA } from "../ccna-data.js"`.
  `ViewCcna` consumes it synchronously (quiz selection + runner inline). No
  loading state exists because none was needed for a static import — the loader
  migration must add one (Suspense + skeleton), which is also the moment the
  stale-banner and error states arrive.
- `app/public/catalog.json`: absent from the working tree (prior-review evidence:
  among the 262 deletions). `App.jsx` lines 16–23 fetch it at startup; lines
  649–650 render the outage screen when it fails. `check.py` line 24 reads it
  unguarded (crash, not FAIL, when missing). `app/tools/` contains `check.py`
  (validates catalog), `rename-projects.py`, `slug-map.json` — but no generator
  (prior-review finding 10; Idea 5 owns the generator, this proposal owns the
  catalog's *consumption* path: schema + loader + snapshot).
- `app/public/` (listed): `launch/` + `trip-assets/` subdirs exist — static assets
  already ship from `public/` (Trip images referenced as `trip-assets/like-sign.jpg`
  in the data). Content JSON under `dist/content/` follows the established static-
  asset pattern; no new serving concept.
- `app/tools/check.py` lines 24–53: catalog assertions (non-empty, field set,
  unique slugs, paths exist, flag drift, folder coverage). These are *content*
  assertions living in a *code* gate — Section 3 moves the content-shaped half
  into `build-content.py` (same assertions, better home, file/line errors), leaving
  check.py the code-shaped half (registry freshness, import direction, brace
  balance).

### 2.3 Alternatives considered

**Alternative A: Keep JS modules, just `import()` them lazily.** Convert
`ccna-data.js` to a dynamic import (`await import("../ccna-data.js")` inside
ViewCcna). One-line bundle fix, zero pipeline. Tempting — and explicitly the
*fallback* if the pipeline schedule slips (Section 3, Phase 1 includes it as step
0). As the end state it preserves every other problem: content-as-code review,
no schema validation (a malformed question still ships — today nothing checks that
`correctAnswer < options.length`, and an out-of-range index renders `undefined` as
the "correct" option), no locale machinery, no integrity hashes, no per-quiz
granularity (one 53 KB chunk instead of 14 small files), no translator-friendly
format. Verdict: do it as the 10-minute stopgap, then build the pipeline.

**Alternative B: Headless CMS / external content service.** Store quizzes/trip/
catalog in a CMS (Contentful, Sanity, or a git-backed headless store) and fetch at
runtime. Pros: real authoring UX, versioning, previews. Cons: introduces a network
dependency into a local-first static app (the offline story dies — the app's core
differentiator per `vision.md`/`architecture.md`); adds auth/billing/availability
surface; content becomes undeployable atomically with code (CMS drift vs bundle
drift — strictly worse than today's single-repo drift); and 79 quiz questions do
not need a CMS. Verdict: reject. The git + pipeline workflow is the local-first
CMS; revisit only if non-technical authors need a GUI (no such requirement exists).

**Alternative C: SQLite/WASM or IndexedDB dataset.** Bundle content as a queryable
database (e.g. `sql.js` with a quizzes table). Pros: querying power (search across
questions, random drills). Cons: ~1 MB WASM runtime to query 85 KB of JSON; async-
only APIs complicate the quiz views; authoring moves from JSON to SQL migrations
(worse for translators); no evidence any view needs relational queries (quiz access
is by-id, trip access is whole-locale, catalog access is whole-list + filter —
all trivially served by JSON + `Array.filter`). Verdict: reject. If cross-question
search ever ships, a build-time inverted index (JSON) beats a runtime database.

**Alternative D: One big `content.json` instead of per-file datasets.** Single asset,
single fetch, single cache entry. Simpler loader (no index manifests, no per-file
hashes). Problem: granularity loss — visiting one CCNA quiz downloads all 14 +
trip + catalog (~120 KB) instead of one quiz (~4 KB); cache invalidation is
all-or-nothing (a trip typo busts the quiz cache); and the file grows unboundedly
with each new dataset (the next 5 quizzes + 3 trip locales + strings push it past
500 KB). The per-file design costs one small manifest fetch per dataset visit and
pays back on every subsequent visit. Verdict: reject; per-file with manifests is
the standard shape for a reason (code splitting for data).

### 2.4 Expected impact

- **Bundle:** −85 KB source (~25–30 KB gzip est.) from the entry graph immediately
  (Phase 1 stopgap), then −100% of dataset bytes from *all* JS chunks (content
  ships as fetched JSON, never bundled — except the ≤40 KB snapshot, which is
  metadata + top-3 quizzes, not the full bank).
- **Correctness:** schema validation catches malformed content at build time with
  file/line errors (today: silent runtime misbehavior). New gates: answer-index
  range, options-length uniformity, unique quiz/question ids, locale key parity,
  catalog↔disk consistency (moved, not dropped).
- **Authoring:** content PRs touch only `app/content/` (reviewable by non-JS
  reviewers; diff stats show content vs code separately); translators work in
  locale-suffixed JSON with editor schema support; adding a quiz is one file + one
  index row (pipeline fills hashes automatically).
- **Resilience:** every dataset view renders in all four states (fresh / cached /
  stale-snapshot / error-with-retry) instead of today's two (loaded / total-outage).
  The catalog outage class that bricked the app is structurally eliminated.
- **i18n readiness:** locale-suffixed assets + fallback chain + missing-key gate
  give the i18n workstream its loading and validation foundation; per-tool
  `strings/` adoption becomes incremental per tool, not a flag day.

---

## 3. Implementation plan

### Phase 0 — Stopgap + round-trip oracle (0.5 day)

1. **Step 0 (the 10-minute stopgap, Alternative A):** convert the two static dataset
   imports to lazy imports (`Games.jsx`: `const CCNADATA = await import(
   "../ccna-data.js")` inside ViewCcna's mount; `Trip.jsx`: same for trip-data).
   This lands immediately (own micro-PR) so the bundle win is banked before the
   pipeline exists. Reverted (replaced, really) in Phase 3 when the JSON loader
   arrives — the stopgap leaves no residue.
2. Write the round-trip oracle: a script `app/tools/content-split.py --verify` that
   (a) loads `ccna-data.js` (via node, stripping the `export const` wrapper) and
   `trip-data.js`, (b) performs the planned JSON split in memory, (c) reassembles,
   (d) deep-compares against the originals. Byte-equality at the data level
   (modulo key order) is the correctness definition for the Phase 1 split. Run on
   the base commit; freeze the canonical JSON serialization (sorted keys, 2-space
   indent, LF, trailing newline, UTF-8 without BOM) so all future diffs are clean.
3. Decide the encoding truth: run `file` + a Python strict-UTF-8 read over both
   dataset files; repair any mojibake found (the `���Y`/`fǬr` sequences) *before*
   the split, as a standalone content PR with before/after review by a German
   speaker. The split must not canonize corrupt bytes (same lesson as Idea 1's
   bootstrap risk).

### Phase 1 — Content tree + schemas + pipeline (2 days)

1. Create `app/content/` per Section 1.1: run the split script for real (14 quiz
   files + trip locale files + `catalog/` move + `strings/_template.en.json`),
   generating `index.json` manifests with fresh hashes.
2. Write the four JSON Schemas (`quiz`, `trip`, `catalog`, `strings`). Quiz schema
   highlights:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://d5.local/schema/quiz.schema.json",
  "type": "object",
  "required": ["id", "title", "questions"],
  "properties": {
    "id": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$" },
    "title": { "type": "string", "minLength": 1 },
    "description": { "type": "string" },
    "questions": {
      "type": "array", "minItems": 1,
      "items": {
        "type": "object",
        "required": ["question", "options", "correctAnswer"],
        "properties": {
          "question": { "type": "string", "minLength": 1 },
          "options": { "type": "array", "minItems": 2, "items": { "type": "string" } },
          "correctAnswer": { "type": "integer", "minimum": 0 },
          "explanation": { "type": "string" }
        }
      }
    }
  }
}
```

   Plus pipeline-level (non-schema) assertions: `correctAnswer < len(options)`
   per question; options count uniform within a quiz (warn if mixed 3/4-option
   quizzes — allowed but flagged); question text unique within a quiz (catches
   copy-paste duplicates); quiz ids unique across the bank.

3. Write `app/tools/build-content.py` (stages per Section 1.1C): validate →
   cross-check → hash/index → snapshot → copy. Decisions:
   - `jsonschema` dependency: try import, fall back to a vendored ~150-line
     subset validator (documented subset; schemas use only the subset so both
     paths agree — a test runs both validators over all content + a corpus of
     invalid fixtures and asserts identical verdicts).
   - Snapshot budget: `fallback.js` ≤ 40 KB source, enforced by the pipeline
     itself (fails the build with the overage + the largest snapshot entries, so
     the fix is "narrow the snapshot config," not a mystery).
   - Determinism: index/snapshot output is byte-deterministic (sorted keys, fixed
     float formatting) so content-unchanged rebuilds produce zero diff — verified
     by a CI check (build twice, `diff` clean).
4. Move the catalog content assertions out of `check.py` (lines 24–53) into the
   pipeline's cross-check stage: non-empty, field set, unique slugs, paths exist,
   flag drift, folder coverage — identical assertions, new home, file/line errors
   (catalog row numbers instead of "first 3 slugs"). `check.py` keeps a thin
   delegation (`content:check` passes) so one command still gates everything.
   (Coordinates with Idea 5: if Idea 5's catalog *generator* lands first, the
   pipeline validates generator output instead of hand-maintained JSON — the
   validation stage is source-agnostic by design.)
5. `app/content/README.md` (1 page): authoring workflow, schema pointers, locale
   rules, preview command, PR conventions (content-only PRs labeled `content/`).
6. Tests (pipeline): schema unit tests (valid fixtures pass; ~20 invalid fixtures —
   missing fields, bad ids, out-of-range answers, duplicate ids, wrong types —
   fail with file/line); round-trip test (split→reassemble equals base datasets);
   determinism test (double-build diff clean); snapshot-budget test (artificially
   inflated fixture trips the 40 KB gate); cross-check tests (catalog drift
   fixtures fail with row numbers).

Acceptance: `content:check` green on the new tree; `content:build` emits indexes +
snapshot + `dist/content/`; round-trip test passes; check.py delegation green.

### Phase 2 — Loader + cache + fallback (1.5 days)

1. Write `app/src/content/{fetch,cache,fallback-reader,types}.js` + `index.js`
   per Section 1.1B. Key implementation notes:
   - `fetch.js`: `fetchJson(url, { retries: [300, 1200], hash })` — framework-free,
     injectable `fetch` + `hasher` params for tests (no network in unit tests).
   - `cache.js`: CacheStorage wrapper with feature detection + memory fallback;
     cache name includes build id (`import.meta.env.VITE_BUILD_ID`, written by the
     pipeline into `app/src/content/build-id.js` at build time — falls back to
     `"dev"`); `purgeOldCaches()` on init.
     `crypto.subtle` SHA-256 with a pure-JS SHA-256 fallback (~60 lines, vendored,
     used only in non-secure contexts where `subtle` is unavailable — localhost
     included, so the fallback is exercised in dev and therefore tested for real).
   - `types.js`: JSDoc typedefs + `isQuiz`/`isTripBundle`/`isCatalog` runtime
     guards (used by the loader to validate fetched payloads before caching —
     never cache a shape-invalid response, even if the hash matched, because the
     index itself could be stale relative to a code-side shape change; version
     field in the index guards the common case, runtime guards catch the rest).
2. Wire serving paths: dev (`vite.config.js` `repoServe` or `publicDir` — defer to
   Idea 5's server consolidation for the mechanism; this proposal asserts only the
   *contract*: `GET /content/<dataset>/…` resolves in dev and prod) + prod
   (`server.py` static route for `/content/`, same anchoring discipline as
   `/segments/`).
3. Tests (loader, all with injected fakes — no network, no real CacheStorage):
   - fetch: success, retry-then-success (2 failures + success), retry-exhausted →
     snapshot, hash-mismatch → retry-then-snapshot, shape-invalid → snapshot +
     quarantine log.
   - cache: hit (no fetch), miss-then-fill, version purge (old build id dropped),
     unavailable-CacheStorage → memory path.
   - locale: de-complete, de-partial (per-key en fallback + dev warnings),
     de-missing-file (whole-file en fallback).
   - catalog: live-ok (`stale:false`), live-fail → snapshot (`stale:true`),
     snapshot-older-version warning.
   - Target: ~50 loader cases, all deterministic (fake timers for backoff).

Acceptance: loader test suite green; a demo page (`#/content-demo`, temporary,
deleted before merge — or a Storybook-style test host if one exists by then) shows
all four dataset states per dataset by toggling fakes; serving contract verified in
dev + `server.py` prod-mode (`/content/quizzes/index.json` 200s in both).

### Phase 3 — View migrations + JS deletion (1.5 days)

1. `ccna/view.jsx`: quiz-selection screen loads `quizzes/index.json` only; quiz
   runner `loadQuiz(id)` per selection with Suspense skeleton + stale banner +
   retry button. QuizRunner (Idea 3) receives `questions` as props — unchanged
   interface, new data source.
2. `osquiz/view.jsx`: loads `quizzes/os-picker.json` (same shape, same runner).
3. `trip/view.jsx`: `loadTrip(lang())` + locale-fallback rendering; delete the
   `trip-data.js` import; `LANG_KEY`/`initialLang` → Idea 2 slice (compat
   re-export first, deletion after).
4. `Segment`/catalog consumers: `loadCatalog()` replaces raw fetch (or Idea 1's
   `resolveCatalog` delegates to it — one line).
5. Delete `app/src/ccna-data.js` + `app/src/trip-data.js`; add a check.py gate
   (no `*-data.js` in `src/` — datasets live in `content/`).
6. Prefetch wiring: quiz-selection hover → `prefetchDataset("quiz", id)`; Trip
   language toggle → prefetch the other locale in idle time (`requestIdleCallback`
   with `setTimeout` fallback).

Acceptance: grep `ccna-data|trip-data` in `src/` returns only the loader + compat
shims (then nothing after shim removal); bundle audit shows zero dataset bytes in
JS chunks (sentinel grep for a rare question string in `dist/assets/*.js` clean);
goldens green (quiz + trip + segment routes); content-only edit drill (change one
explanation → rebuild → only that quiz file's hash changes in the index diff).

### Files touched (summary)

| Action | Files |
|---|---|
| Create | `app/content/**` (~25 JSON + 4 schemas + README), `app/src/content/*.js` (6), `app/tools/build-content.py`, pipeline + loader tests |
| Migrate | `ccna/view.jsx`, `osquiz/view.jsx`, `trip/view.jsx`, catalog consumers (4 view touchpoints) |
| Delete | `app/src/ccna-data.js`, `app/src/trip-data.js` (after Phase 3), `app/public/catalog.json` (moved to `app/content/catalog/`) |
| Update | `app/tools/check.py` (catalog assertions → delegation + no-data.js gate), `app/vite.config.js` + `app/server.py` (content routes — mechanism per Idea 5), `dist/` (build output, gitignored) |
| Unchanged | QuizRunner, state slices, registry API, styles, tool engines |

### Test matrix (all phases)

| Suite | Scope | Cases | Gate |
|---|---|---|---|
| Round-trip oracle | ccna-data + trip-data split | deep-equality vs base | Phase 1 merge (blocks split) |
| Pipeline schema tests | 4 schemas × valid/invalid fixtures | ~40 | Phase 1 merge |
| Pipeline cross-checks | catalog drift, id uniqueness, locale parity | ~15 | Phase 1 merge |
| Determinism + budget | double-build diff, 40 KB snapshot gate | 2 + fixtures | Phase 1 merge |
| Loader tests (fakes) | fetch/cache/locale/catalog paths | ~50 | Phase 2 merge |
| View migration goldens | ccna/osquiz/trip/segment routes | goldens + 4-state demo | Phase 3 merge |
| Content-edit drill | one-explanation change → index diff | 1 e2e | Phase 3 merge |
| Sentinel grep | zero dataset bytes in JS chunks | 3 sentinels × chunks | Phase 3 merge |

---

## 4. Risks and mitigations

### R1 — The split corrupts content (encoding, dropped fields, reordered options)

**Risk:** The mechanical split of `ccna-data.js` (975 lines) into 14 files can
introduce errors no test catches if the oracle itself is wrong: mojibake already
present (`���Y`) gets normalized differently in two places; an option array gets
reordered (changing which index is correct!); `correctAnswer` survives as a string
instead of a number. An option-reorder bug is catastrophic and silent: the quiz
still renders, but the "correct" answer is wrong — users learn false facts.

**Mitigation:** (1) The round-trip oracle (Phase 0) is invoice-grade: it compares
*ordered* option arrays and *typed* answer indexes, not just sets — any reorder or
type coercion fails loudly. (2) The pipeline's per-question assertions
(`correctAnswer < len(options)`, options unique within a question) catch the
mechanical corruption classes. (3) A human content review of the split diff is
required (reviewer checks a random sample of 3 quizzes question-by-question against
the base file — 15 minutes, documented in the PR). (4) Post-merge, the CCNA goldens
(answer every question in every quiz per the *data's* correctAnswer, assert 100%
score) pin the data→runner contract end to end — any future content corruption that
breaks answer alignment fails CI. (5) Encoding: Phase 0 step 3 repairs mojibake
*before* the split with German-speaker review; the pipeline enforces strict UTF-8
reads (no `errors="replace"` anywhere in content handling — a decode error fails
the build with the file/byte offset).

### R2 — Async loader regresses perceived performance (spinners everywhere)

**Risk:** Today's quiz/trip views render synchronously (data is imported). The
loader introduces fetch latency: quiz selection waits on `index.json`, quiz start
waits on the quiz file, trip waits on the locale bundle. On slow networks each hop
adds a visible spinner, and the cure (perceived slowness) feels worse than the
disease (bundle bytes) for users who actually use these tools.

**Mitigation:** (1) Cache-first means repeat visits are instant (CacheStorage hit,
no network). The spinner tax applies to first-visit-per-dataset only. (2) Prefetch
covers the predictable hops: quiz-selection screen prefetches all 14 quiz files in
idle time after rendering the index (14 × ~4 KB = ~56 KB, pipelined — cheaper than
the 53 KB static import it replaces, and off the critical path); Trip prefetches
the inactive locale. (3) Skeletons, not spinners: loading states render content-
shaped skeletons (question-card outlines, day-timeline rails) so layout does not
shift when data arrives — perceived latency drops even when actual latency does
not. (4) Measure: the Phase 3 acceptance drill includes a first-visit timing trace
(quiz click → interactive) on simulated Fast-3G, budget ≤2 s; if exceeded, the
knob is snapshot widening (embed the top-3 quizzes fully instead of metadata-only —
trades ≤15 KB bundle for zero-latency first render of the popular quizzes).

### R3 — CacheStorage + version purge edge cases

**Risk:** Cache versioning by build id assumes every deploy bumps the id. A deploy
pipeline that reuses ids (or a dev server with the `"dev"` fallback id serving
changing content) serves stale datasets indefinitely. Conversely, an aggressive
purge (delete all `d5-content-*` on every load) defeats caching. Private-mode
browsers without CacheStorage silently lose persistence (acceptable) — but the
fallback must actually work, not throw.

**Mitigation:** (1) Build-id generation is pipeline-owned: `VITE_BUILD_ID =
content_version + "." + code_version` (content hash prefix + git short SHA) —
content-only deploys still rotate the cache, and identical rebuilds reuse it.
(2) Purge is conservative: on init, delete caches whose id differs from current,
keep current. An id-reuse deploy is indistinguishable from "no content
change" — which is *correct* behavior (same bytes, keep cache). (3) The memory
fallback path is the *default* in tests (CacheStorage faked absent in half the
suite), so it cannot rot. (4) A `?_nocache` query param bypasses cache for
debugging (documented in README, stripped from prefetches).

### R4 — Schema subset divergence (vendored validator vs jsonschema)

**Risk:** The pipeline tries `import jsonschema` and falls back to a vendored
subset validator. If CI has jsonschema but a contributor's machine does not (or
vice versa), the two validators could disagree on an edge case (e.g. `pattern`
with an obscure regex feature, `minItems` on non-arrays), producing
"passes locally, fails in CI" (or the reverse).

**Mitigation:** (1) Schemas use only the documented subset (types, required, enum,
min/maxLength, min/maxItems, minimum/maximum, pattern with RE2-safe expressions,
nested objects/arrays — no `oneOf`/`if`/`$ref` cycles). The subset list lives in
the schema README and a test asserts no schema file uses keywords outside it
(simple JSON key scan). (2) The dual-verdict test (both validators over all content
+ all invalid fixtures, asserting identical pass/fail) runs in CI *and* is part of
the pipeline's self-test (`build-content.py --selftest`), so divergence fails
loudly wherever it appears. (3) Long-term: if jsonschema proves universally
available in the project's Python environments, delete the vendored fallback
(tracked follow-up — but the subset discipline stays regardless, since editor
schema support also varies by keyword).

### R5 — Snapshot staleness misleads users

**Risk:** The embedded snapshot is, by definition, older than live content the
moment any dataset changes post-build... no — the snapshot is built *from* the
same content tree as the served assets, so at deploy time snapshot == live. The
real staleness window: a user with a cached *old app shell* (old snapshot) visiting
after new content deployed, while offline. They see old questions labeled fresh
(no staleness signal fires, because the loader cannot know live content changed
without fetching). A CCNA learner could study outdated questions without knowing.

**Mitigation:** (1) Every snapshot carries its `builtAt` + `contentVersion`; views
render a subtle "content updated <date>" line from the *served index* whenever
online (freshness signal), and the snapshot path renders "offline snapshot from
<date>" (staleness signal). The misleading case (offline + old shell) therefore
shows "offline snapshot from <old date>" — honest, if not ideal. (2) Snapshot
content is metadata + top-3 quizzes only; the long tail (11 quizzes) has no
snapshot and renders the error-with-retry state offline instead of stale data —
fail-soft beats silent-stale for rarely visited content. (3) Document the policy in
README: snapshots are an offline bridge for offline rendering, not a content
archive; learners needing guarantees check the version line.

### R6 — Coordination with Idea 5's catalog generator (who owns catalog.json?)

**Risk:** This proposal moves `catalog.json` into `app/content/catalog/` and
validates it in `build-content.py`; Idea 5 proposes *generating* it from segment
dirs. If both land naively, the generator writes a file the pipeline validates —
fine — but ownership of the *source of truth* (hand JSON vs generated) and the
*file location* (who writes where, who runs first) can easily double-book or gap.

**Mitigation:** Clean interface contract, agreed before either PR merges:
`build-catalog.py` (Idea 5) *writes* `app/content/catalog/catalog.json` from disk
state; `build-content.py` (this proposal) *validates* it like any other content
file and *consumes* it downstream (indexes, snapshots, loader). Order: catalog
build runs first (`npm run content:build` invokes it as stage 0 when segment dirs
changed — or always; it is fast). Validation is source-agnostic (assertions, not
authorship checks), so whichever lands first works standalone: pre-generator, the
pipeline validates hand-maintained JSON; post-generator, it validates generator
output with zero changes. The two PRs touch different files except the delegation
line in `check.py` (merge-trivial).

---

## 5. Rollout and next steps

### 5.1 Sequencing

- **After Idea 3 Phase 3 batches for ccna/osquiz/trip** (tool directories exist):
  the view migrations in Phase 3 here target `ccna/view.jsx` etc. If Idea 3 is
  delayed, migrate `Games.jsx`/`Trip.jsx` call sites directly and rebase — the
  loader API is location-agnostic (4 touchpoints, small diffs either way).
- **Independent of Ideas 1–2** except: catalog-consumer migration prefers Idea 1's
  `loadCatalog` seam (one-line delegation), and trip-lang prefers Idea 2's slice
  (compat re-export covers the gap). Neither blocks.
- **With Idea 5** per R6's contract (generator writes, pipeline validates).
  Either order works; the validation stage is source-agnostic.

### 5.2 PR plan

| PR | Content | Size | Risk |
|---|---|---|---|
| #D0 | Phase 0 step 0: lazy-import stopgap (Alternative A) | Tiny (~10 lines) | None — pure win, reverted in #D4 |
| #D1 | Phase 0 oracle + encoding repair (content PR, German review) | Small (tooling + bytes) | Low — oracle guards |
| #D2 | Phase 1: content tree + 4 schemas + `build-content.py` + README + pipeline tests | Large (~25 JSON + ~500 py + tests) | Medium — big bang; mitigated by oracle + human sample review |
| #D3 | Phase 2: loader + cache + fallback + 50 tests + serving contract | Medium (~600 lines) | Low — new code, faked tests, temp demo page |
| #D4 | Phase 3: 4 view migrations + JS deletions + gates + drills | Medium (~300 lines) | Low-medium — goldens + sentinel grep guard |

#D2 requires two reviewers (content/schema owner + pipeline owner) plus the German
content-sample check. #D3 needs one (loader owner). #D4 needs one + the content-edit
drill sign-off. #D0 can fast-track (single reviewer, no tests beyond the bundle
delta).

### 5.3 Post-merge follow-ups (not in scope)

- **Cross-question search index.** Build-time inverted index over quiz questions
  (`search-index.json`, ~10 KB) enabling "find every question mentioning OSPF"
  across all 14 quizzes. Needs the content tree (this proposal) + a search UI
  (new). Effort ~1 day. Frequently requested shape for study tools.
- **Random-drill mode.** QuizRunner prop (`mode: "sequential" | "random" |
  "weak-only" backed by Idea 2 best/attempt history). Data-ready after this
  proposal; pure view feature.
- **Trip media pipeline.** `trip-assets/` images are currently unoptimized
  originals. A content-pipeline image stage (resize + WebP + responsive `srcset`
  generation with hashed filenames) would cut Trip's media weight substantially.
  Needs a Python imaging dependency (Pillow) or a node sharp step — toolchain
  decision, tracked separately.
- **Catalog enrichment.** With the catalog validated per build, add derived fields
  (reading-time estimates for READMEs, segment activity recency from git log,
  broken-link checks for segment docs) as pipeline warnings (not errors — advisory
  tier). Improves the Segments shelf without touching views.
- **Strings adoption.** `strings/_template.en.json` seeds per-tool UI-string
  extraction for the i18n workstream. Each tool's migration is an independent
  small PR (extract literals → `strings/<id>.en.json` → loader → render) —
  the directory for it exists from #D2 onward.

### 5.4 Definition of done

- [ ] `app/content/` holds quizzes (14+1 files), trip (5+1 files), catalog,
      strings template, 4 schemas, README.
- [ ] `content:check` green in CI; double-build determinism verified; snapshot ≤
      40 KB enforced by the pipeline.
- [ ] Loader suite green (~50 cases, faked network/cache/timers, no flakes).
- [ ] `ccna-data.js` + `trip-data.js` deleted; no-`data.js` gate green; sentinel
      grep (rare question string) clean across all JS chunks.
- [ ] Quiz + trip + segment goldens green; 4-state demo verified per dataset
      (fresh/cached/stale-snapshot/error-retry).
- [ ] Content-edit drill passes (one-explanation change → only that file's hash in
      the index diff; served quiz shows the edit after rebuild).
- [ ] First-visit Fast-3G trace for quiz-start ≤ 2 s (or snapshot-widening
      follow-up filed with measurements).
- [ ] `GET /content/…` 200s in both dev (`vite.config.js`) and prod (`server.py`)
      with anchored paths (no traversal — Idea 5's server work adopts the route).

---

*End of Idea 4. Word-count target: ≥3000. Verify with the shell before submitting.*
