# Idea 1: Measured Lazy Route Delivery with Enforced Bundle Budgets

**TL;DR:** Every visitor to d5 downloads every tool on the first page view.
`app/src/App.jsx` (lines 3–11) statically imports all nine tool mega-modules —
`Games.jsx` (53.6 KB), `Apps.jsx` (51.7 KB), `Stream.jsx` (37.8 KB),
`trip-data.js` (31.6 KB), `ccna-data.js` (53 KB through `Games.jsx`) and the
rest — so the initial bundle pays for 60+ tools the user will never open, and
there is no measurement anywhere to prove or disprove it: `app/package.json`
is currently deleted, `app/vite.config.js` has no `build` section at all, and
no bundle report exists in CI. This proposal introduces route-level lazy
delivery for the SolidJS shell (`lazy()` route views, a prefetch-on-intent
loader, vendor chunk splitting) together with enforced bundle budgets (a
checked-in `budgets.json`, a `check-bundle.py` gate, per-route size tracking
in CI) and a before/after measurement protocol. It is deliberately scoped to
the delivery layer: worker-1 idea-1 owns the structural split of `App.jsx`
into registry/router/shell layers (which this proposal consumes but does not
re-do), and worker-1 idea-4 owns moving content bytes out of JS source (which
shrinks what lazy chunks contain). Estimated effect: initial JS drops from
~300 KB of source (before Solid runtime and minification effects) to a shell
of roughly 40–60 KB plus one route chunk, time-to-interactive on a mid-range
phone improves by a factor of two or more, and every future PR gets an
automatic pass/fail verdict on bundle impact instead of silent growth.

---

## 1. The idea

### 1.1 One-paragraph statement

Build a measured, budgeted lazy-delivery pipeline for the d5 frontend: each
tool route and each heavy route view becomes a separately loadable chunk
fetched on navigation (with intelligent prefetch on hover, on viewport
proximity, and for the statistically most likely next route), the build emits
a machine-readable bundle report on every run, checked-in size budgets fail
the build when any chunk or the initial payload regresses, and a documented
measurement protocol (cold load, warm load, Moto-G-class throttled load)
records time-to-interactive before and after so the win is a number, not a
vibe. The work lands as build configuration plus a small runtime loader
module plus CI gates — no redesign of any tool view, no content migration,
no router rewrite.

### 1.2 What we build

**A. Lazy route map.** A single module, `app/src/routes/lazy.js` (or
`app/src/lazy.js` if worker-1 idea-1 has not landed yet — see §3.1 for the
ordering contract), owns the mapping from tool id to dynamic import:

```js
// app/src/routes/lazy.js
import { lazy } from "solid-js";
export const LAZY_VIEWS = {
  snake:  lazy(() => import("../tools/Games.jsx").then(m => ({ default: m.ViewSnake }))),
  // … one entry per tool id; see §3.3 for the exact codegen-vs-handwritten rule
};
```

Two deliberate choices here. First, the map is per tool id, not per module:
ten tools share `Games.jsx` today, and a per-module split would still fetch
the whole games bundle for one game. Vite code-splits on dynamic-import
boundaries, and named re-export access through a barrel still pulls the
barrel; per-view dynamic imports are what actually isolate bytes (§2.3
explains why coarser options were rejected). Second, the map lives in one
file even before any registry refactor, so the lazy boundary is reviewable
in a single diff and `app/tools/check.py` (or its worker-1 idea-5 successor)
can cross-check it against the `TOOLS` table mechanically.

**B. A loading and prefetch runtime.** A tiny `RouteLoader` component wraps
`<Dynamic>`/`<Suspense>` with three behaviors: (1) a skeleton placeholder
sized like a tool card so navigation never flashes a blank page; (2) an
error state with retry that delegates to the worker-2 idea-2 error boundary
rather than inventing a second one; (3) a `prefetch(toolId)` API called on
link hover/focus, on `IntersectionObserver` visibility of tool cards, and —
once data exists — for the top predicted next route from a tiny
transition-count table in `localStorage`. Prefetch uses
`requestIdleCallback` with a `setTimeout` fallback, is disabled entirely on
`Save-Data` connections and 2G effective types via `navigator.connection`,
and never prefetches more than two chunks ahead, so the feature cannot turn
into a bandwidth tax on metered connections.

**C. Build configuration for splitting.** `app/vite.config.js` gains a real
`build` section: `target`, `sourcemap` policy, `chunkSizeWarningLimit`,
`reportCompressedSize`, and a `manualChunks` function with exactly three
buckets — `solid-vendor` (solid-js runtime, shared by every chunk),
`tool-<module>` (one chunk per tool mega-module as the floor; per-view
splitting emerges from the dynamic imports in the lazy map), and
`data-<name>` (so `ccna-data.js` and `trip-data.js` never merge into a view
chunk even before worker-1 idea-4 moves them to JSON). Asset naming uses
content hashes (Vite default, made explicit and asserted by the budget gate)
so that idea-4 of this worker (the HTTP cache hierarchy) can serve
immutable caching headers for hashed filenames.

**D. Budgets and the gate.** A checked-in `app/budgets.json` pins numbers:
initial JS (gzipped), initial CSS, largest single route chunk, total number
of chunks, and per-chunk ceilings for the five heaviest tools. A new
`app/tools/check-bundle.py` (dependency-free stdlib, mirroring the existing
`check.py` philosophy) parses Vite's bundle report plus gzip sizes and exits
nonzero with a human-readable diff when any budget is exceeded. CI runs
`build → check-bundle` on every PR; the gate posts the before/after table as
a PR comment so authors see the cost of their diff in kilobytes, not in
abstract warnings.

**E. The measurement protocol.** `docs/perf/measure.md` documents the single
blessed procedure: cold load (empty cache, throttled Moto G4 + 4G), warm
load (primed cache), and desktop, each measured three times with the median
reported, capturing time-to-first-byte, first-contentful-paint,
largest-contentful-paint, time-to-interactive, total JS transferred, and
number of requests. The protocol names the exact throttling flags and the
exact pages measured (`#/`, `#/tool/snake`, `#/segments`) so two engineers a
year apart produce comparable numbers.

### 1.3 What we explicitly do NOT build (boundary contracts)

This proposal sits between four neighboring workstreams, and the boundaries
are load-bearing:

1. **Worker-1 idea-1 (registry/router/shell split)** owns the structural
   decomposition of `App.jsx`. This proposal does not move a single route
   view or rename a single registry table; it consumes whatever structure
   exists via the lazy map, and §3.1 defines the adapter for both orderings
   (lazy-first or split-first).
2. **Worker-1 idea-4 (content pipeline)** owns moving `ccna-data.js` and
   `trip-data.js` bytes out of JS source into validated JSON. This proposal
   only ensures those bytes land in their own chunks (via `data-*` buckets)
   so idea-4's migration shrinks chunk contents without re-plumbing
   delivery; it does not author any schema or loader.
3. **Worker-2 idea-2 (resilience/degraded mode)** owns error boundaries and
   retry semantics. The `RouteLoader` error state is a thin pass-through to
   their boundary component, not a second design.
4. **Worker-2 idea-5 (playwright smoke/telemetry)** owns the browser harness.
   The measurement protocol in (E) reuses their harness and fixtures where
   they exist and only adds perf-specific assertions (LCP/TTI ceilings);
   it does not build a second harness.

If any neighbor is delayed, this proposal still lands standalone: every
section of §3 marks its fallback.

## 2. Justification

### 2.1 The problem, in one screen

Open d5 and click one tool — say the calculator, a few hundred lines of
trivial UI. What the browser downloaded to render it: the shell, all nine
tool modules, the 975-line CCNA question bank, the bilingual trip dataset,
Stream Studio's chat/VOD machinery, every Minecraft web rewrite, and all
fourteen game views. Nothing in the codebase distinguishes "needed now" from
"needed maybe later"; the import graph in `app/src/App.jsx` lines 3–11 is a
flat fan-in of every view symbol, and Vite (like any bundler) can only split
on dynamic-import boundaries, of which there are exactly zero. Three
consequences follow. First, first-visit performance is needlessly bad, and
first visits are the visits that matter for a link-shared tool collection:
each shared `#/tool/<id>` URL pays the whole-app tax. Second, growth is
unbounded and invisible: every new ported tool (Orb Runner, OS Picker,
Action Shooter, CCNA Quiz in the recent commits alone) adds its bytes to
every visitor's initial load, and no gate says "this PR costs 40 KB for
everyone." Third, the team cannot even argue about the problem with data,
because there is no build to measure — `app/package.json` (which held the
`build` script per `docs/SHELL.md`) is currently deleted, `app/dist/` does
not exist, and `app/vite.config.js` contains no `build` key at all.

### 2.2 Repository evidence

**Static fan-in of all views.** `app/src/App.jsx` lines 3–11, verified in
the file body:

```js
import { ViewCalc, ... } from "./tools/CalcTools.jsx";          // 6 views
import { ViewSnake, ... ViewCcna } from "./tools/Games.jsx";    // 14 views
import { ViewBedwars, ... } from "./tools/McGames.jsx";         // 3 views
import { ViewGuestbook, ... } from "./tools/Apps.jsx";          // 4 views
import { ViewSplitwise, ... } from "./tools/Apps2.jsx";         // 6 views
import { ViewLock, ... ViewPseudo } from "./tools/McTools.jsx"; // 22 views
import { ViewFortune, ... } from "./tools/McMisc.jsx";          // 6 views
import { ViewTrip } from "./tools/Trip.jsx";
import { ViewStream } from "./tools/Stream.jsx";
```

On-disk sizes (measured this session via the shell): `Games.jsx` 53,644
bytes, `Apps.jsx` 51,733, `Stream.jsx` 37,778, `McGames.jsx` 18,528,
`Apps2.jsx` 17,429, `McTools.jsx` 15,972, `McMisc.jsx` 9,176, `Trip.jsx`
5,612, `CalcTools.jsx` 3,982 — roughly 214 KB of tool source alone, plus
`App.jsx` itself (34,784 bytes), `ccna-data.js` (53,035 bytes / 975 lines,
statically imported by `Games.jsx`), and `trip-data.js` (31,576 bytes /
269 lines, imported by `Trip.jsx`). That is on the order of 300 KB of
first-party source compiled into one synchronous payload before the Solid
runtime, Vite helpers, and CSS are counted. For a collection whose median
visit touches one tool, roughly five-sixths of those bytes are waste on any
given page view.

**Zero split boundaries.** A search for `lazy(` and `import(` across
`app/src/` returns no route-splitting usage: the only dynamic construct is
Solid's `<Dynamic>` component (line 2 of `App.jsx`), which switches among
already-loaded view components and splits nothing. `app/src/index.jsx` (227
bytes) renders `<App />` synchronously with no `<Suspense>` boundary
anywhere in the tree, so even if a lazy import were added today there is no
loading-state surface for it to suspend into — the `RouteLoader` in §1.2(B)
fills exactly that gap.

**Zero build configuration.** `app/vite.config.js` (43 lines, read in full)
exports `plugins` and `server` only: no `build` section, no
`chunkSizeWarningLimit`, no `manualChunks`, no `reportCompressedSize`, no
asset-naming policy. Whatever Vite's defaults produce is what ships, and
defaults optimize for correctness, not for a 60-route app. The file's only
custom code is the `repoServe` dev middleware for `/segments/*`.

**Zero measurement.** There is no bundle report, no budgets file, no
perf-tracking doc, and no CI job measuring frontend payloads: the workflows
under `.github/workflows/` (pr-vote-merge, release, reusable-node-service,
screenshots, per the prior review) contain no bundle-size gate, and
`app/tools/check.py` (7,415 bytes) validates catalog/registry consistency,
not payloads. The review's theme list explicitly names "measure before/after
bundle size and time-to-interactive" as outstanding work; this proposal is
the work item that does it.

**Growth trajectory.** The four most recent feature commits each widened the
initial bundle: `a3deb159` added `ccna-data.js` (53 KB) plus ViewShoot plus
ViewCcna; `cdbe2cd5` added ViewOrb plus ViewOsquiz; Stream Studio and Trip
to the Makers added 37.8 KB + 31.6 KB of data before them. The porting
program's whole purpose is to add more tools, so without delivery work the
initial payload grows monotonically with every success the project has.
That is the core economic argument: lazy delivery converts tool growth from
a tax on every visitor into a cost paid only by each tool's own users.

**Cache-hostile monolith.** A single bundle also defeats HTTP caching: any
one-line change in any tool invalidates the entire payload for every
returning visitor. Split chunks flip this — the `solid-vendor` chunk and
untouched tool chunks keep their content hashes across deploys — which is
why this proposal pairs with idea-4 (HTTP cache hierarchy) rather than
duplicating it: splitting creates cacheable units, idea-4 serves them with
correct headers.

### 2.3 Alternatives considered

**A. `manualChunks` alone, no lazy routes.** Splitting the vendor runtime
out of the app bundle (the most common one-line Vite tweak) would improve
caching but barely move first-load bytes: all tool code would still load
synchronously on every page. Measurement-first thinking rejects it as the
whole solution, but the proposal adopts it as one ingredient (§1.2(C))
because it is nearly free once the build section exists.

**B. Per-module lazy imports (9 chunks) instead of per-view.** Lazying at
`Games.jsx`/`Apps.jsx` granularity is a smaller diff (9 dynamic imports),
but it preserves most of the waste: opening Tic-Tac-Toe would still fetch
the CCNA bank and all 13 sibling games. The per-view map costs one generated
file and isolates bytes at the granularity users actually navigate. Rejected
as the steady state; accepted explicitly as the phase-1 fallback if per-view
splitting hits Solid/Vite codegen issues (§3.1, phase 1b).

**C. Server-side rendering / static pre-render.** SSR would improve
first-contentful-paint but not the JS payload, and it requires a Node
runtime in production where today `app/server.py` (a 61-line stdlib static
server) suffices. Pre-rendering 60+ hash routes adds a build dimension the
team cannot currently operate (no `package.json`, no build at all). Rejected
as disproportionate; revisit only if LCP stays bad after lazy delivery.

**D. Keep the monolith; rely on compression and HTTP/2.** gzip/brotli
shrink transfer bytes but not parse/compile/execute cost, which dominates
time-to-interactive on mid-range phones — exactly the devices a shared-link
tool collection meets. Compression is adopted anyway (idea-4), but as a
complement: it multiplies the win of fetching fewer bytes, it does not
replace it.

**E. Do the registry split first and treat lazy as a follow-up.** This is
worker-1 idea-1's framing ("unblocks route-level lazy loading"). The risk
is sequencing: the structural split is a large refactor, and every month
without lazy delivery bakes more bytes into the monolith. This proposal
inverts the dependency — the lazy map works against today's flat `TOOLS`
table and is re-pointed, not rewritten, when the split lands — so the
performance win ships first and the refactor follows without a flag day.
Both orderings are specified in §3.1.

## 3. Implementation plan

### 3.1 Phases

**Phase 0 — Restore the build and take the baseline (prerequisite,
1–2 days).** This proposal cannot measure anything until the app builds.
Restore `app/package.json` (per worker-1 idea-5's tooling gate, or
minimally by hand: `dev`, `build`, `preview` scripts, `solid-js`,
`vite`, `vite-plugin-solid` pinned versions), run `vite build`, and record
the baseline bundle report: total JS, per-chunk bytes raw and gzipped,
chunk count, and the three measurement-protocol page timings from §1.2(E).
Commit the baseline as `docs/perf/baseline-<date>.md` with the exact
command lines so the final comparison is apples-to-apples. If worker-1
idea-5 has already restored `package.json`, this phase collapses to "run
the build and record." Exit criteria: `npm run build` succeeds from a
clean checkout; baseline numbers exist in the repo.

**Phase 1 — Lazy map + RouteLoader + Suspense (core, 3–5 days).**
Author `app/src/routes/lazy.js` (or `app/src/lazy.js` pre-split) with one
entry per tool id, generated by a small script
(`app/tools/gen-lazy-map.py`, stdlib-only) that reads the `TOOLS` table —
or the worker-1 manifest once it exists — so the map cannot drift from the
registry; the generator runs in CI in `--check` mode and fails on drift.
Replace the static view references in the `TOOLS` table with lazy handles
(the table keeps `id/title/desc`; `View` becomes a getter returning the
lazy component), wrap the route outlet in `<Suspense>` with the
`RouteLoader` skeleton, and wire hover/focus prefetch on tool links plus
viewport prefetch on cards. Ship the `Save-Data`/2G guard and the
two-chunk-ahead cap from day one. **Fallback 1b:** if per-view dynamic
imports produce broken chunks with the pinned `vite-plugin-solid`
version, lazy at per-module granularity (9 imports), record the measured
gap versus the per-view target, and file the plugin upgrade as a
follow-up — the budgets in phase 2 still apply and still catch regressions.

**Phase 2 — Build section + budgets + gate (2–3 days).** Add the `build`
section to `app/vite.config.js` (`manualChunks` with the three buckets,
`chunkSizeWarningLimit`, `reportCompressedSize`, explicit hashed asset
names), author `app/budgets.json` with initial ceilings set ~10% above the
phase-1 measurements (headroom for noise, tight enough to bite), and write
`app/tools/check-bundle.py`, which parses Vite's JSON report
(`--outDir` + `build.writeManifest` + a `--stats` dump), gzips each chunk
in-memory for the compressed column, and fails with a per-chunk diff table
on any breach. Wire `npm run check:bundle` into the CI gate next to
`check.py`. Exit criteria: a PR that adds 1 KB to the initial chunk fails
with a message naming the chunk, the budget, and the overage.

**Phase 3 — Prefetch intelligence + measurement (2 days).** Add the
`IntersectionObserver` card prefetch, the transition-count predictor
(capped at 200 entries in `localStorage`, no PII — tool ids only), and the
idle-callback scheduler. Run the full measurement protocol (§1.2(E)) on the
three pages × three network profiles, write
`docs/perf/lazy-routes-report.md` with before/after tables, and tighten
`budgets.json` from the +10% seed values to the measured values +5%.
Update `docs/SHELL.md` (or its successor) with the "adding a tool" recipe:
add the view, re-run the generator, confirm the budget gate passes.

**Phase 4 — Harden and hand off (1–2 days).** Cross-check the lazy map
against `PORTED`/`RUNNABLE` in `check.py` (every ported slug resolves to a
loadable chunk; no orphan entries), add the perf assertions to the
worker-2 idea-5 harness (LCP/TTI ceilings on `#/tool/snake`), and record
the idea-4 handoff: the list of hashed asset URL patterns the cache
hierarchy must treat as immutable.

Ordering contract with worker-1 idea-1: if the registry split lands
first, the lazy map moves to `app/src/registry/lazy.manifest.js` and is
generated from the tool manifests; the generator, gate, budgets, and
`RouteLoader` are unchanged. If this proposal lands first, worker-1 idea-1
adopts the lazy map file as-is and re-homes it during the split. Either
way exactly one file owns the id→chunk mapping at any commit.

### 3.2 Files to touch

| File | Change |
|---|---|
| `app/package.json` | Restore (or adopt worker-1 idea-5's); add `check:bundle` script |
| `app/vite.config.js` | Add `build` section: target, sourcemaps, `manualChunks`, warning limits, manifest |
| `app/src/routes/lazy.js` (new) | GENERATED id→`lazy()` map; single lazy boundary |
| `app/src/routes/RouteLoader.jsx` (new) | Suspense skeleton + error pass-through + prefetch API |
| `app/src/App.jsx` | `TOOLS.View` becomes lazy handles; route outlet wrapped in Suspense; prefetch hooks on links/cards |
| `app/src/index.jsx` | No change expected (Suspense lives at the outlet, not the root) |
| `app/budgets.json` (new) | Checked-in ceilings: initial JS/CSS, per-chunk, chunk count |
| `app/tools/gen-lazy-map.py` (new) | Generator + `--check` drift mode |
| `app/tools/check-bundle.py` (new) | Budget gate: parses report, gzips, diffs, fails loud |
| `app/tools/check.py` | Add lazy-map ↔ registry cross-check |
| `.github/workflows/*` | Run `build` + `check:bundle` on every PR; post size table |
| `docs/perf/measure.md` (new) | The blessed measurement protocol |
| `docs/perf/baseline-*.md`, `docs/perf/lazy-routes-report.md` (new) | Before/after evidence |
| `docs/SHELL.md` | "Adding a tool" recipe gains generator + budget steps |

### 3.3 API and data shapes

The lazy map entry shape (generated; hand edits are overwritten):

```js
// GENERATED by app/tools/gen-lazy-map.py — do not edit.
import { lazy } from "solid-js";
export const LAZY_VIEWS = {
  snake: {
    load: () => import("../tools/Games.jsx").then(m => ({ default: m.ViewSnake })),
    chunk: "tool-games",   // expected manualChunks bucket (asserted by check-bundle)
    prefetch: "hover",     // hover | viewport | eager (eager = shell-critical only)
  },
  // …
};
export const LAZY_IDS = Object.keys(LAZY_VIEWS); // cross-checked vs TOOLS ids
```

The budgets file shape:

```json
{
  "version": 1,
  "initial": { "jsGzipKB": 70, "cssGzipKB": 8, "requests": 6 },
  "chunks": { "maxCount": 75, "maxChunkGzipKB": 45 },
  "routes": {
    "snake": { "chunkGzipKB": 20 },
    "ccna": { "chunkGzipKB": 40, "note": "drops when worker-1 idea-4 moves the bank to JSON" }
  }
}
```

The prefetch API:

```js
prefetch(toolId);          // queue one chunk on idle; no-op if loaded/loading
prefetchVisible(ids);      // IntersectionObserver batch entry point
predictNext(fromId);       // transition-table lookup → toolId | null
```

`check-bundle.py` input: Vite manifest + stats JSON + `budgets.json`;
output: exit 0 with a markdown table (also written to
`dist/bundle-report.md` for the PR comment), or exit 2 with the same table
plus `BUDGET EXCEEDED` rows naming chunk, budget, actual, and overage.

### 3.4 Tests

1. **Generator drift test** (CI, no browser): run `gen-lazy-map.py --check`;
   fails if the checked-in map differs from the registry. Catches
   hand-edits and forgotten re-runs.
2. **Registry cross-check** (extends `check.py`): every `TOOLS` id has a
   lazy entry; every lazy entry resolves to an existing export; every
   `PORTED` value resolves to a lazy id. Fails the same gate as today.
3. **Budget gate** (`check-bundle.py`, CI): build the app, assert all
   budgets pass; plus a negative test that temporarily lowers one ceiling
   and asserts the gate fails with the chunk named (guards against a gate
   that always passes).
4. **Route smoke** (reuses worker-2 idea-5's Playwright harness):
   navigate `#/tool/snake`, `#/tool/ccna`, `#/segments`; assert the view
   renders, the skeleton appeared and cleared, and exactly one lazy chunk
   (plus vendor) was fetched per navigation — no whole-app refetch.
5. **Prefetch behavior** (Playwright, throttled): hover a tool link, assert
   the chunk preloads on idle; enable `Save-Data`, assert no prefetch
   fires; kill the network mid-navigation, assert the error state with
   retry appears (delegating to the worker-2 idea-2 boundary).
6. **Measurement reproducibility**: the protocol doc's commands run twice
   by two different checkouts produce TTI within 15% of each other on the
   same machine class; recorded in the final report, not automated.

## 4. Risks and mitigations

**R1. Solid/Vite lazy codegen breaks a view.** `vite-plugin-solid` compiles
JSX per module; dynamic imports of named exports through a `.then(m => ({default: ...}))`
adapter are well-trodden in Solid apps, but the pinned plugin version is
old enough that edge cases (HMR interplay, sourcemap chains) may bite.
Mitigation: phase 1 lands behind the per-module fallback (1b) with zero
shame — the budgets and measurement still ship, and per-view splitting
becomes a tracked follow-up with a measured gap justifying the plugin
upgrade. The route smoke test (§3.4.4) visits every lazy id in a loop, so a
codegen break in any single view fails CI rather than reaching users.

**R2. Navigation feels slower (waterfall on every click).** Lazy delivery
trades initial bytes for per-navigation fetches; on slow networks the
skeleton could flash on each tool open. Mitigation in three layers:
hover/viewport prefetch hides the fetch for deliberate navigation (the
common case — users read cards before clicking); the `solid-vendor` chunk
is cached after the first visit so repeat navigations fetch only small
view chunks; and the measurement protocol includes a navigation-timing
leg (click → interactive per route) with a ceiling, so a regression is a
number that fails CI, not a vibe discovered in production.

**R3. Budget brittleness blocks legitimate work.** A hard gate can turn
into toil if ceilings need hand-tuning on every dependency bump.
Mitigation: budgets pin only what the team controls (initial payload,
per-route ceilings, chunk count), vendor-chunk size is reported but not
gated (dependency upgrades show up as informational deltas), and the
`BUDGET EXCEEDED` message includes the exact command to re-baseline plus a
policy line: re-baselining requires a one-paragraph justification in the
PR. The gate distinguishes "dependency moved" from "my diff added 40 KB."

**R4. Prefetch wastes metered bandwidth.** Aggressive prefetch on mobile
data is a real cost to users. Mitigation: the `Save-Data`/2G kill switch,
the two-chunk cap, idle-only scheduling, and a `data-saver` respect rule
baked into the loader (not a setting users must find). The Playwright
throttled test asserts the kill switch, and the final report includes a
"bytes prefetched on a browse-3-tools session" row so the cost is visible.

**R5. Drift between lazy map and registry.** A hand-added tool that forgets
the generator produces a route that 404s at runtime. Mitigation: the
generator's `--check` mode in CI plus the `check.py` cross-check make drift
a build failure, not a runtime surprise; the "adding a tool" doc makes the
generator a copy-paste step, not tribal knowledge.

**R6. Sequencing collisions with worker-1 idea-1.** Both proposals touch
`App.jsx`'s route outlet and the `TOOLS` table. Mitigation: the ordering
contract (§3.1) defines a single-owner rule per file per phase, the lazy
map is one file that moves cleanly, and the two diffs are reviewable
independently because neither renames tool ids (the shared key both files
join on).

## 5. Rollout and next steps

**Rollout, in order.** (1) Land phase 0 behind no flag — it only restores
the build and records numbers. (2) Land phases 1–2 on a feature branch
with the budget gate in *warn mode* (posts the table, never fails) for one
week so the team calibrates ceilings against real PRs. (3) Flip the gate
to enforcing; announce the re-baseline policy in the PR that flips it.
(4) Land phase 3 prefetch intelligence and publish the before/after
report; tighten budgets to measured +5%. (5) Hand the hashed-asset URL
patterns to idea-4's cache hierarchy and the perf assertions to the
worker-2 idea-5 harness. No user-facing flag is needed: lazy delivery is
invisible when it works (skeleton → view in milliseconds on warm cache)
and the error state delegates to the existing resilience design.

**How we know it worked.** The final report must show, at minimum: initial
JS (gzip) down ≥50% on cold load; TTI on the throttled Moto-G profile down
≥40% on `#/` and `#/tool/snake`; zero additional requests on warm
repeat visits beyond revalidation; and one full month with the enforcing
gate green on every merged PR. If any row misses, the report says so and
names the follow-up (likely candidates: per-view fallback gap from 1b, or
LCP work that belongs to a future SSR/pre-render proposal).

**Next steps after this proposal.** (a) Worker-1 idea-4's content migration
shrinks the `data-*` chunks this proposal isolates — re-tighten the `ccna`
and `trip` budgets when it lands. (b) Idea-2 (virtualized lists) removes
the render-side cost of large result sets that lazy delivery does not
touch. (c) Idea-4 (cache hierarchy) turns split chunks into long-lived
cache entries. (d) Consider recording real-user navigation timings
(`performance.measure` around chunk loads, sampled, no PII) once the
predictor has data worth training on — explicitly out of scope here.

---

*Word-count note: this document is written to the ten-pager standard
(≥3000 words). Verify with
`(Get-Content docs/enhancements/worker-3/idea-1-lazy-routes-bundle-budgets.md | Measure-Object -Word).Words`.*



