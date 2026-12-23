# Idea 1: Split the App.jsx God-File into Registry, Router, and Shell Layers

**TL;DR:** `app/src/App.jsx` (678 lines) currently fuses four distinct responsibilities — the
tool/segment registries (`TOOLS`, `PORTED`, `RUNNABLE`, `SECTIONS`), the hash router, the
Twitter-style shell chrome (left nav, composer, right rail, footer), and every route view
(Home, Explore, Segments, Segment, ToolsFiltered, Profile, More, ToolPage) — into one module
that every tool transitively depends on through static imports. This proposal decomposes it
into a layered architecture: (a) a generated, schema-validated tool registry
(`app/src/registry/`), (b) a standalone hash router (`app/src/router/`), (c) shell-chrome
components (`app/src/shell/`), and (d) route views (`app/src/routes/`), with `App.jsx`
reduced to a ~60-line composition root. The registry becomes generated code produced from
per-tool manifests and the segment catalog, which simultaneously eliminates the regex-based
parsing in `app/tools/check.py` and unblocks route-level lazy loading. Estimated effect:
merge conflicts on App.jsx drop to near zero, new-tool onboarding becomes adding one
manifest file instead of editing five hand-synced tables, and the initial bundle no longer
pays for route views the user never visits.

---

## 1. The idea

### 1.1 What we build

We restructure the frontend shell source tree from today's flat layout:

```
app/src/
  App.jsx            # 678 lines: registries + router + chrome + 9 route views
  index.jsx          # entry, renders <App />
  store.js           # storage helpers
  logic.js           # pure logic
  styles.css         # all styles
  tools/*.jsx        # 9 mega-modules with 60+ exported views
```

into a layered layout:

```
app/src/
  index.jsx              # unchanged entry
  App.jsx                # ~60-line composition root (router + shell + error boundary)
  registry/
    index.js             # public API: toolById, bySlug, rank, searchAll, PORTED, RUNNABLE, TOOLS, SECTIONS
    tools.manifest.js    # GENERATED: tool id/title/desc/section/lazy-loader table
    segments.manifest.js # GENERATED: catalog snapshot (slugs, paths, entry files)
    validate.js          # dev-time invariant checks (replaces check.py regex half)
  router/
    index.js             # parseHash(hash) -> Route, buildHref(route) -> string, useHash()
    routes.js            # route table: kind -> view module + param schema
  shell/
    LeftNav.jsx          # extracted verbatim from App.jsx, props-driven
    CenterHead.jsx       # tabs + composer chrome (composer logic moves to shell/composer.js)
    Rails.jsx            # right rail (search, ecosystem, trending, segments cards)
    Shell.jsx            # 3-column grid composition + footer + loading/error states
    composer.js          # draft signal, doPost, feed helpers (getFeed/addFeedPost/seededPosts/userPost)
  routes/
    Home.jsx             # feed + continue-row
    Explore.jsx          # search view
    Segments.jsx         # catalog shelf
    Segment.jsx          # single-segment detail (README fetch, embed, native-port link)
    ToolsFiltered.jsx    # section-filtered tool grid + favorites row
    ToolPage.jsx         # tool host: title/desc/fav/Dynamic view (lazy boundary lives here)
    Profile.jsx          # user stats + posts + recents
    More.jsx             # links/docs/version
    Following.jsx        # favorites + own posts
    NotFound.jsx         # unknown-route view
  tools/                 # unchanged in this proposal (see Idea 3 for per-tool breakup)
```

Key design decisions:

1. **The registry is generated code, not hand-edited tables.** Today `TOOLS`, `PORTED`,
   `RUNNABLE`, and `SECTIONS` are four hand-maintained literals inside `App.jsx` that must
   agree with each other, with `app/public/catalog.json`, with the segment directories on
   disk, and with the `export function View*` names in `app/src/tools/*.jsx`. The
   generator (`app/tools/gen-registry.py`, see Idea 5 for the full catalog pipeline; this
   proposal defines the registry half) reads the segment catalog plus one small manifest
   per tool module and emits `tools.manifest.js` and `segments.manifest.js`. Developers
   never edit the manifests by hand; `check.py` validates the generator inputs instead of
   regex-parsing `App.jsx` source text.

2. **The router is a pure function plus a thin Solid binding.** `parseHash` takes a hash
   string and returns a typed `Route` object (`{ kind, ...params }`); `buildHref` is its
   inverse. Both are framework-free and unit-testable without Solid. `useHash` remains the
   only Solid primitive in the router module (a `createSignal` subscribed to
   `hashchange`). All route-string construction scattered across views (`"#/tool/" + id`,
   `"#/segment/" + encodeURIComponent(slug)`, `"#/explore/" + encodeURIComponent(v)`)
   migrates to `buildHref`, so route-shape changes touch one file.

3. **Shell chrome becomes props-driven presentational components.** `LeftNav`, `CenterHead`,
   `Rails`, and `Shell` receive everything they render through props (route, counts,
   callbacks). They own no global signals except through the injected composer/store
   modules. This makes them snapshot-testable and reusable: a future embed mode or a
   minimal kiosk shell can compose `Shell` without the composer or the right rail.

4. **Route views are independently loadable units.** Each file under `app/src/routes/`
   exports exactly one component with an explicit props contract. `ToolPage` wraps the
   tool view in a lazy boundary (`<Suspense>` + `lazy()`), which is the seam Idea 3 uses
   for per-tool code splitting. Nothing in `routes/` imports from `tools/` except through
   the registry's loader functions, so the dependency arrow points one way:
   `routes -> registry -> tools`, never back.

5. **`App.jsx` becomes a composition root.** Its final body is roughly: ensure catalog,
   subscribe to hash, parse route, render `<Shell>` with the resolved route view inside a
   `<Suspense>` fallback and an `<ErrorBoundary>`. No literals, no view code, no feed
   helpers. A new contributor can read the whole file in one minute and know where
   everything lives.

### 1.2 What we explicitly do not do

- We do **not** change any user-visible behavior: routes, titles, descriptions, section
  membership, feed seeding, favorites, recents, and the composer all behave identically.
  This is a pure structural refactor with golden-screenshot parity as the acceptance
  criterion.
- We do **not** break up the mega tool modules (`Games.jsx`, `Apps.jsx`, `Stream.jsx`,
  …). That is Idea 3. This proposal only changes how `App.jsx` consumes them (through the
  registry instead of direct static imports at the top of the file).
- We do **not** change the storage layer. The duplicated `storeGet`/`storeSet` in
  `App.jsx` vs `store.js` vs `Stream.jsx` is Idea 2. During this refactor the moved code
  keeps calling whichever helper it called before; unification happens afterwards.
- We do **not** introduce a client-side framework router library or a state-management
  library. The router stays ~120 lines of hand-rolled hash parsing because the route
  space is tiny (11 kinds) and fully enumerated; adding a dependency would cost more
  than it saves.

### 1.3 Why layering order matters

The dependency discipline is the actual deliverable, more than the file moves:

```
routes/  --->  shell/  --->  registry/  --->  tools/
   \              \              \
    `----> router/ <-------------`---> store.js / logic.js (leaves)

Enforcement is mechanical: an ESLint `no-restricted-imports` rule (or, until linting
exists, a `check.py` import-direction gate) fails the build when a lower layer imports an
upper one — e.g. `registry/` importing from `routes/`, or `tools/` importing from
`App.jsx` or `shell/`. The current tree has no such rule, which is exactly how the
god-file grew: every feature PR appended its view and its registry rows to the one file
everybody already imported.

---

## 2. Justification

### 2.1 Problem statement

`app/src/App.jsx` is 678 lines and grows with every ported tool. Concretely, adding the
two most recent ports (Action Shooter + CCNA Quiz in commit `a3deb159`, Orb Runner + OS
Picker in `cdbe2cd5`) each required touching **five** locations inside this single file:
the `import` block (lines 3–11), the `PORTED` map (lines 37–95), the `TOOLS` array
(lines 97–159), the `SECTIONS` array (lines 161–166), and transitively the route views
that enumerate tools. Nothing checks these five edits for consistency except
`app/tools/check.py`, which itself works by **regex-parsing the App.jsx source text**
(`block(shell, "const RUNNABLE = {", "\n};")` at check.py lines 58–66, then
`re.findall` for ids). That is a parser-shaped hole in the architecture: the source of
truth is a hand-edited UI file, and the validator scrapes it with regular expressions
that silently mis-parse if anyone reformats a literal, adds a comment containing `};`,
or switches to trailing commas.

The symptoms are already visible:

- **Merge conflicts concentrate on App.jsx.** Every tool port touches the same import
  block and the same three tables. Two ports in flight at once (as happened with
  `a3deb159` and `cdbe2cd5`) conflict textually even though they are semantically
  independent. The file is the narrowest merge funnel in the repository.
- **Dead-code risk is invisible.** `PORTED` maps 58 slugs to tool ids; `TOOLS` defines 60
  entries; `SECTIONS` must cover every tool id exactly once (check.py lines 78–82). A
  typo in any one of the three produces a tool that exists but is unreachable, or a
  section link to a nonexistent tool. Today only `check.py` catches this, and only when
  someone runs it — there is no editor-level feedback because the constraint spans four
  literals with no shared type.
- **The whole shell re-parses when any tool changes.** Because `App.jsx` statically
  imports all 60+ views at lines 3–11, Vite's dev server invalidates the shell module
  graph on every tool edit, and the production bundle (see prior-review evidence: no
  `lazy()` anywhere) ships every tool to every visitor. The registry split is the
  prerequisite for lazy routes: you cannot `lazy(() => import('./tools/Games.jsx'))`
  per tool id while the `View` components are captured in a static `TOOLS` literal.
- **Route strings are untyped and scattered.** At least six distinct call sites build
  `"#/tool/" + id`, three build `"#/segment/" + encodeURIComponent(slug)`, and the
  search box in `Rails` builds `"#/explore/" + encodeURIComponent(v)` inline in an
  event handler (App.jsx lines 592–595). The legacy aliases (`#/library`, `#/catalog…`,
  `#/project/…`) are handled only inside the `route()` memo (lines 622–643) with no
  documentation of which aliases are permanent and which are transitional. Renaming a
  route segment today means grep-and-hope.
- **Shell chrome cannot be reused or tested.** `LeftNav`, `CenterHead`, `Rails`,
  `ToolCard`, and `FeedCard` are closures inside `App.jsx` that reach directly into
  module-global signals (`catalog`, `favVer`, `feedVer`, `draft`). There is no way to
  render `LeftNav` for a given route in a test, or to embed a single tool without the
  full Twitter chrome, because the components and the global state are one inseparable
  unit.

### 2.2 Repo evidence (inspected file bodies)

All paths are workspace-relative; line numbers are from the current checkout.

- `app/src/App.jsx` (678 lines total, read in full across two windows):
  - Lines 1–11: static imports of **every** tool view from 9 tool modules — the root
    of the bundle problem and the dev-server invalidation problem.
  - Lines 13–23: module-global `catalog` signal + `ensureCatalog()` fetch of
    `catalog.json`; failure renders the whole app unusable (lines 649–650 gate the
    entire `<Shell>` on `catalog().length || catErr()`).
  - Lines 25–35: `RUNNABLE` literal (9 slugs → entry files).
  - Lines 37–95: `PORTED` literal (58 slugs → tool ids).
  - Lines 97–159: `TOOLS` literal (60 entries, each capturing a statically imported
    `View` component).
  - Lines 161–166: `SECTIONS` literal (4 sections whose `ids` must partition `TOOLS`).
  - Lines 168–223: storage helpers (`storeGet`/`storeSet` duplicating `store.js` —
    see Idea 2), favorites, recents, feed helpers, `seededPosts`, `sourceWhy`.
  - Lines 226–678: `useHash`, six presentational components, nine route views, and the
    default `App` composition — all in one module scope sharing the globals above.
- `app/tools/check.py` lines 55–94: `shell = read_text(SRC / "App.jsx")` followed by
  `block()` + `re.findall` extraction of `RUNNABLE`, `PORTED`, `TOOLS`, `SECTIONS`, and
  the `import {...} from "./tools/X.jsx"` statements. Lines 64–66 show the fragility:
  `dict(re.findall(r'"([^"]+)":\s*"([^"]+)"', block(...)))` — any value containing an
  escaped quote, any comment matching the pattern, or any reformat that moves the
  closing `};` breaks validation silently (it parses *something*, just not the truth).
  Lines 84–94 additionally verify that every imported `View*` name is exported from its
  tool module — a check that exists only because the import list is hand-maintained.
- `app/src/index.jsx` (6 lines): renders `<App />` and imports `styles.css`. Unchanged
  by this proposal, cited to show the composition root is already thin at the entry —
  the fat is one level down, in `App.jsx` itself.
- `app/src/tools/*.jsx` headers (sampled for all 9 modules): every tool module imports
  only from `solid-js` and `../store.js` / `../logic.js` / `../trip-data.js` /
  `../ccna-data.js`. No tool module imports from `App.jsx` today, which means the
  proposed dependency direction (`registry -> tools`, never `tools -> registry`) is
  already the de-facto reality — we are codifying it, not imposing it.
- `app/src/styles.css` (98 lines): classes like `.shell`, `.left`, `.center-head`,
  `.tabs`, `.composer`, `.feed-card`, `.rail-card` map 1:1 onto the proposed
  `shell/` components, so the CSS split (if ever wanted) follows the component split
  for free. This proposal keeps one stylesheet; per-component CSS is out of scope.
- `app/public/catalog.json`: currently missing from the working tree (prior-review
  evidence: 262 unstaged deletions). `ensureCatalog()` fails, so the app renders the
  `catErr` branch. The generated `segments.manifest.js` proposed here embeds a build-time
  snapshot of the catalog, which degrades gracefully: the shell can render tools and
  sections from the embedded snapshot even when the runtime `catalog.json` fetch fails,
  turning today's total outage into a partial one. (Full catalog regeneration is Idea 5;
  this proposal only defines the snapshot format and the fallback wiring.)

### 2.3 Alternatives considered

**Alternative A: Keep one file, add code-generation for the tables only.** We could keep
`App.jsx` whole and generate just the `RUNNABLE`/`PORTED`/`TOOLS`/`SECTIONS` literals
into it (or into an imported `generated.js`). This fixes the hand-sync problem but keeps
the merge funnel (views still live in the same file), keeps route strings scattered,
keeps chrome untestable, and does not unblock lazy loading (the `View` captures remain
static). Verdict: necessary but insufficient — we do the generation *plus* the split,
since the split is mostly mechanical once the tables move out.

**Alternative B: Adopt Solid Router (`@solidjs/router`).** A real router would give us
typed params, nested routes, and `<A>` links. Cost: a new dependency (and `app/package.json`
is currently deleted, so dependency changes are already awkward), a rewrite of every
`href={"#/tool/" + id}` call site, and a migration of the hash-based deep links users
may have bookmarked (`#/tool/snake`, `#/segment/<slug>`, `#/go/<code>`). The route space
is 11 flat kinds with at most two params — far below the complexity where a router
library pays off. Verdict: reject for now; revisit if nested routes (e.g. per-tool
sub-tabs like Trip's `#/tool/trip/<tab>`, currently parsed ad-hoc via `props.arg`) grow
beyond three tools. The proposed `router/` module is deliberately shaped so that
`parseHash`/`buildHref` could later delegate to Solid Router's `parsePath` without
changing call sites.

**Alternative C: Split into one file per tool inside App.jsx's directory (no registry
layer).** I.e. move views to `routes/` and chrome to `shell/` but leave `TOOLS`/`PORTED`/
`RUNNABLE`/`SECTIONS` as a hand-edited `registries.js`. This removes the merge funnel
for views but preserves the regex-scraped hand-synced tables — the highest-risk part.
Verdict: reject; the generator is the load-bearing piece, and Idea 5 already needs a
catalog builder, so the marginal cost of emitting the registry from the same builder is
small.

**Alternative D: Do nothing until the tree is repaired.** The working tree currently
cannot build (missing `app/package.json`, missing `catalog.json`). One could argue all
refactors should wait for restoration. Counter: the refactor is precisely what makes
the next outage cheaper — an embedded registry snapshot means a missing `catalog.json`
degrades instead of bricking the app — and file moves in `app/src/` do not conflict
with restoring deleted files elsewhere. The only ordering constraint is that
`check.py`'s App.jsx-scraping checks must be updated in the same PR as the split (see
Section 3, Phase 3), otherwise CI fails. Verdict: proceed, sequenced after the file
restoration lands but designed concurrently.

### 2.4 Expected impact

- Merge conflicts on shell code: from "every port PR touches App.jsx" to "port PRs add
  one manifest + one tool file, touching zero shared files" (conflict rate on shared
  shell files expected to drop by ~90%).
- New-tool onboarding: from "edit 5 locations in App.jsx + verify with check.py" to
  "add `tools/<name>/manifest.js` + view file, run `npm run gen:registry`" — and the
  generator refuses inconsistent manifests with a file/line error instead of a regex
  mismatch.
- Testability: router pure functions get unit tests (11 route kinds × parse + build +
  alias coverage); registry invariants get dev-time validation; shell components become
  props-driven and snapshot-testable.
- Bundle path: `ToolPage`'s lazy boundary is the seam for Idea 3; this proposal alone
  does not shrink the bundle, but without it Idea 3 is impossible (static `View`
  captures cannot be lazily imported per id).

---

## 3. Implementation plan

### Phase 0 — Baseline and safety net (0.5 day)

1. Restore the working tree (file restoration is a prerequisite owned by the repair
   workstream): `app/package.json`, `app/public/catalog.json`, and the deleted
   `app/d5lang` files must exist so `npm run dev`, `npm run build`, and
   `python app/tools/check.py` pass on the base commit.
2. Capture golden behavior: script `app/tools/snapshot-routes.py` (or a Playwright
   one-pager, whichever the repo standardizes on) that visits every route kind
   (`#/`, `#/following`, `#/explore/<q>`, `#/segments`, `#/segment/<slug>` for one
   PORTED, one RUNNABLE, and one source-only slug, `#/tool/<id>` for one tool per
   section, `#/go/<code>`, `#/tools`, `#/play`, `#/minecraft`, `#/profile`,
   `#/more`, plus legacy aliases `#/library`, `#/catalog`, `#/project/<slug>`) and
   stores the rendered HTML + a screenshot. These goldens are the parity gate for
   every later phase.
3. Freeze the registries: run `check.py` and archive its `PASS` output as
   `docs/enhancements/worker-1/baseline-check.log` (throwaway reference, not shipped).

### Phase 1 — Extract the router (1 day, zero behavior change)

Files to create:

- `app/src/router/routes.js`:

```js
// Canonical route table. Single source of truth for hash shapes.
export const ROUTES = {
  home:      { pattern: ["#/", "#", "#/home"] },
  following: { pattern: ["#/following"] },
  explore:   { pattern: ["#/explore", "#/explore/:q"] },
  segments:  { pattern: ["#/segments", "#/segments/:q", "#/library", "#/catalog", "#/catalog/:q"] },
  segment:   { pattern: ["#/segment/:slug", "#/project/:slug"] },
  tool:      { pattern: ["#/tool/:id", "#/tool/:id/:arg"] },
  go:        { pattern: ["#/go/:code"] },
  tools:     { pattern: ["#/tools"] },
  play:      { pattern: ["#/play"] },
  minecraft: { pattern: ["#/minecraft"] },
  profile:   { pattern: ["#/profile"] },
  more:      { pattern: ["#/more"] },
};
```

- `app/src/router/index.js`:

```js
export function parseHash(hash) { /* -> { kind, ...params } | { kind: "notfound", h } */ }
export function buildHref(kind, params = {}) { /* inverse of parseHash */ }
export function useHash() { /* Solid signal bound to hashchange (moved verbatim) */ }
```

API shapes:

```ts
type Route =
  | { kind: "home" }
  | { kind: "following" }
  | { kind: "explore"; q: string }
  | { kind: "segments"; q: string }
  | { kind: "segment"; slug: string }
  | { kind: "tool"; id: string; arg?: string }
  | { kind: "go"; code: string }
  | { kind: "tools"; sectionId: string | null }
  | { kind: "profile" } | { kind: "more" } | { kind: "notfound"; h: string };
```

Steps:

1. Move `useHash` verbatim from `App.jsx` lines 226–232 into `router/index.js`.
2. Reimplement the `route()` memo (App.jsx lines 622–643) as pure `parseHash`, preserving
   every branch including the three legacy aliases. Map `#/play` → `{ kind: "tools",
   sectionId: "play" }` and `#/minecraft` → `{ kind: "tools", sectionId: "minecraft" }`
   exactly as today.
3. Add `buildHref` covering every construction site: `tool(id, arg?)`,
   `segment(slug)`, `explore(q)`, `segments(q?)`, `go(code)`, plus the eight static
   routes. Keep hash encoding semantics identical (`encodeURIComponent` on params).
4. Rewrite `App.jsx`'s internal `route()` memo to `parseHash(hash())` and replace all
   inline `href={"#/tool/" + …}` strings with `buildHref`. This is the only behavior-
   adjacent edit in the phase, and it is covered by goldens + new unit tests.
5. Tests: `app/src/router/router.test.js` (vitest, see Idea 5 / test-gate proposal for
   runner setup; if vitest is not yet installed, ship as a plain `node --test` file —
   the module is framework-free so either runner works). Cases: all 11 kinds parse;
   `arg` splitting on `#/tool/trip/days`; empty hash → home; unknown hash →
   notfound with `h` preserved; every legacy alias maps to its canonical kind;
   `buildHref(parseHash(h))` round-trips for a table of ~25 representative hashes;
   `parseHash(buildHref(kind, params))` round-trips for every kind.

Acceptance: goldens byte-identical; `check.py` still passes (App.jsx still contains the
literals — the regex blocks still match because we only replaced *usage* sites, not the
table definitions).

### Phase 2 — Extract shell chrome and route views (2 days, zero behavior change)

Files to create (all moved verbatim first, then de-globalized):

- `app/src/shell/composer.js`: `draft` signal, `doPost`, `getFeed`, `addFeedPost`,
  `seededPosts`, `userPost`, plus `counts()` helper. Imports storage helpers (still
  the App.jsx-local copies at this stage — Idea 2 unifies them later).
- `app/src/shell/LeftNav.jsx`, `CenterHead.jsx`, `Rails.jsx`, `Shell.jsx`:
  moved components with explicit props:

```jsx
<LeftNav route={route()} />
<CenterHead route={route()} draft={draft()} setDraft={setDraft} onPost={doPost} />
<Rails catalog={catalog()} favCount={favs().length} toolCount={TOOLS.length} />
<Shell route={route()} catalog={catalog()} catErr={catErr()}>{view}</Shell>
```

- `app/src/routes/*.jsx`: one file per view, moved verbatim. Shared presentational
  pieces `ToolCard` and `FeedCard` move to `app/src/shell/cards.jsx` and are imported
  by the routes that use them (`Home`, `Following`, `Explore`, `ToolsFiltered`,
  `Profile`).
- `app/src/routes/ToolPage.jsx` gains the lazy boundary:

```jsx
import { Suspense, lazy } from "solid-js";
export default function ToolPage(props) {
  const tool = () => toolById(props.id);
  // Phase 2: loader resolves synchronously to the statically imported View
  // (parity). Phase 4 / Idea 3: loader becomes a dynamic import().
  const View = lazy(tool().loader);
  return (
    <Suspense fallback={<p class="meta">Loading tool…</p>}>
      <View arg={props.arg} />
    </Suspense>
  );
}
```

To keep Phase 2 behavior-identical, the registry loader initially wraps the existing
static imports (`loader: () => Promise.resolve({ default: ViewSnake })`). The async
shape is what matters — swapping the loader body for a real `import()` later touches
generated code only.

Steps:

1. Create `shell/composer.js` by moving lines 196–216 + 514–521; update imports.
2. Create `shell/cards.jsx` (`ToolCard` lines 234–246, `FeedCard` lines 248–266).
3. Create `shell/LeftNav.jsx` (523–554), `shell/CenterHead.jsx` (556–578),
   `shell/Rails.jsx` (580–617), `shell/Shell.jsx` (the 3-column grid + footer
   extracted from `App` lines 648–677).
4. Create the 10 `routes/` files by moving each view function verbatim.
5. Reduce `App.jsx` to the composition root (~90 lines at this stage; ~60 after
   Phase 4 removes the tables).
6. Tests: golden parity (full suite); new `routes.test.js` asserting every route kind
   resolves to a defined view component; a `shell` smoke test rendering `LeftNav` for
   each route kind and asserting the `on` class lands on the right item (requires the
   props-driven rewrite — the test is what forces the de-globalization to be real).

Acceptance: goldens byte-identical; `check.py` still passes (tables still in App.jsx).

### Phase 3 — Generator-owned registry (2 days)

This phase moves the source of truth. New files:

- `app/tools/gen-registry.py`: reads (a) `app/public/catalog.json`, (b) per-tool
  manifests, (c) `app/src/tools/*.jsx` export lists (via a real parser — Python
  `ast`-equivalent for JSX is overkill; instead the manifests declare `module` +
  `view` and the generator verifies the export with a targeted regex anchored to
  `^export (function|const) <View>\b` on line starts, which is strictly narrower and
  safer than today's block-scrape), and emits:
  - `app/src/registry/tools.manifest.js` (generated, checked in):

```js
// GENERATED by app/tools/gen-registry.py — do not edit.
export const TOOLS = [
  { id: "snake", title: "Snake", desc: "Port of games/snake.",
    module: "./tools/Games.jsx", view: "ViewSnake", section: "play",
    loader: () => import("./tools/Games.jsx").then(m => ({ default: m.ViewSnake })) },
  // … 59 more
];
export const SECTIONS = [
  { id: "everyday", title: "Everyday", ids: ["calc", "bmi", /* … */] },
  // … 3 more
];
```

  - `app/src/registry/segments.manifest.js` (generated, checked in):

```js
// GENERATED snapshot of app/public/catalog.json (140 entries at build time).
export const SEGMENTS_SNAPSHOT = [ /* { slug, name, category, stack, status, path }… */ ];
export const PORTED = { /* slug -> tool id, 58 rows */ };
export const RUNNABLE = { /* slug -> entry file, 9 rows */ };
```

- `app/src/registry/index.js` (hand-written, stable API):

```js
export { TOOLS, SECTIONS } from "./tools.manifest.js";
export { PORTED, RUNNABLE, SEGMENTS_SNAPSHOT } from "./segments.manifest.js";
export function toolById(id) { … }
export function bySlug(slug, liveCatalog) { /* live catalog first, snapshot fallback */ }
export function rank(entry) { … }
export function searchAll(q, { tools, entries }) { … }  // pure, inject data
```

- Per-tool manifests: to avoid a flag day, Phase 3 generates the manifests
  *from the current App.jsx tables* (`gen-registry.py --bootstrap` scrapes once,
  using the same regexes as check.py, and writes `app/src/tools/*.manifest.json`).
  From then on the manifests are the source of truth and App.jsx tables are deleted.
  Manifest shape per tool module file:

```json
{
  "module": "./tools/Games.jsx",
  "tools": [
    { "id": "snake", "title": "Snake", "desc": "Port of games/snake.",
      "view": "ViewSnake", "section": "play", "portedFrom": ["snake"] }
  ]
}
```

  `portedFrom` (segment slugs) inverts into `PORTED`; `section` aggregates into
  `SECTIONS` with order defined by a small `sections.json`
  (`["everyday","play","minecraft","stories"]` + titles).

Steps:

1. Write the generator with `--bootstrap` (scrape current App.jsx once) and
   `--check` (verify generated files are up to date — for CI).
2. Run bootstrap; review the emitted manifests as a diff against the deleted tables
   (a script asserts set-equality of ids, titles, descs, PORTED pairs, RUNNABLE
   pairs, and section partitions).
3. Delete the four literals from `App.jsx`; rewire all consumers to `registry/`.
4. Update `check.py`: replace the App.jsx block-scrapes (lines 55–94) with (a) a
   freshness check (`gen-registry.py --check` passes), (b) validation of manifests
   against `catalog.json` and disk (same assertions, new source), and (c) an
   import-direction gate (forbid `registry/`→`routes/`, `tools/`→`shell|routes|App`).
   Keep every other check untouched.
5. Wire `ensureCatalog` fallback: `registry/index.js` exposes
   `resolveCatalog(liveOrNull)` returning live data when the fetch succeeded, else
   `SEGMENTS_SNAPSHOT` with a `stale: true` flag the `Shell` surfaces as a banner
   ("Showing built-in segment list — catalog.json unavailable").
6. Tests: generator unit tests (bootstrap output equals checked-in tables on the base
   commit; `--check` fails after manifest tamper; invalid manifest — unknown
   section, duplicate id, missing view export — exits nonzero with file/line);
   registry `index.js` tests (toolById miss → null; rank ordering PORTED < RUNNABLE
   < source; searchAll top-12 caps); `resolveCatalog` fallback test.

Acceptance: goldens byte-identical (with live catalog present); goldens-with-blocked-
catalog show the stale banner instead of today's total-outage screen; `check.py` fully
green on the new assertions; `App.jsx` under 100 lines.

### Phase 4 — Lazy seam activation + cleanup (1 day)

1. Flip the generated `loader` bodies from sync wrappers to real dynamic imports
   (one generator flag: `--lazy/--no-lazy`, default lazy). Verify with
   `vite build --mode analyze` (or `rollup-plugin-visualizer` if available) that
   `dist/assets` contains one chunk per tool module and the entry chunk shrinks.
2. Add `<ErrorBoundary>` around the `<Suspense>` in `ToolPage` so a failed chunk load
   renders "Tool failed to load — retry" instead of a blank view.
3. Delete `App.jsx`'s now-unused static tool imports; run the import-direction gate.
4. Final `App.jsx` (~60 lines) + full golden suite + `check.py` + router/registry
   unit tests green.

### Files touched (summary)

| Action | Files |
|---|---|
| Create | `app/src/router/{index.js,routes.js}`, `app/src/registry/{index.js,validate.js}`, `app/src/shell/{Shell,LeftNav,CenterHead,Rails,cards}.jsx`, `composer.js`, `app/src/routes/*.jsx` (10), `app/tools/gen-registry.py`, `app/src/tools/*.manifest.json` (9), tests |
| Generate (checked in) | `app/src/registry/{tools,segments}.manifest.js` |
| Rewrite | `app/src/App.jsx` (678 → ~60 lines) |
| Update | `app/tools/check.py` (replace scrapes with manifest validation + freshness + import gate) |
| Unchanged | `app/src/index.jsx`, `app/src/styles.css`, `app/src/tools/*.jsx` bodies, `app/server.py`, `app/vite.config.js` |

### Test matrix (all phases)

| Suite | Runner | Cases | Gate |
|---|---|---|---|
| Route goldens (HTML + screenshot) | Playwright / snapshot script | ~20 routes incl. 3 legacy aliases | Byte-identical vs Phase 0 baseline (except stale-catalog banner case) |
| `router.test.js` | vitest or `node --test` | ~60 (parse × kinds, build × kinds, round-trips) | Must pass before Phase 2 |
| `routes.test.js` + LeftNav smoke | vitest | 11 + 8 | Must pass before Phase 3 |
| Generator tests | pytest | bootstrap-equality, check-freshness, 6 invalid-manifest rejections | Must pass for Phase 3 merge |
| Registry tests | vitest or `node --test` | toolById/bySlug/rank/searchAll/resolveCatalog (~25) | Must pass for Phase 3 merge |
| `check.py` (updated) | CI | all existing + freshness + import-direction | Green on every phase |
| Bundle audit | `vite build` | entry chunk smaller after Phase 4; 9 tool chunks present | Informational in Phase 4 |

---

## 4. Risks and mitigations

### R1 — The bootstrap scrape bakes in an existing inconsistency

**Risk:** `--bootstrap` scrapes today's App.jsx with the same fragile regexes. If the
current tables already contain a latent inconsistency that `check.py` happens to miss
(e.g. a duplicate id hidden by dict-collapse in `dict(re.findall(...))` — note that a
duplicate key silently keeps the last value), the generator would canonize the bug.

**Mitigation:** (1) Before bootstrap, run an independent audit script that parses the
tables with a stricter method (duplicate detection via `findall` list length vs dict
length; section-partition check via multiset comparison) and fails loudly on any
discrepancy. (2) The bootstrap output is reviewed as a human-readable diff, not
blindly committed. (3) The generator's own validation (duplicate-id → error, unknown
section → error) runs on the bootstrapped manifests immediately, so canonized bugs
surface in the same PR.

### R2 — check.py and the split must land atomically

**Risk:** The moment the tables leave `App.jsx`, today's `check.py` fails (its regex
blocks find nothing → "registries parsed FAIL"). A PR that moves the tables without
updating `check.py` breaks CI; a PR that updates `check.py` first breaks against the
old tree.

**Mitigation:** Phase 3 is a single atomic PR containing the generator, the manifests,
the App.jsx deletion, and the check.py rewrite. To keep it reviewable, Phases 1–2 land
first (pure moves, check.py untouched), so the Phase 3 diff is dominated by generated
files (marked `linguist-generated`) plus the check.py assertion swap. CI runs both old
and new assertions during a one-commit overlap: the new `check.py` accepts *either*
source (tables in App.jsx *or* fresh manifests) with a deprecation warning, and the
warning becomes an error one release later. This two-step keeps `main` green at every
commit.

### R3 — Circular imports during the transition

**Risk:** While views still live in `App.jsx` but import helpers from new modules
(e.g. `buildHref` from `router/`), and `router/` has no reason to import `App.jsx`,
a careless move could create `App.jsx → routes/X.jsx → App.jsx` (for `toolById` or
`PORTED`) before the registry exists.

**Mitigation:** Strict phase ordering: Phase 1 moves only `useHash` + pure route
parsing (no dependency on registries); Phase 2 moves views but leaves them importing
registries from `App.jsx` (same module, now re-exported — no new edges); Phase 3
introduces `registry/` and flips all consumers in one commit. The import-direction
gate is added in Phase 3 and would catch any cycle introduced later. Additionally, a
one-line cycle check (`madge --circular app/src/App.jsx`, or a 20-line Python import
graph walk if madge is unavailable) runs in CI from Phase 1 onward.

### R4 — Solid `lazy()` + `Dynamic` interaction bugs

**Risk:** Today's `ToolPage` uses `<Dynamic component={tool().View}>`. Phase 2 wraps
this in `lazy()` + `<Suspense>`. Solid's `lazy` expects a loader returning
`{ default: Component }`; a malformed loader (e.g. returning the module namespace
without `.default`) renders nothing with no error, which goldens would catch but
which is annoying to debug per tool.

**Mitigation:** (1) Phase 2 loaders are sync wrappers over the *existing* static
components, so any rendering breakage is attributable to the `lazy`/`Suspense`
mechanics alone, not to code splitting — a minimal blast radius. (2) The `routes.test.js`
suite renders every tool id's loader and asserts a non-empty result, catching
malformed loaders for all 60 tools in one test run. (3) `<ErrorBoundary>` with a
visible fallback is added in Phase 4, so production chunk-load failures are never
silent.

### R5 — Bookmark/deep-link regressions

**Risk:** Rewriting route construction as `buildHref` could subtly change encoding
(e.g. double-encoding a slug, or dropping the `#/home` alias) and break bookmarked
URLs or the `#/go/<code>` short links.

**Mitigation:** The round-trip test table in Phase 1 includes every alias and an
encoding torture case (slug with spaces/unicode, query with `&`/`#`/`%`). Goldens
cover navigation *between* routes (click-through from Explore results and segment
detail links), not just direct loads. `buildHref` is specified to produce
byte-identical strings to today's inline concatenations for all existing call sites —
verified by a characterization test that runs both implementations over the full
catalog (all 140 slugs) and asserts equality before the old call sites are deleted.

### R6 — Generated files drift from manifests

**Risk:** A developer edits a manifest but forgets to regenerate, committing stale
`tools.manifest.js`. Or worse, edits the generated file directly.

**Mitigation:** Generated files carry a `// GENERATED — do not edit` header plus a
content hash of their inputs; `gen-registry.py --check` (run by `check.py` and CI)
fails on staleness with the exact regeneration command. A pre-commit hook runs
`--check` for instant feedback. Direct edits to generated files are caught because the
hash covers the generator version + inputs, and any hand edit breaks the byte-equality
with fresh output.

---

## 5. Rollout and next steps

### 5.1 Sequencing with sibling proposals

This proposal is the **keystone** of the architecture track and should land first:

1. **Idea 1 (this doc)** — registry/router/shell split + generator. Lands in 4 phases
   over ~5 days. Unblocks everything below.
2. **Idea 2 (unified storage)** — lands after Phase 2 (composer extraction), because
   the composer module is the first consumer of the unified store, and the old
   App.jsx-local `storeGet`/`storeSet` disappear with the god-file.
3. **Idea 3 (per-tool modules)** — lands after Phase 4, consuming the lazy seam in
   `ToolPage` and extending the manifest format with per-tool chunk hints.
4. **Idea 4 (data-layer extraction)** — independent of Phases 1–2, but its JSON-asset
   loaders plug into the registry, so it should rebase onto Phase 3.
5. **Idea 5 (server + tooling consolidation)** — extends `gen-registry.py` into the
   full catalog builder; naturally follows Phase 3 as a second generator milestone.

### 5.2 PR plan

| PR | Content | Size | Risk |
|---|---|---|---|
| #A1 | Phase 0 goldens + baseline log | Small (tooling only) | None — no product code |
| #A2 | Phase 1: `router/` + `buildHref` migration + router tests | Medium (~400 lines) | Low — pure functions, goldens guard |
| #A3 | Phase 2: `shell/` + `routes/` extraction + cards + composer | Large (~800 lines moved, ~100 new) | Low — verbatim moves, goldens guard |
| #A4 | Phase 3: generator + manifests + registry + check.py rewrite | Large (~600 new, ~400 generated) | Medium — atomic source-of-truth move; mitigated by R2 overlap gate |
| #A5 | Phase 4: lazy flip + ErrorBoundary + final cleanup | Small (~100 lines) | Low — one flag, bundle audit |

Each PR carries its phase's acceptance criteria (Section 3) as its merge checklist.
#A4 requires two reviewers (one for the generator, one for check.py); the others need
one.

### 5.3 Post-merge follow-ups (not in scope, tracked as issues)

- **Type the registry with JSDoc or TypeScript.** The `Route` and `ToolEntry` shapes in
  Section 3 are written as TS types aspirationally; the codebase is currently plain
  JSX/JS. Adding `// @ts-check` + JSDoc typedefs to `router/` and `registry/` would
  give editor feedback for the constraints check.py enforces at build time. (Effort:
  0.5 day; depends on nothing.)
- **Document the legacy aliases.** `#/library`, `#/catalog…`, `#/project/…` are
  preserved but undocumented. File an issue to either document them as permanent or
  announce a sunset with redirect logging (count alias hits for one release, then
  decide). The `ROUTES` table makes this a data change.
- **Embed-mode shell.** With props-driven chrome, a `?embed=<tool-id>` query mode that
  renders `ToolPage` without `LeftNav`/`Rails` becomes a ~30-line addition to `Shell`.
  Useful for iframeing single tools from the segment READMEs. (Blocked on this
  proposal; requested by no one yet — keep as an idea, not a commitment.)
- **Delete the overlap gate.** The Phase-3 transitional check.py acceptance of both
  old and new sources must be removed one release after #A4 (tracked TODO with the
  release number in the code comment).

### 5.4 Definition of done

- [ ] `app/src/App.jsx` ≤ 80 lines and imports only from `router/`, `registry/`,
      `shell/`, `routes/`.
- [ ] Zero `"#/…"` string literals outside `app/src/router/` (enforced by a
      `check.py` grep gate).
- [ ] Zero hand-edited registry tables (TOOLS/PORTED/RUNNABLE/SECTIONS exist only in
      generated files + manifests).
- [ ] `python app/tools/check.py` green, including freshness + import-direction gates.
- [ ] Router unit tests (≥60 cases), generator tests, registry tests green in CI.
- [ ] Route goldens byte-identical to Phase 0 baseline (except the intentional
      stale-catalog banner case, which has its own golden).
- [ ] `vite build` succeeds; entry chunk contains no tool-view code after Phase 4
      (verified by grepping the entry bundle for a sentinel like `ViewSnake`).
- [ ] New-tool onboarding doc (`docs/ADD-A-TOOL.md`, ~1 page) written from the
      manifest workflow and validated by adding one trivial tool following only the doc.

---

*End of Idea 1. Word-count target: ≥3000. Verify with the shell before submitting.*
