# Idea 2: Virtualized Lists and Indexed Search at Catalog Scale

**TL;DR:** The d5 shell renders every search result and every catalog card
into the DOM at once and recomputes the full filter-plus-sort on every
keystroke: `Segments` in `app/src/App.jsx` (lines 352–378) sorts all 140
entries and renders all 140 cards per keystroke with no debounce, and
`searchAll` (lines 188–195) lowercases and substring-scans every tool and
every segment per keystroke with no index. At 140 segments this is merely
wasteful; at 500+ segments — the trajectory the porting program implies —
it becomes visible input lag and multi-thousand-node DOMs on phones. This
proposal introduces a small rendering-scale layer: a dependency-free
`<VirtualList>` component (windowing with overscan, keyboard-safe,
screen-reader-safe), a debounced search pipeline backed by a prebuilt
trigram + prefix index over tools and catalog entries, and pagination
contracts for every unbounded list (feed, favorites, VOD/clips, guestbook).
It is scoped strictly to render and query cost: worker-1 idea-1 owns where
the lists live after the shell split, worker-1 idea-4 owns the content
bytes being listed, and worker-2 idea-2 owns failure states — this proposal
changes how many nodes hit the DOM and how many string comparisons run per
keystroke, nothing else. Estimated effect: keystroke-to-paint under 50 ms
at 2,000 catalog entries, DOM nodes per list capped at ~40 regardless of
result count, and search quality that improves (prefix + typo tolerance)
while costing less.

---

## 1. The idea

### 1.1 One-paragraph statement

Give the shell a rendering budget and a query budget, enforced by shared
primitives instead of per-view heroics: one `<VirtualList>` component that
every long list uses (segments shelf, Explore results, feed, favorites,
VOD/clips, guestbook), one `SearchIndex` class built once per catalog load
that answers prefix, substring, and one-typo queries in sub-millisecond
time without re-lowercasing the world on each keystroke, one
`useDebounced` input primitive (150 ms, trailing edge, immediate on Enter),
and documented pagination contracts (`first/after` cursors, page sizes, "no
unbounded `<For>`" lint rule) so no future view can silently reintroduce an
O(n)-DOM list. The work lands as two new modules plus per-view adoption
diffs plus a perf test that renders 2,000 synthetic entries and asserts
frame and node ceilings.

### 1.2 What we build

**A. `<VirtualList>` (`app/src/ui/VirtualList.jsx`, ~200 lines, zero
dependencies).** A Solid component with this contract:

```jsx
<VirtualList
  items={list()}            // full result array (any length)
  estimateHeight={96}       // px per row estimate; refined by measurement
  overscan={4}              // rows rendered above/below the viewport
  key={(e) => e.slug}       // stable keys so scroll position survives
  render={(e) => <SegmentCard e={e} />}
/>
```

Implementation notes that matter for review. Windowing is scroll-driven
with `ResizeObserver` + scroll listener on the list container (passive),
not on window, so nested scroll regions behave. Row heights are measured
after first paint and cached by key, with the estimate as fallback —
variable-height cards work without the caller packing fixed heights.
Overscan defaults to 4 rows each side, tuned so fast flings never show
blank gutters on a 60 Hz phone. Accessibility is a first-class requirement,
not a follow-up: the container keeps `role="list"`, rendered rows keep
`role="listitem"`, total count is exposed via `aria-setsize`/`aria-posinset`
so screen readers announce "result 12 of 1,400" correctly for virtualized
rows, and keyboard focus is never placed on a row that is about to be
recycled (focus moves to the container with a roving restore on scroll
end). Reduced-motion users get instant (non-smooth) scroll anchoring.
The component deliberately supports only vertical lists — d5 has no
horizontal virtualization need, and a grid mode would double the API for
zero current callers.

**B. `SearchIndex` (`app/src/search/index.js`, ~250 lines, zero
dependencies).** Built once when the catalog loads (and rebuilt on catalog
refresh — a sub-100 ms operation even at 2,000 entries), the index stores,
per entry: normalized lowercase haystack, token list, and trigram set.
Query execution runs three stages in order: (1) exact-prefix match on
slug/id/name (covers "sna" → snake, the dominant case); (2) trigram
candidate retrieval ranked by edit-ish overlap for typo tolerance
("clac" → calculator within one transposition); (3) substring fallback
capped at the first 200 candidates so pathological one-letter queries
cannot allocate unbounded arrays. Ranking reuses the existing `rank(e)`
semantics (ported → runnable → rest) as the primary sort key so search
results keep today's "native ports first" behavior, with match quality as
the secondary key. The module exposes:

```js
buildIndex({ tools, entries }) -> SearchIndex
index.query("…", { limit })    -> { tools: […], entries: […] }
index.suggest("…", { limit })  -> […]          // for future autocomplete UI
index.stats()                  -> { terms, trigrams, bytes }  // for tests/docs
```

Memory is bounded and reported: `stats().bytes` is asserted under 1 MB at
2,000 entries in tests, and the index rebuild path is the only writer, so
there is no incremental-update consistency hazard.

**C. `useDebounced` input primitive (`app/src/ui/debounce.js`, ~40
lines).** Every search/filter input in the shell (Explore, Segments,
Stream chat find, guestbook filter) routes through one signal helper:
trailing-edge 150 ms, immediate flush on Enter/Escape, pending state
exposed for a subtle "searching…" affordance. One constant, one behavior,
tested once — replacing today's zero-debounce direct `onInput → setBox →
full recompute` wiring.

**D. Pagination contracts.** For lists that are conceptually unbounded
(feed posts, VOD/clips, guestbook entries, chat history), virtualization
alone is wrong — nobody should scroll 10,000 chat lines even windowed.
These lists get cursor pagination: `page({ first: 25, after }) →
{ items, endCursor, hasMore }`, a "Load more" control plus optional
infinite-scroll sentinel (gated behind the same `Save-Data` respect rule
as idea-1's prefetch), and a documented ceiling (e.g., chat keeps 500
rendered lines max with a "viewing recent 500 of N" notice). The contract
is written down in `docs/perf/lists.md` with per-list page sizes, and the
lint rule below enforces adoption.

**E. The "no unbounded `<For>`" lint rule.** A tiny addition to the
`check.py` family (or its worker-1 idea-5 successor): any `<For each={…}>`
in `app/src/` whose source expression is not a `<VirtualList items>`, a
`.slice(0, N)` with literal N ≤ 50, or an allow-listed static array fails
the gate with a pointer to `docs/perf/lists.md`. Static analysis over JSX
with regexes is deliberately crude — it is a tripwire that forces a
conversation ("I need an exemption because…"), not a proof. Exemptions live
in one allow-list file with expiry dates.

### 1.3 What we explicitly do NOT build (boundary contracts)

1. **Worker-1 idea-1 (shell split)** owns where `Segments`, `Explore`,
   and the feed live after decomposition. This proposal's adoption diffs
   apply to today's locations and move with the split; the new modules
   (`ui/`, `search/`) are already in their final homes.
2. **Worker-1 idea-4 (content pipeline)** owns index *inputs* once content
   moves to JSON — the index builder consumes `{ tools, entries }` shapes
   and does not care whether entries came from `catalog.json` or a
   generated manifest. No schema work happens here.
3. **Worker-2 idea-2 (resilience)** owns empty/error/stale list states.
   `<VirtualList>` renders the `fallback` prop it is given for empty
   results; designing those states is their work, not this proposal's.
4. **Ranking relevance beyond today's semantics.** The index preserves
   `rank(e)` ordering and adds match-quality tie-breaking; it does not
   introduce click-tracking, personalization, or server-side search. Search
   stays fully client-side and offline-capable.

## 2. Justification

### 2.1 The problem, in one screen

Type one character into the Segments filter box. What runs: `filter()`
updates, the `list` memo recomputes — copying all 140 entries, sorting
them with `rank()`, lowercasing a four-field concatenation per entry,
substring-testing it — and then Solid reconciles up to 140 `<div class="card">`
nodes, each with links and metadata. Type the next character and all of it
runs again, with zero debounce. At 140 entries on a desktop this completes
inside a frame and nobody notices; that is precisely why it is dangerous.
The cost curve is O(n log n) compute plus O(n) DOM nodes per keystroke with
no cap, and n grows with every ported segment while the hardware it runs on
(argument: shared links opened on mid-range phones) stays fixed. The
failure mode is not a crash but a slow slide: first missed frames while
typing, then visible input lag, then a segments page that stutters on
scroll because 140 cards × ~8 nodes each exceeds what low-end browsers
composite smoothly — all without any single commit to blame. This proposal
puts ceilings on both curves before the slide starts.

### 2.2 Repository evidence

**Unbounded render in `Segments`.** `app/src/App.jsx` lines 352–378,
verified in the file body:

```jsx
const list = createMemo(() => {
  const f = filter().toLowerCase();
  return catalog().slice().sort((a, b) => rank(a) - rank(b))
    .filter((e) => !f || (e.slug + " " + e.name + " " + e.category + " " + e.stack).toLowerCase().includes(f));
});
// …
<For each={list()}>{(e) => (
  <div class="card"><strong>{e.name}</strong>
    <p class="meta">{e.category} · {e.stack}</p>
    <a href={…}>…</a>
  </div>
)}</For>
```

Three costs compound here. (1) `catalog().slice().sort(...)` allocates and
sorts the full array on every keystroke even though `rank()` never changes
— the sorted order could be computed once per catalog load. (2) The filter
concatenates four fields and lowercases the result per entry per keystroke;
at 140 entries × ~60 chars that is ~8 KB of string garbage per keystroke,
at 2,000 entries ~120 KB — young-generation churn that forces minor GCs
during typing. (3) `<For each={list()}>` mounts one card per match with no
cap: the empty-filter state renders all 140 cards (~1,100 DOM nodes) on
first visit to the page.

**Unindexed search in `Explore`.** `searchAll` (`app/src/App.jsx` lines
188–195, verified):

```js
function searchAll(q) {
  q = (q || "").toLowerCase().trim();
  if (!q) return { tools: [], entries: [] };
  const tools = TOOLS.filter((t) => (t.id + " " + t.title + " " + t.desc).toLowerCase().includes(q)).slice(0, 12);
  const entries = catalog().filter((e) => (e.slug + " " + e.name + " " + e.category + " " + e.stack).toLowerCase().includes(q));
  entries.sort((a, b) => rank(a) - rank(b));
  return { tools, entries: entries.slice(0, 12) };
}
```

Called from a `createMemo` over the raw `box()` signal (`Explore`, line
314) fed directly by `onInput` (line 319) — no debounce, no minimum query
length, no result caching. Every keystroke re-lowercases every haystack
(the `.slice(0, 12)` caps *rendered* tools but the filter still scans
everything, and entries are filtered and sorted in full before slicing).
Also note the linear helpers this path depends on: `toolById` (line 185)
and `bySlug` (line 186) are `Array.find` scans, called per favorited id
and per recent id in `Following`/`Home` memos (lines 273, 291–293) — O(tools
× recents) per render, trivial today, symptomatic of the codebase-wide
"nobody indexed anything" posture this proposal fixes in one place.

**More unbounded lists.** The same pattern recurs wherever user data grows
without a ceiling: `Following` renders all feed posts (`storeGet("d5_feed",
[])` capped at 50 on write — line 201 — but favorites unbounded);
Stream Studio's chat/clips/VOD shelves render full arrays from
`d5stream_*` keys; the guestbook renders all entries. None of these has a
count ceiling on *read* — write-side caps (feed's 50, VOD's 10) are the
only thing standing between these views and thousand-node DOMs, and
write-side caps are set per view by convention, not enforced by contract.

**Scale trajectory.** The catalog holds 140 segment slugs across 12
categories today (prior review, verified on disk: 12 category dirs under
`app/segments/`). The porting program's stated direction is more tools and
more segments; the `PORTED` map already covers ~55 slugs and grows every
few commits. 500 entries within a year is conservative; the proposal's
2,000-entry test target is headroom, not fantasy. Meanwhile each new tool
also lengthens `TOOLS`, widening every `searchAll` scan and every
`toolById` loop.

**No existing primitives.** `app/src/` contains no debounce helper, no
index, no virtualization, no pagination helper — `store.js` (19 lines),
`logic.js` (pure calc helpers), and the view modules are the whole
story. Any engineer fixing one list today must invent the pattern from
scratch, which is how five different ad-hoc caps emerged instead of one
contract. The proposal's real deliverable is making the right thing the
easy thing: import `<VirtualList>`, import `SearchIndex`, done.

### 2.3 Alternatives considered

**A. Debounce only, no index, no virtualization.** A 150 ms debounce on
the two filter inputs is a two-line change that removes keystroke jank at
140 entries. It does nothing about DOM size (140 cards still mount), sort
cost (still O(n log n) per committed query), or typo tolerance, and it
breaks down the moment n crosses ~800 on mid-range hardware. Adopted as
one ingredient (§1.2(C)) — it is strictly better than nothing and ships in
phase 1 — but rejected as the whole answer.

**B. Pagination instead of virtualization.** Classic page-1-of-N controls
cap DOM nodes with simpler code than a virtualizer. But d5's lists are
browse-and-scan surfaces (a shelf of segments, a feed), where paging
fights the UX: users lose scroll position, deep-linking a row needs page
math, and "find it by scrolling" becomes "find it by guessing which page."
Virtualization preserves the scroll UX while capping nodes. Pagination is
adopted only where the list is conceptually unbounded and recency-ordered
(chat, VODs, guestbook — §1.2(D)), where "page 47 of chat" was never a
sensible interaction anyway.

**C. A vendored library (e.g., a virtualizer or fuzzy-search package).**
`@tanstack/solid-virtual`, `fuse.js`, and friends would work — at the cost
of new dependencies in a repo whose `package.json` is currently deleted
and whose philosophy (stdlib-only `check.py`, 19-line `store.js`) leans
minimal. More importantly, the needed semantics are small: one vertical
list, one three-stage query, one debounce. A 200-line component the team
owns beats a 10 KB dependency the team configures, especially for
accessibility behavior (roving focus, setsize announcements) that must be
verified by the team's own tests either way. Rejected; revisit if
requirements grow (grid virtualization, server-driven search).

**D. Web Worker for search.** Moving query execution off the main thread
helps only if queries are slow; with an index they are sub-millisecond and
worker round-trip overhead would dominate. Workers also complicate the
offline story (worker script caching) for zero current benefit. Rejected
unless profiling after phase 2 shows query cost above 8 ms at p95.

**E. Server-side search endpoint.** d5's production server is a 61-line
static file server (`app/server.py`); adding query endpoints means
inventing deployment, caching, and offline-fallback stories for a search
corpus of 140 rows that fits in 1 MB of client memory. Rejected as wildly
disproportionate; the client-side index keeps search working offline,
which the static-hosting architecture gets for free.

## 3. Implementation plan

### 3.1 Phases

**Phase 1 — Primitives (3–4 days).** Author `app/src/ui/debounce.js`,
`app/src/search/index.js`, and `app/src/ui/VirtualList.jsx` with unit
tests (vitest, per worker-2 idea-1's suite — or standalone `node:test`
assertions if that suite has not landed; the modules are framework-free
except the JSX component, which gets DOM tests via the worker-2 idea-5
harness). Include the synthetic-corpus fixture generator
(`app/src/search/fixture.js`: deterministic PRNG, 2,000 entries with
realistic slug/name/category/stack distributions) used by all perf tests.
Exit criteria: index builds 2,000 entries in <100 ms, queries at p95
<2 ms, memory <1 MB; virtualizer renders ≤40 rows for a 2,000-item list;
all accessibility assertions pass (setsize/posinset, focus restore,
reduced-motion path).

**Phase 2 — Shell adoption (3–4 days).** Rewire the four hot paths in
`app/src/App.jsx`: `Segments` (virtualized shelf + debounced filter +
index query), `Explore` (debounced box + index query, results virtualized
past 12), `Home`/`Following` (feed virtualized when >25 posts; `toolById`
callers switched to a `Map` built once per `TOOLS` — a one-line index that
deletes the O(n×m) loops), and the right-rail mini-lists (capped slices,
allow-listed). Keep every URL, every sort order, and every visible string
identical — this phase is behavior-preserving by construction, verified by
the worker-2 idea-5 smoke tests plus new screenshot comparisons on
`#/segments` and `#/explore?q=snake`. Also adopt pagination contracts in
Stream chat/VOD shelves and the guestbook (page size 25, "Load more").

**Phase 3 — Gate + docs (1–2 days).** Add the "no unbounded `<For>`"
tripwire to the check gate with the initial allow-list (static tables like
`PORTED` legend rows, capped slices), write `docs/perf/lists.md` (the
per-list page-size table, the virtualizer cookbook, the exemption policy
with expiry dates), and record before/after keystroke-to-paint numbers at
140 and 2,000 synthetic entries in `docs/perf/lists-report.md`. Wire the
2,000-entry perf test into CI with ceilings: p95 query <8 ms (generous —
local target is 2 ms; CI machines are noisy), mounted rows ≤48, no frame
over 100 ms during a scripted 20-keystroke session.

**Phase 4 — Polish (1–2 days).** Typo-tolerance tuning (measure top-1 hit
rate on a hand-built 50-query fixture including real typos like "clac",
"snkae", "ccnna"), `suggest()` wired to a lightweight autocomplete
dropdown in Explore (capped at 6 suggestions, keyboard navigable —
explicitly the only new UI in the proposal), and empty-query fast path
(pre-sorted "top segments" list computed once per catalog load, deleting
the per-keystroke sort even before the index is queried).

### 3.2 Files to touch

| File | Change |
|---|---|
| `app/src/ui/VirtualList.jsx` (new) | Windowed list component + a11y + measured rows |
| `app/src/ui/debounce.js` (new) | `useDebounced` signal primitive |
| `app/src/search/index.js` (new) | `buildIndex`, trigram+prefix query, `suggest`, `stats` |
| `app/src/search/fixture.js` (new) | Deterministic 2,000-entry corpus generator for tests |
| `app/src/App.jsx` | Adopt in `Segments`, `Explore`, `Home`, `Following`, right rail; `Map`-ify `toolById`/`bySlug` |
| `app/src/tools/Stream.jsx` | Paginate chat/VOD/clips shelves (25/page + "Load more") |
| `app/src/tools/Apps.jsx` | Paginate guestbook entries |
| `app/tools/check.py` (+ successor) | "No unbounded `<For>`" tripwire + allow-list |
| `app/tools/forbid-check.py` (allow-list) (new) | Exemptions with expiry dates |
| `docs/perf/lists.md` (new) | Per-list contracts cookbook |
| `docs/perf/lists-report.md` (new) | Before/after measurements |
| `docs/SHELL.md` | "Adding a list" recipe |

### 3.3 API and data shapes

Index construction input (deliberately decoupled from catalog shape):

```js
buildIndex({
  tools:   [{ id: "snake", title: "Snake", desc: "…" }],       // from TOOLS
  entries: [{ slug, name, category, stack, rank }],             // rank precomputed
});
```

Query output preserves today's `{ tools, entries }` shape so `Explore`
changes by one call:

```js
// before: const res = createMemo(() => searchAll(box()));
// after:
const committed = useDebounced(box, 150);
const res = createMemo(() => committed().trim()
  ? index().query(committed(), { limit: 12 })
  : { tools: [], entries: [] });
```

Virtualizer row contract: `render(item, { index, selected }) → JSX`;
the component owns scroll math, measurement cache (`Map<key, height>`),
and the top/bottom spacer elements. Pagination contract:

```js
page(list, { first: 25, after: null }) -> { items, endCursor, hasMore }
// cursor = opaque index token (String(index)), never a raw offset in URLs
```

The lint tripwire matches `<For each={` occurrences, resolves the source
expression textually, and passes it if it matches one of: `items` inside
`<VirtualList`, `.slice(0, <lit ≤ 50>)`, identifiers in the allow-list.
Anything else fails with file:line and the docs link.

### 3.4 Tests

1. **Index unit tests** (vitest/node): prefix ("sna"→snake top-1),
   substring ("metro"→tokyo), one-typo ("clac"→calculator top-3), empty
   query, unicode/case folding ("Ü" handling in German titles), rank
   ordering preserved (ported before runnable before rest), `limit`
   respected, `stats().bytes` <1 MB at 2,000 entries.
2. **Fixture determinism**: same seed → byte-identical corpus; corpus
   covers all 12 real categories plus synthetic overflow to 2,000.
3. **Debounce tests**: trailing-edge fires once after 150 ms of silence;
   Enter flushes immediately; rapid typing never triggers intermediate
   queries (assert via call-count spy on `index.query`).
4. **Virtualizer tests** (DOM harness): 2,000 items → ≤48 mounted rows;
   scroll to bottom → correct tail rows with stable keys; resize →
   re-measurement without scroll jump; `aria-setsize`/`aria-posinset`
   correct on sampled rows; focus-in-row + scroll → focus restored to
   container, then roving restore; `prefers-reduced-motion` → no smooth
   scrolling.
5. **Perf test** (CI, scripted): 20-keystroke session over the 2,000-entry
   fixture on `#/segments`; assert p95 keystroke-to-paint <100 ms on CI
   hardware (<50 ms locally), zero frames >100 ms, no more than one
   `index.query` per committed (debounced) value.
6. **Tripwire tests**: fixture files with a bare `<For each={hugeList()}>`
   fail the gate; `.slice(0, 12)` and `<VirtualList>` pass; expired
   allow-list entries fail with "exemption expired" (forces revisits).
7. **Regression suite**: existing smoke tests on `#/`, `#/segments`,
   `#/explore` pass unchanged; screenshot diff on the three pages shows
   zero pixels changed (same data, same order, same strings).

## 4. Risks and mitigations

**R1. Virtualization breaks find-in-page and anchor links.** Browsers'
Ctrl+F only searches mounted DOM, so a virtualized shelf hides matches in
unmounted rows — a genuine UX regression for a reference-style catalog.
Mitigation: the in-app search box is the blessed find path (it queries the
index, not the DOM, and jumps to matches), documented in the shelf header
microcopy; additionally, `<VirtualList>` supports a `mountAllOnPrint`
prop that renders every row for print stylesheets, and deep links of the
form `#/segments?focus=<slug>` scroll the slug into the mounted window on
load. The perf test asserts the focus-link path works at 2,000 entries.

**R2. Measured-row scroll jump.** Variable-height cards measured
lazily can shift scroll position as new rows mount. Mitigation: cache
heights by stable key across queries (returning to a previous query
restores exact offsets), clamp re-measurement to ±20% of the estimate per
frame so corrections are gradual, and anchor scroll to the topmost stable
key during remeasure. The scroll-jump test (§3.4.4) fails on >4 px jumps
during a scripted fling.

**R3. Index relevance regressions ("it used to find X").** Any ranking
change risks losing results users relied on, especially substring matches
mid-word that trigram ranking might demote. Mitigation: the stage-3
substring fallback guarantees today's recall (every current match still
matches — asserted by a differential test that runs 200 sampled queries
against both `searchAll` and the index and requires index ⊇ legacy
results), while ranking changes only order within the matched set. The
50-query typo fixture guards the new behavior without endangering the old.

**R4. Debounce feels laggy.** 150 ms trailing-edge can read as unresponsive
if the pending affordance is missing. Mitigation: the input echoes
keystrokes instantly (only the *query* is debounced — the box value is
not), a subtle pending indicator appears after 100 ms, and Enter bypasses
the wait entirely. The "one query per committed value" test also caps the
failure mode where debounce misfires and drops characters.

**R5. Tripwire false positives annoy authors.** Regex-based JSX analysis
will flag innocent patterns (a `<For>` over a 3-item static array written
without `.slice`). Mitigation: the allow-list covers static arrays by
identifier with a one-line addition, the failure message shows the exact
suppression syntax, and phase 3 seeds the allow-list from a full-repo scan
so day-one breakage is zero. Expiry dates (default 6 months) force revisits
instead of permanent cruft.

**R6. Solid reactivity footguns.** `<VirtualList>` internals (scroll
listeners writing signals at 60 Hz, measurement caches) can easily create
feedback loops or over-trigger memos. Mitigation: scroll position lives in
a non-reactive mutable (only the computed window `[start, end]` is a
signal, updated only when it actually changes), measurement writes bypass
reactivity via direct `Map` mutation with explicit version bumps, and the
component ships with a "signals written per scroll event ≤ 2" unit test
using Solid's testing utils.

## 5. Rollout and next steps

**Rollout, in order.** (1) Land phase 1 primitives + tests with no callers
— pure addition, zero risk. (2) Adopt in `Segments` behind no flag (the
highest-traffic list and the simplest adoption), watching the perf test
and screenshot diffs. (3) Adopt in `Explore`, `Home`/`Following`, then
Stream/guestbook pagination, one diff each so any regression bisects to a
single list. (4) Enable the tripwire in warn mode for a week, then
enforcing. (5) Publish `docs/perf/lists-report.md` with the 140-entry and
2,000-entry tables. No user-facing flag: identical URLs, orderings, and
strings mean the change is invisible except for speed (and the one new
autocomplete dropdown, which degrades to today's plain input if disabled).

**How we know it worked.** The final report must show: keystroke-to-paint
p95 <50 ms locally at 2,000 entries (<100 ms CI); mounted DOM rows ≤48 on
every virtualized list regardless of result count; index memory <1 MB and
query p95 <2 ms locally; differential recall 100% (index ⊇ legacy on 200
sampled queries); and zero screenshot pixels changed on the three shell
pages at 140 entries. Misses point at specific follow-ups: slow queries →
worker offload (revisit §2.3(D)); scroll jump → fixed-height card redesign;
recall gaps → fallback-stage tuning.

**Next steps after this proposal.** (a) Autocomplete `suggest()` can grow
recent-search and popular-tool signals once idea-1's transition table
exists — a joint follow-up, not either proposal's scope. (b) The fixture
generator becomes shared infra for every future scale test (feed growth,
chat growth). (c) If the catalog ever exceeds ~10,000 entries (two orders
of magnitude away), revisit server-side search (§2.3(E)) — the index module
boundary makes that a backend swap, not a UI rewrite. (d) The
`Map`-ification of `toolById`/`bySlug` previews the lookup discipline
worker-1 idea-1's registry should adopt wholesale.

---

*Word-count note: this document is written to the ten-pager standard
(≥3000 words). Verify with
`(Get-Content docs/enhancements/worker-3/idea-2-virtualized-lists-indexed-search.md | Measure-Object -Word).Words`.*



