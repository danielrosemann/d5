# End-to-End Smoke Suite and Client Error Telemetry

**TL;DR:** Every test layer proposed in ideas 1–4 verifies the app in
pieces — pure functions, parsers, rules, states — but nothing today
verifies the assembled whole: that `npm run build` output actually boots
in a real browser, that all 60+ tool routes render without throwing, that
the catalog-driven feed works against the real dev and production servers,
or that game canvases paint pixels. And when something does break in users'
hands, the team learns about it via bug reports written from memory, if at
all. This document proposes the outermost two layers of the testing story:
(1) a Playwright end-to-end smoke suite that boots the built app, visits
every tool route, asserts no-throw rendering plus route-specific smoke
signals, and runs as the `e2e-smoke` CI gate; and (2) a privacy-respecting,
dependency-free client error telemetry module that captures uncaught
errors, boundary trips, and stale-cache serves with structured context
(tool id, route, catalog state) and reports them to a lightweight endpoint
with local-first storage and user-visible control. Units prove the parts;
E2E proves the assembly; telemetry proves the field.

## 1. The idea

### 1.1 One-paragraph statement

Add Playwright as the E2E runner with a spec suite under `app/e2e/` that
runs against both the Vite dev server and the production `dist/` bundle
served by `app/server.py`: a boot spec (app loads, no console errors, nav
renders), a per-route sweep (every tool id in the registry renders its
view without throwing, verified data-driven from the same `TOOLS` list the
app uses so new tools are covered automatically), focused interaction specs
for the highest-risk flows (catalog states incl. retry, quiz start-to-
grade, calculator run, shooter canvas pixels change, notes vault
corrupt-state recovery), and visual smoke via screenshot comparison on a
handful of stable surfaces. In parallel, add `app/src/telemetry.js`: a
tiny, dependency-free error reporter capturing `window.onerror`,
`unhandledrejection`, error-boundary trips (idea 2), and resilience events
(stale serves, retries exhausted), batching them in `localStorage` and
POSTing to a same-origin `/api/client-errors` endpoint (new minimal route
in `server.py` that appends JSONL) with sampling, PII scrubbing, and a
user-facing opt-out — specified here, with the server half co-owned with
worker-1's server consolidation.

### 1.2 What "done" looks like

`npm run test:e2e` from `app/` installs browsers once (`npx playwright
install --with-deps chromium`), starts the app, and in under five minutes
reports: boot clean on Chromium (desktop viewport) with zero console
errors; all 60+ routes visited with zero uncaught exceptions and each
route's smoke signal observed (canvas present for games, form present for
calculators, quiz list for CCNA); catalog-missing simulation showing the
failed state with a working Retry; a scripted CCNA run grading correctly
end to end; screenshot comparisons passing for the shell chrome and three
stable tools. In CI, the `e2e-smoke` job (idea 3's reserved slot) runs the
same suite against the production bundle on every super-app PR, with trace
artifacts (screenshots, video-on-failure, Playwright trace) uploaded when
red. Meanwhile the running app quietly batches client error reports: a
developer investigating "the CCNA review screen broke for someone" finds a
JSONL entry with the tool id, the route hash, the catalog state, the
scrubbed stack, and the breadcrumb trail — instead of a one-line user
report saying "quiz broken". A privacy note in the docs states exactly
what is collected, what is scrubbed, how to opt out, and where the data
lives.

Concretely, "done" means:

1. `app/playwright.config.js` — new: Chromium project (desktop +
   mobile viewports), dev-server and prod-bundle modes, trace/screenshot
   on failure, deterministic retry policy (1 retry, flake quarantine
   process documented).
2. `app/e2e/boot.spec.js` — app boots, nav renders, zero console errors.
3. `app/e2e/routes.spec.js` — data-driven sweep over all tool ids:
   visit `#/tool/<id>`, assert no uncaught exception, assert the view's
   smoke signal (per-tool selector map with a generic fallback).
4. `app/e2e/flows.spec.js` — focused flows: catalog retry, calculator
   happy path, BMI empty-input validation, CCNA start→answer→grade,
   notes corrupt-state recovery, shooter canvas paints.
5. `app/e2e/visual.spec.js` — screenshot baselines for shell + 3 stable
   tools, with documented update procedure and platform-font caveats.
6. `app/src/telemetry.js` — new: event capture, scrubbing, batching,
   local queue, POST sender with backoff, opt-out flag, breadcrumb ring.
7. `app/server.py` — new minimal `POST /api/client-errors` route
   appending JSONL to a configured path (co-owned with worker-1; falls
   back to local-only queueing when the endpoint 404s).
8. CI `e2e-smoke` job wired, required, with artifact upload; contributor
   docs ("E2E and telemetry" section) covering local runs, baseline
   updates, flake policy, and the privacy note.

### 1.3 What this idea explicitly does not do

This proposal is smoke + telemetry, not exhaustive E2E: it does not
script all 60 tools' full interactions (that would be a maintenance
nightmare — the route sweep asserts render-without-throw plus one smoke
signal per tool, and deep interaction coverage lives in unit/property
tests at the rules layer). It does not add performance benchmarking
(bundle-size tracking, time-to-interactive budgets belong to the
performance workstream; the E2E suite only asserts a coarse boot-time
ceiling to catch catastrophic regressions). It does not build a
telemetry backend (no database, no dashboard, no alerting — JSONL on
disk plus documented `jq` recipes; graduate to a real pipeline only
when volume justifies it). It does not collect analytics (no page views,
no click tracking, no user identification — errors and resilience
events only, scrubbed, sampled, and opt-out-able). And it does not
surveil developers: local dev runs queue locally and never POST unless
explicitly enabled.

### 1.4 Why Playwright, and why telemetry without a vendor

Playwright is the E2E runner that matches this repo's needs: real
Chromium (plus WebKit/Firefox if ever needed), first-class trace/video/
screenshot artifacts, a purpose-built assertion library with auto-
waiting (`expect(locator).toBeVisible()` retries instead of flaking),
and CI-friendly execution (JUnit + HTML reporters, shardable). The
alternatives: Cypress (heavier app-instrumentation model, weaker
multi-tab/iframe story, and its assertion retrying is comparable but
its CI parallelization is a paid feature), Selenium (no auto-waiting,
more boilerplate, slower), and hand-rolled Puppeteer scripts (no
runner, no reporters, every feature hand-built). For telemetry, the
build-vs-buy choice favors a 200-line in-house module over Sentry/
PostHog/etc. because the requirements are minimal (uncaught errors +
breadcrumbs + POST), the app is local-first with privacy-sensitive
content (encrypted notes — a third-party SDK in that threat model
needs serious justification), and a same-origin JSONL endpoint has
zero marginal cost and zero data-sharing review. If error volume ever
outgrows `jq`, the structured event schema designed here migrates
cleanly to any vendor.

## 2. Justification

### 2.1 The problem: no proof the app works assembled, no signal from the field

**Receipt 1: CI builds but never boots.**
`.github/workflows/ci.yml`'s super-app jobs (`app`, `d5lang`, `verify`,
lines 94–134) run `npm run build`, the d5lang driver, and `check.py` —
all static or build-time. Nothing serves the bundle, nothing opens a
page, nothing clicks a route. A Solid reactivity error that throws only
at render time, a `BASE_URL` misconfiguration that 404s the catalog
fetch, a CSS import that breaks the production (but not dev) bundle, a
tool view that throws on mount for every user — all pass today's CI.
The route-sweep spec exists precisely because "it builds" and "it runs"
are different claims and only the second one matters to users.

**Receipt 2: 60 routes, zero render coverage.**
`app/src/App.jsx` defines ~60 tool entries across 4 sections with a
hash router and `<Dynamic>` outlet. The prior review verified the
newest ports (shooter, CCNA, orb, OS quiz) by reading code — as must
every reviewer of every future port, because no automated check visits
the routes. A port that throws on mount (bad import, top-level
`localStorage` access in a context where it throws, undefined data
reference) is caught only by a human clicking that exact route. The
data-driven sweep turns "hope reviewers click everything" into "CI
clicks everything, every PR".

**Receipt 3: the failure states from idea 2 need E2E proof.**
Error boundaries, catalog stale/failed states, corrupt-storage
recovery, and field validation are all user-visible rendered states.
Unit tests prove their logic; only a browser test proves they render,
that Retry actually retries, that Home actually navigates, that the
error card doesn't itself throw (fallback UI that throws is a classic
— the boundary catches the tool's error and then the fallback's error
replaces it, or worse, propagates). Idea 2's Phase 5 explicitly defers
these cases to this harness; without it, the resilience work is
half-verified.

**Receipt 4: canvas games need pixel smoke.**
Unit and property tests prove shooter rules; neither proves the view
paints. A canvas that never gets a 2D context (wrong `ref` timing), a
`requestAnimationFrame` loop that never starts (effect ordering), a
game that renders black-on-black after a CSS change — all invisible
below the E2E layer. The suite's canvas specs don't assert beauty
(visual baselines stay off canvases deliberately); they assert
painting happened (sample pixels differ from background, change across
frames) — the cheapest signal that distinguishes "game runs" from
"black rectangle".

**Receipt 5: production failures are currently invisible.**
No error handler reports anywhere: `window.onerror`/`unhandledrejection`
have no listeners (verified by search — error handling exists only in
`store.js` try/catch and the catalog `.catch`), boundaries don't exist
yet (idea 2 adds them), and the servers log nothing client-side. When
the CCNA review screen hits `options[null]`, the outcome for the team
is silence. Telemetry turns every future field failure into a
structured report with reproduction context — the difference between
"users say quiz broken sometimes" and "14 reports, all tool=ccna,
route=#/tool/ccna, answers contain null at index 3, catalog ready,
Chrome 126".

**Receipt 6: the servers' dual behavior needs E2E coverage.**
`server.py` (anchored paths, bare 404s, `Cache-Control: no-store`) and
`vite.config.js` middleware (unanchored join, fall-through to Vite
404s) already differ in 404 shape and traversal handling (prior review
finding). E2E running against BOTH servers (dev mode + prod-bundle
mode) is the only layer that can assert user-visible equivalence:
same routes render, same catalog loads, missing segments show the
app's failed state rather than leaking server-specific error pages.
The suite's dual-mode design exists because of this receipt.

### 2.2 Repo evidence with file paths

| # | File | Lines | Finding |
|---|------|-------|---------|
| 1 | `.github/workflows/ci.yml` | 94–134 | Build+check jobs only; nothing boots or browses |
| 2 | `app/src/App.jsx` | 97–166 | ~60 tool routes + 4 sections; zero automated render coverage |
| 3 | `app/src/App.jsx` | 13–23 | Catalog fetch states need browser-level retry proof (idea 2) |
| 4 | `app/src/tools/Games.jsx` | 1147–1153 | Canvas paint loop; no test that pixels change |
| 5 | `app/src/store.js` + views | — | No global error listeners anywhere (verified by search) |
| 6 | `app/server.py` | 18–55 | Prod server: anchored, bare 404s, no-store |
| 7 | `app/vite.config.js` | 19–33 | Dev server: unanchored join, Vite-HTML 404s — divergent from prod |
| 8 | `app/src/tools/Stream.jsx` | 36.9KB | Largest single view; highest render-throw surface, unvisited by tests |
| 9 | `app/src/tools/Apps.jsx` | 51KB | Guestbook social feed; complex stateful UI, unvisited by tests |
| 10 | `app/index.html` | 300b | Minimal entry — boot failures here are silent without E2E |

### 2.3 Alternatives considered

**Alternative A: Component tests (Solid Testing Library) instead of
E2E.** Mount each view in jsdom, assert render output. Rejected as the
primary layer for reasons idea 4's §2.3 Alternative A already covers
(no canvas, timing sensitivity, tests rendering not rules) — plus two
E2E-specific ones: jsdom can't execute the production bundle (so
build-only breakage escapes), and it can't touch the real servers (so
server divergence escapes). Component tests remain useful for idea 2's
boundary fallback rendering (one jsdom test that a throwing child
shows the card); E2E owns everything that needs a browser, a server,
or the built bundle.

**Alternative B: Manual QA checklist per release.** A documented
click-through (boot, 5 key tools, catalog states) run by a human
before releases. Rejected as the enforcement mechanism (adopted as a
supplement for feel/aesthetics): humans don't run 60-route sweeps
reliably, don't run on every PR, and don't catch regressions between
releases. The checklist's valuable residue — "does the game FEEL
right" — survives as a short manual note in the release process; all
mechanical assertions move to Playwright.

**Alternative C: Screenshot-everything visual regression (Percy/
Chromatic-style).** Pixel-diff all 60 routes on every PR. Rejected:
canvas games, animations, and time-dependent content (feeds, clocks)
produce diff noise that trains reviewers to approve blindly; hosted
visual services add cost and external data sharing; and pixel diffs
catch rendering drift but not behavioral breakage (a quiz that grades
wrong looks identical). The proposal screenshots only the stable
chrome + 3 deterministic tools, and asserts behavior (not pixels)
everywhere else. Revisit full visual coverage if a design-system
migration ever makes pixel stability the norm.

**Alternative D: Vendor telemetry (Sentry self-hosted or cloud).**
Rejected for now per §1.4 (privacy posture, cost, minimal needs) but
kept as the documented graduation path: the event schema (§3) is
deliberately Sentry-mappable (`exception.values[].stacktrace`,
`breadcrumbs`, `contexts`), so migrating later means changing the
sender, not the capture. Revisit when any of: error volume exceeds
comfortable `jq`, alerting (paging on spike) is wanted, or release-
health tracking (crash-free sessions) becomes a goal.

**Alternative E: No telemetry; rely on user bug reports.** The status
quo. Rejected with prejudice: it selects for the most patient users'
most memorable bugs, delivers reports without reproduction context,
and leaves silent-but-widespread breakage (a tool that throws for 20%
of users on one browser) completely invisible. Telemetry with
scrubbing + sampling + opt-out respects users more than ignorance
does — ignorance just outsources QA to the people with the least
context to do it.

### 2.4 Why now

Three convergences. First, ideas 1–4 all produce states and fixes
that need E2E proof (boundaries, retry, grading fixes, extraction
equivalence) — landing the harness now lets each of those ideas
verify against it instead of hand-rolling one-off browser checks.
Second, the tree is pre-repair: E2E baselines captured now document
the degraded state honestly (catalog-failed assertions pass TODAY),
and post-repair runs flip to ready-state assertions — the suite
narrates the recovery instead of being blocked by it. Third,
telemetry compounds with time: every week without it is a week of
field failures evaporating unwitnessed. The capture module is 200
lines with no backend dependency (local queue works from day one;
the JSONL endpoint is a 20-line server route) — there is no cheaper
week to start listening than this one.

## 3. Implementation plan

### Phase 0 — Playwright scaffolding + boot spec (one day)

1. Add `@playwright/test` as a devDependency; add
   `app/playwright.config.js`:

```js
import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["html", { open: "never" }], ["junit", { outputFile: "e2e-results.xml" }]] : "list",
  use: { trace: "retain-on-failure", screenshot: "only-on-failure", video: "retain-on-failure" },
  projects: [
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "chromium-mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.E2E_MODE === "prod"
    ? { command: "npm run preview:server", url: "http://127.0.0.1:3000", timeout: 30000 }
    : { command: "npm run dev -- --port 5173 --strictPort", url: "http://127.0.0.1:5173", timeout: 60000 },
});
```

Two modes from day one: default dev-server mode for local iteration,
`E2E_MODE=prod` (build + `server.py`) for CI and pre-release. The
`preview:server` script builds then serves — add both scripts to
`app/package.json` alongside `test:e2e` and `test:e2e:prod`.

2. Write `e2e/boot.spec.js`: goto `/`, assert nav renders (stable
   `data-testid` attributes — add `data-testid="shell-nav"`,
   `"tool-outlet"`, `"catalog-state"` to `App.jsx`; test ids are
   the only production markup this suite requires), collect
   console errors and pageerrors throughout, assert zero of both
   (with an explicit allowlist mechanism for known-third-party
   noise — empty initially, each entry requiring a comment + issue
   link so it can't become a junk drawer).
3. Add a coarse boot-time ceiling: `domcontentloaded` under 10s on
   CI hardware (not a perf budget — a tripwire for catastrophic
   regressions like a 50MB accidental import; the perf workstream
   owns real budgets).
4. Verify locally in both modes; record durations; the PR includes
   the HTML report for the green run.

### Phase 1 — Data-driven route sweep (one to two days)

`e2e/routes.spec.js` derives its cases from the app's own registry
instead of a hand-maintained list:

```js
// Read tool ids from the built app: expose a DEV-only JSON dump OR
// parse TOOLS from source in the spec setup. Spike both; prefer the
// dump (tests what ships) with a source-parse fallback.
import { TOOL_IDS, SMOKE_SIGNALS } from "./tool-registry.js"; // generated at setup
for (const id of TOOL_IDS) {
  test(`route ${id} renders without throwing`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e));
    await page.goto(`#\/tool\/${id}`);
    await expect(page.getByTestId("tool-outlet")).toBeVisible();
    await expect(page.locator(SMOKE_SIGNALS[id] ?? "[data-testid=tool-root]")).toBeVisible({ timeout: 5000 });
    expect(errors).toEqual([]);
  });
}
```

Key design points: the registry generator runs in a setup step (reads
the `TOOLS` array from the served bundle's dump or from source —
whichever proves robust in the spike, documented in the PR), so adding
a tool automatically adds its sweep case with the generic fallback
signal. `SMOKE_SIGNALS` maps tool ids to one selector each (canvas
for games, `select` for calculator, quiz-list for CCNA) — a curated
map grown over time, each entry a one-line PR. Per-route timeout is
tight (5s) so one hung tool fails fast instead of eating the suite
budget. Console-error assertion is per-route (a chatty tool implicates
itself, not the whole run). Unintentional error-boundary trips fail
the route case (assert the fallback card's testid is ABSENT unless
the route is the boundary-injection test) — this is the enforcement
of idea 2's "boundary trips are failures unless asked for" rule.

Also in this phase: the boundary-injection case (a `?e2e-throw=<tool>`
DEV-only hook, or a dedicated fixture route — spike; DEV-gated like
idea 4's seed hook, with the same production-exclusion proof) asserting
the error card renders with working Retry/Home. And the catalog-matrix
cases: with catalog present (post-repair; pre-repair assert the failed
state + Retry click re-attempts), with catalog 404-injected via route
interception (assert stale-with-seeded-cache, then failed-without-
cache) — Playwright's `page.route` makes server-fault injection trivial
without touching any server.

### Phase 2 — Focused interaction flows (two days)

`e2e/flows.spec.js`, one spec per flow, each asserting end-to-end
behavior (not implementation):

- **Calculator:** select op 4 (Division), enter 1/0, Run, assert the
  division-by-zero string; enter 6/2, assert 3. (Guards the view→
  logic→render chain idea 1 tests only at the logic layer.)
- **BMI validation:** empty fields + Run → field-error visible,
  result empty (idea 2's validation, proven rendered).
- **CCNA run:** open quiz 0, answer 3 questions (click options),
  finish, assert score text matches `grade()` computed over the
  clicked answers (the spec reimplements nothing — it reads the
  clicked indices and asserts the displayed score equals the
  independently computed expectation, cross-checking view and
  rules in the real assembly).
- **CCNA skip review:** start quiz, skip one question (next without
  answering — if the UX allows; else this case waits on the UX
  decision and is tracked), finish, open review, assert the
  skipped state renders and no `undefined` text appears (the
  regression test for idea 4's review fix, at E2E level).
- **Notes corrupt recovery:** seed garbage under the notes key via
  `addInitScript`, load vault, assert the recovery offer renders
  (idea 2 Phase 3, proven rendered).
- **Shooter paint:** open `#/tool/shoot`, sample canvas pixels via
  `evaluate` (read a few `getImageData` points — allowed: asserting
  paint happened, not how it looks), dispatch arrow/space keys,
  assert pixels change across 1s and score text updates. (Proves
  the RAF loop runs and input reaches the rules through the view.)
- **2048 play:** open, dispatch arrow keys, assert board text/score
  changes without throwing (light touch — rules are propertied in
  idea 4; E2E only proves wiring).
- **Catalog retry:** intercept catalog.json → 500 twice then 200
  (Playwright route fulfillment with a counter), load, assert the
  UI reaches ready without manual retry (idea 2's retry path,
  proven in-browser).

Each flow gets `data-testid` hooks where stable selectors don't
exist (quiz option buttons, Run buttons, review rows) — minimal,
semantic ids added to views in the same PRs, each justified in the
test comment. Total flow budget: all flows under 3 minutes in CI.

### Phase 3 — Visual smoke baselines (half a day)

`e2e/visual.spec.js` with Playwright screenshot assertions on ONLY:
shell chrome (nav + sections, catalog mocked to a fixed 3-entry
fixture for determinism), calculator view, BMI view, and the error
card (via the injection hook). Deliberately excluded: canvases,
feeds, clocks, anything animated or time-dependent. Baselines
checked into `e2e/__snapshots__/`; the update procedure (`npx
playwright test --update-snapshots` + mandatory before/after image
review in the PR) documented; platform-font caveat recorded (CI
Linux renders fonts differently than dev machines — baselines are
generated AND compared in CI, never trusted cross-platform; local
runs may show font-only diffs, which the docs call out explicitly
so nobody chases them). If font diffs prove noisy even within CI
(hardware variance), descope to `maxDiffPixels`-tolerant or
layout-only assertions — visual smoke must never become the
flakiest suite in the matrix.

### Phase 4 — Telemetry module (one to two days)

`app/src/telemetry.js` (~200 lines, zero dependencies):

```js
// Event: { v:1, ts, kind, tool, route, catalog, msg, stack, breadcrumbs[], seq }
// kind ∈ {uncaught, rejection, boundary, stale-serve, retry-exhausted, storage-corrupt}
export function initTelemetry({ endpoint = "/api/client-errors", sample = 1.0, enabled = true } = {}) { ... }
export function report(kind, details) { ... }   // scrub → enqueue → schedule flush
export function breadcrumb(name, data) { ... }  // ring buffer, last 20
```

Capture: `window.addEventListener("error"/"unhandledrejection")`
(first 5 per session unconditionally, then sampled — burst cap
prevents error-storm feedback loops); idea 2's boundaries call
`report("boundary", {tool, stack})`; `loadCatalog` reports
`stale-serve`/`retry-exhausted` with the error code; storage layer
reports `storage-corrupt` with the key (never the value). Scrubbing:
strip query strings, drop `localStorage` VALUES (keys only), truncate
stacks to 20 frames / 4KB, drop messages matching secret patterns
(token/key/password/bearer — case-insensitive substring on keys).
Queue: `localStorage d5:telemetry-queue-v1`, cap 100 events, drop-
oldest; flush on `visibilitychange=hidden` + every 30s via
`navigator.sendBeacon` (fallback: `fetch` with `keepalive`) — beacon
semantics chosen so reports survive page close. Opt-out: `d5:telemetry-
off=1` + a settings toggle + `navigator.doNotTrack` honored; dev
(`import.meta.env.DEV`) queues locally and never POSTs unless
`TELEMETRY_SEND_IN_DEV=1`. Server: `POST /api/client-errors` in
`server.py` (≤20 lines: read ≤64KB body, validate envelope `v`, append
JSONL line, return 202; invalid → 400, no throw) — co-owned with
worker-1's server consolidation (they own routing/auth policy, this
idea owns the route's shape and client). When the endpoint 404s (dev
server without the route, static hosting), the client keeps queueing
locally and stops retrying after 3 failures — telemetry degrades to a
local ring buffer inspectable in DevTools, never an error source
itself (the module wraps everything in try/catch: telemetry must NEVER
throw — a reporting module that crashes the app is the worst possible
bug, so its own tests include throw-injection at every seam).

Tests for telemetry: Vitest unit tests (scrubbing tables with
adversarial PII fixtures, queue cap/drop-oldest, sampling math,
opt-out branches, never-throws injection) + one E2E case (inject a
throw, assert the queue holds the scrubbed event — proving capture in
the real browser without needing the server endpoint).

### Phase 5 — CI job, docs, and privacy note (half a day)

- CI `e2e-smoke` job in the reserved slot (idea 3's matrix):
  `E2E_MODE=prod`, Chromium only (desktop+mobile), Playwright
  browser install cached, artifacts uploaded on failure (HTML
  report, traces, videos, `e2e-results.xml`), sharded if duration
  exceeds 8 minutes (start unsharded; shard by spec file when
  measured need arises). Required status like the other gates.
- Contributor docs: "E2E and telemetry" section — local commands
  (`test:e2e` dev mode for iteration, `:prod` for fidelity),
  writing a flow spec (data-testid conventions, no arbitrary
  sleeps — auto-waiting assertions only), baseline update
  procedure, flake policy (below), telemetry `jq` recipes
  (`cat errors.jsonl | jq -s 'group_by(.tool) | ...'` top-
  crashing tools; boundary-trip rate; stale-serve counts).
- Privacy note (docs + in-app settings link): what is collected
  (error kind/message/scrubbed stack/breadcrumbs/tool/route/
  catalog state), what is NEVER collected (page content, note
  contents, keystrokes, identity, analytics), retention (JSONL
  rotation policy — e.g., 30 days), opt-out (toggle + flag +
  DNT), and the contact for questions. Reviewed as user-facing
  copy, not engineering boilerplate.
- Flake policy (documented from day one): a red E2E run is
  presumed a REAL failure until proven flake; proving flake
  requires a passing re-run link + a quarantine issue filed with
  the trace; quarantined specs move to `e2e/quarantine/` (still
  run, non-blocking) with a 2-week fix-or-delete deadline. No
  silent retries beyond the configured 1, no "re-run until
  green" culture — the policy is the load-bearing wall against
  E2E rot.

### Files to touch (summary)

| File | Change |
|------|--------|
| `app/playwright.config.js` | New: projects, modes, reporters, artifacts |
| `app/e2e/*.spec.js` | New: boot, routes, flows, visual specs |
| `app/e2e/tool-registry.js` | New: setup-generated id/signal map |
| `app/e2e/__snapshots__/` | New: visual baselines (CI-generated) |
| `app/src/telemetry.js` | New: capture/scrub/queue/send module |
| `app/src/telemetry.test.js` | New: scrub/queue/sample/never-throw tests |
| `app/server.py` | Add POST /api/client-errors JSONL route |
| `app/src/App.jsx` + views | Add data-testid hooks (minimal, semantic) |
| `app/package.json` | Playwright dep + e2e scripts |
| `.github/workflows/ci.yml` | e2e-smoke job in reserved slot |
| Contributor docs | "E2E and telemetry" + privacy note |

### API and data shapes

- Telemetry event: `{ v: 1, ts: ms, seq: n, kind, tool: id|null,
  route: hash-path, catalog: ready|stale|failed|loading, msg,
  stack: frames[]|null, breadcrumbs: [{ts, name}] }`. All
  strings truncated (msg 500 chars, each frame 300, total event
  8KB); schema `v` versioned like idea 3's JSON (same policy).
- Queue envelope: `{ v: 1, events: [...] }` under
  `d5:telemetry-queue-v1`, cap 100, drop-oldest.
- Server route: `POST /api/client-errors`, JSON body ≤64KB,
  response 202 (accepted) / 400 (malformed, with no body echo) /
  404 (route absent — client treats as send-disabled).
- E2E registry: `{ ids: [...], signals: { id: selector } }`
  generated at setup; checked in as a snapshot with a freshness
  assertion (generated output must match the app's live registry
  or the suite fails loudly — no silent drift).

### Test plan (testing the tests)

1. **Red-proof:** each new spec is verified to FAIL without its
   feature: route sweep against a build with a deliberately
   throwing tool (seeded fixture), retry case against a no-retry
   build, telemetry capture with reporting disabled. A test never
   observed red is a test never proven to test.
2. **Flake audit:** 20 consecutive green runs of the full suite in
   CI before declaring the job required (quarantine anything that
   wobbles, per the flake policy — no exceptions for "probably
   fine").
3. **Cross-mode parity:** dev-mode and prod-mode runs must agree
   on pass/fail for the same commit (divergence implicates server
   differences — file as server-consolidation input, don't paper
   over with mode-specific skips except where documented and
   tracked).
4. **Telemetry never-throws:** fault-injection unit tests (throwing
   storage, throwing beacon, circular event objects, 100KB
   messages) assert capture degrades silently every time.
5. **Privacy review:** a second reviewer reads the scrubbing code
   + fixtures adversarially ("how would I exfiltrate a note
   through this?") before the sender enables in any shared
   environment; findings block the endpoint enablement, not the
   local-queue half.

## 4. Risks and mitigations

### Risk 1 — E2E flakes erode trust in the whole matrix

One flaky E2E job teaches contributors that red CI means "re-run and
hope", a lesson that transfers to every other gate. E2E suites are
the flakiest suites in most organizations (timing, fonts, animation,
third-party anything), so this risk is the base rate, not the edge
case.

Mitigation: layered. Auto-waiting assertions only (no `waitForTimeout`
sleeps — enforced by reviewer checklist and a lint rule once ESLint
lands). Per-route tight timeouts so hangs fail fast and implicate one
route. One retry in CI (absorbs genuine infra flakes) plus the flake
policy (§3 Phase 5) with quarantine + fix-or-delete deadlines, so a
flake is either explained within days or removed. The 20-run green
audit before going required. And suite design that avoids the classic
flake sources: no wall-clock assertions, no animation-dependent
asserts, canvases asserted for paint-not-beauty, baselines only on
deterministic surfaces with catalog mocked. Flakes get one chance to
explain themselves, then they're gone.

### Risk 2 — Suite duration blocks the PR loop

E2E is the slowest gate by nature: browser install, app build, 60+
route visits, flows, screenshots. If `e2e-smoke` takes 20 minutes,
contributors context-switch or stack PRs, and the gate's feedback
value collapses.

Mitigation: budget and parallelize. Budget: 8 minutes wall in CI
(p50), sharded by spec file if exceeded — Playwright shards
trivially (`--shard=1/3`) across matrix jobs. Fully parallel route
cases (independent pages, no shared state). Browser install cached
across runs. Prod-mode build shared with the `app` job's artifacts
where the CI platform allows (upload/download `dist/` instead of
rebuilding). And keep the suite's growth governed: new flow specs
must fit the budget or justify a shard increase in their PR — suite
time is a reviewed resource, like bundle size.

### Risk 3 — data-testid sprawl pollutes views

Every flow spec wants stable hooks; unchecked, views accumulate
dozens of test-only attributes that obscure the markup and drift
from meaning ("testid=btn2").

Mitigation: minimal-semantic rule — a `data-testid` is added only
when no stable semantic selector exists (role, label text, or
existing class hook suffices in most cases — Playwright's
`getByRole`/`getByLabel` should be the default, testids the
exception), each addition is justified in the spec comment, and ids
use the `area-element[-qualifier]` vocabulary (`quiz-option`,
`calc-run`, `review-row-skipped`). A quarterly grep audits for
orphaned ids (present in markup, unreferenced in specs) — dead hooks
get deleted like dead code.

### Risk 4 — Telemetry collects something it shouldn't

Scrubbing is a denylist activity, and denylists fail open: a new
error message format containing an email, a breadcrumb capturing a
note title, a stack frame with a query-string token the pattern
missed. In an app hosting encrypted notes, a telemetry leak is a
trust catastrophe disproportionate to the module's size.

Mitigation: defense in depth beyond the scrubber. (1) Structural:
breadcrumbs carry names, never values (the API takes `(name)` with
an optional allowlisted-scalar `data` — no free-form objects).
(2) Adversarial fixtures: the scrubbing tables include emails,
tokens, note-like prose, and query strings in every field, asserting
redaction per field. (3) Privacy review gate (§3 test plan item 5)
before any shared-environment enablement. (4) Local-first default:
queue-only with no endpoint configured is a legitimate steady state
— the sender enables per-environment, deliberately, after review.
(5) Retention cap (30-day JSONL rotation) bounds any leak's blast
radius. And the ultimate backstop: users can opt out entirely, and
DNT is honored — no dark patterns, no "legitimate interest" claims
on error data.

### Risk 5 — JSONL endpoint abused (spam, log injection, disk fill)

An unauthenticated POST endpoint that appends to disk invites abuse:
log spam, forged events polluting triage, ANSI/Unicode smuggling
into terminals that `cat` the file, disk exhaustion via 64KB ×
∞ requests.

Mitigation: the endpoint is minimal but not naive. Rate-limit per IP
(simple token bucket in `server.py` — 10/min/IP, 429 beyond; the
client already backs off on 429 per idea 2's retry rules... note the
compose: shared retry-after semantics). Validate envelope (`v`,
`kind` allowlist, size caps) and 400 the rest without logging the
body. Sanitize on READ, not write (the documented `jq` recipes pipe
through a sanitizer that strips control characters — terminals stay
safe regardless of what's stored). Rotate + cap the file (size-based
rotation, keep N files). And scope honestly: this endpoint serves a
low-traffic side project; if abuse ever materializes beyond nuisance
level, that's the graduation trigger to a real pipeline (Alternative
D) with auth — documented as such so the decision is pre-made.

### Risk 6 — Dev/prod mode divergence splits the suite in two

Two modes doubles the "works on my machine" surface: specs passing
in dev and failing in prod (or vice versa) lead to mode-specific
skips that accumulate until the modes test different things and
neither tests the app.

Mitigation: parity is the policy (§3 test plan item 3): same commit,
both modes, same verdict — divergence is a BUG (in the app, the
servers, or the spec) filed as such, with server-caused divergence
routed to worker-1's consolidation as evidence. Mode-specific skips
require a tracked issue + expiry date and are reviewed quarterly;
more than three concurrent skips triggers a "fix the divergence"
sprint priority. The suite's value proposition depends on the modes
agreeing — protect that property like a feature.

## 5. Rollout and next steps

### Rollout sequence

1. **PR 1 (Phase 0):** Playwright config + boot spec + testid
   hooks in `App.jsx`. Proves the runner, both modes, and the
   artifact pipeline. CI job created in non-required, report-only
   mode to gather timing/flake data.
2. **PR 2 (Phase 1):** route sweep + registry generator + boundary
   injection + catalog matrix. The coverage big-bang: every route
   visited from this PR on. Expect to FIND bugs (routes that throw
   today) — file each as an issue, quarantine the case with a link,
   keep the suite green. Finding bugs is the suite's job; a sweep
   that finds nothing on a 60-route untested app would be suspect.
3. **PR 3 (Phase 2):** interaction flows. Land flow-by-flow if
   review bandwidth prefers (each flow is an independent spec file
   — stack small PRs).
4. **PR 4 (Phases 3–4):** visual baselines (CI-generated) +
   telemetry module with unit tests + server route (coordinated
   with worker-1; ship client queue-only first if the server half
   isn't ready — no coupling delay).
5. **PR 5 (Phase 5):** CI required flip (after the 20-run audit),
   docs, privacy note, `jq` recipes. Closes the enhancement.

After PR 2's bug harvest, publish the found-bugs list as the
suite's opening balance sheet — "the sweep paid for itself on day
one with N filed issues" is the story that protects E2E budgets in
every future planning conversation.

### Success metrics

- **Assembly proof:** every super-app PR runs the sweep over all
  routes in prod mode; zero PRs merge with the job red/skipped
  after the required flip.
- **Bug harvest:** PR 2 files ≥1 real render bug (expected: several
  — an untested 60-route app always has some); harvest list
  published and triaged within a week.
- **Stability:** post-audit flake rate under 1% of runs over the
  first month; every flake quarantined with a trace within 48h
  per policy; zero "re-run until green" without a quarantine
  issue (auditable in CI history).
- **Speed:** suite wall under 8 minutes p50 in CI (sharded if
  needed); local dev-mode iteration (one spec file) under 60s.
- **Field signal:** within one month of telemetry enablement, at
  least one user-impacting issue triaged FROM telemetry data
  (found via JSONL, not via user report) — the proof that
  listening beats asking. Zero telemetry-caused incidents (the
  module never throws) and zero privacy findings.

### Next steps after this enhancement

1. **Grow SMOKE_SIGNALS + flows incrementally:** each new tool
   port PR adds its signal selector; each bug fix with E2E-visible
   symptoms adds a regression flow. The suite grows one line and
   one spec at a time, never in big bangs.
2. **Release-health ritual:** weekly 10-minute triage of the JSONL
   (top kinds, top tools, new stacks) filed as issues; monthly
   trend check (are boundary trips decreasing post-idea-4-fixes?).
   Small ritual, large signal — the telemetry pays rent through
   this meeting or not at all.
3. **Graduate telemetry if justified:** volume/retention/alerting
   needs trigger the Alternative D migration (vendor or self-
   hosted pipeline) with the schema preserved — a sender swap,
   not a redesign.
4. **Cross-browser expansion (if evidence demands):** today
   Chromium-only is the right cost/coverage trade; add WebKit
   (Safari) to the matrix if telemetry shows Safari-skewed errors
   or if the audience data says so — telemetry EVIDENCE drives
   the expansion, not completeness anxiety.
5. **Perf tripwires grow up:** hand the boot-time ceiling data to
   the performance workstream as the seed for real budgets
   (bundle size, TTI per route) — E2E keeps the catastrophic-
   regression tripwire; perf owns the budgets.

### Relationship to the other worker-2 ideas

- **Idea 1 (Vitest suite):** the inner layer — units prove parts,
  this idea proves assembly. E2E failures that reduce to logic
  bugs become regression rows in idea 1's tables (the reduction
  rule from idea 1's §5, restated here as E2E policy).
- **Idea 2 (resilience):** this suite is idea 2's proof layer —
  retry, stale/failed states, boundaries, validation, corrupt
  recovery all render-verified here. Idea 2's boundaries are
  also telemetry SOURCES (boundary-trip reports).
- **Idea 3 (check hardening):** owns the matrix slot this job
  fills, the JSON step-summary rendering reused for E2E failures,
  and the DEV-hook production-exclusion proofs (`?e2e-throw=`,
  registry dump) asserted by checker rules.
- **Idea 4 (game harness):** supplies the trajectory-diff and
  determinism cases executed here; post-fix telemetry (fewer
  game-view crashes) independently measures idea 4's impact.
  The two ideas share the DEV-hook gating discipline.

### Closing

There is a particular kind of confidence that only comes from
watching your app boot in a real browser, click through every route
it owns, and report back: no throws, no console errors, pixels on
every canvas, correct scores on every quiz. No amount of unit tests
provides it — units prove the bricks; only E2E proves the building
stands. And there is a particular kind of humility that only comes
from field telemetry: learning what breaks for real users, in their
browsers, on their networks, with their data — the failures no test
suite imagines because no test author lives that exact life. This
enhancement delivers both: a smoke suite that proves the assembly on
every PR, and a telemetry module that keeps listening after the PR
merges. Build it, run it, require it — and never again ship a
61st-route white screen that nobody clicked until a user did.
