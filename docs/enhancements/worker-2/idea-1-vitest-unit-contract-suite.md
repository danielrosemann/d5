# A Vitest Unit and Contract Test Suite for the d5 Shell Core

**TL;DR:** The d5 super-app shell ships 60+ native tool ports whose entire
correctness story today is a single Python lint gate (`app/tools/check.py`)
that only checks brace balance, registry cross-references, and CSS class
coverage. The pure business logic in `app/src/logic.js` (25 calculator
operations, BMI classification, fraction reduction, Tokyo metro fares, fuel
consumption, the weather-record parser, and the pseudocode interpreter), the
shared persistence helpers in `app/src/store.js`, and every quiz and scoring
helper embedded in the tool views have exactly zero unit tests. This document
proposes adding a Vitest-based unit and contract test suite under `app/src/`,
wired into `app/package.json` scripts and the existing CI `verify` job, that
locks in the current behavior of every pure function with table-driven tests,
adds contract tests for persisted shapes (localStorage keys, weather records,
CCNA quiz data), and establishes a coverage floor that ratchets upward. The
goal is not a big-bang rewrite of anything: it is a safety net that makes
every future refactor — lazy route splitting, storage unification, i18n —
provably behavior-preserving, and that turns today's silent logic bugs into
loud red test failures before they ever reach a user.

## 1. The idea

### 1.1 One-paragraph statement

Introduce Vitest as the JavaScript unit-test runner for the d5 shell,
co-located test files (`*.test.js`) next to the modules they cover, a
table-driven test suite that exhaustively pins down the behavior of
`app/src/logic.js`, `app/src/store.js`, and the scoring helpers extracted
from the tool views, plus contract tests that validate the shapes the shell
depends on at runtime: the `catalog.json` schema, the `CCNADATA` quiz corpus
in `app/src/ccna-data.js`, and the localStorage persistence envelopes. The
suite runs via `npm test` in `app/`, executes in CI on every pull request
that touches the super-app paths, and enforces a coverage threshold on the
covered modules so the net only ever gets tighter.

### 1.2 What "done" looks like

A contributor who has just cloned the repository should be able to run three
commands and see green:

```bash
cd app
npm install
npm test
```

The output should show several hundred passing assertions across a handful
of test files, run in well under ten seconds on a cold cache, with no
browser, no network, and no build step required beyond what Vitest does
internally. When that same contributor changes `calc("4", 1, 0)` handling or
renames a Tokyo fare band, the suite should fail immediately and point at
the exact expectation that broke, including the human-readable reason the
expectation exists. When a future worker splits `app/src/App.jsx` into lazy
routes or unifies the three localStorage key conventions, the suite should
be the artifact that proves the refactor changed no observable behavior.

Concretely, "done" for this enhancement means all of the following exist in
the tree:

1. `app/vitest.config.js` — a minimal Vitest configuration using the
   `node` environment for pure-logic tests and `jsdom` (or `happy-dom`)
   only where DOM or `localStorage` behavior is under test.
2. `app/src/logic.test.js` — exhaustive table-driven tests for every
   export of `app/src/logic.js`.
3. `app/src/store.test.js` — tests for `storeGet`/`storeSet`/`esc`,
   including quota-exceeded, private-mode, and corrupt-JSON behavior.
4. `app/src/contracts.test.js` — schema and invariant tests for
   `catalog.json`, `CCNADATA`, `CALC_OPS`, and the `RUNNABLE`/`PORTED`
   registries' shapes (without duplicating `check.py`'s cross-reference
   job).
5. `app/src/tools/games-scoring.test.js` (plus siblings as helpers are
   extracted) — tests for quiz scoring, 2048 merge logic, and shooter
   collision helpers once they are factored into importable pure
   functions (see companion enhancement idea 4 in this worker's batch).
6. `app/package.json` scripts: `test` (single run), `test:watch`,
   `test:coverage`, wired into `.github/workflows/ci.yml` as a new job
   (or an extension of the existing `verify` job) gated on the same
   `superapp` path filter.
7. A documented coverage floor — for example, 90% lines/functions on
   `logic.js` and `store.js` from day one — enforced with Vitest's
   `--coverage.thresholds` so that new code without tests fails CI.

### 1.3 What this idea explicitly does not do

This proposal is deliberately scoped to the synchronous, deterministic,
pure-logic core. It does not attempt browser-driven end-to-end testing of
the 60+ tool views (that is idea 5 in this batch, the Playwright smoke
suite). It does not attempt property-based or fuzz testing of game physics
(idea 4, the game-logic correctness harness). It does not harden
`app/tools/check.py` itself or restructure CI beyond adding one job
(idea 3, the check-hardening and CI-gates enhancement). And it does not
change any runtime behavior: every test written under this proposal pins
the behavior that exists today, including the quirks, unless a quirk is
separately and explicitly blessed as a bug fix with its own review. The
discipline of "pin first, fix second" is what makes the suite trustworthy:
a test that was written at the same time as a behavior change proves
nothing about preservation, while a test that passed before and after a
refactor proves everything.

### 1.4 Why Vitest and not something else

The shell is a Vite + SolidJS application (`app/vite.config.js` uses
`vite-plugin-solid`). Vitest is the test runner built by the Vite team for
exactly this stack: it reuses the Vite transform pipeline, so SolidJS JSX,
`import.meta.env`, and path aliases behave in tests exactly as they behave
in the built app, with no separate Babel or bundler configuration to drift.
The alternatives were considered and rejected for concrete reasons. Jest
would require a parallel transform setup (`babel-jest` plus Solid presets)
that duplicates and can disagree with the Vite pipeline. Node's built-in
`node:test` runner is attractive for zero dependencies but cannot transform
JSX or resolve `import.meta.env` without custom loaders, which pushes
exactly the complexity we want to avoid onto the test files themselves.
Playwright's component testing is heavier than needed for pure functions
and belongs to the E2E layer. Vitest also gives us watch mode, per-file
parallelism, and first-class coverage via `c8`/`v8` out of the box, and its
assertion API is Jest-compatible, so any contributor who has written Jest
tests before is immediately productive.

## 2. Justification

### 2.1 The problem: a 60-tool app with zero unit tests

The prior pull-review result established the lay of the land precisely,
and every claim below was re-verified by direct inspection for this
document. The shell's only automated gate is `app/tools/check.py`, a
consistency checker that validates structural properties: the catalog is
non-empty, catalog entries carry exactly eight fields, slugs are unique,
catalog paths exist on disk, `RUNNABLE`/`PORTED` slugs resolve, tool ids
are unique, section coverage is exact, braces and brackets balance in
every `.jsx` file, and used CSS classes are defined. These are valuable
registry checks, and idea 3 proposes to strengthen them — but none of them
executes a single line of application logic. A function that returns the
wrong fare, misclassifies a BMI, sorts weather records backwards, or
scores a quiz incorrectly passes every check in `check.py` with flying
colors, because `check.py` never calls it.

Meanwhile the logic surface is large and already load-bearing. Consider
what `app/src/logic.js` alone contains, verified line by line:

- `calc(op, a, b)` with 25 operations (lines 32–55), mixing numeric
  results and English error strings (`"Error: Division by zero"`),
  with edge semantics that are easy to get wrong: `factorial` truncates
  toward zero and rejects negatives; `fibonacci` rejects non-positive
  inputs; log operations reject non-positive inputs; square root rejects
  negatives; division, modulo, and inverse each have their own zero
  guard. The `ViewCalc` view in `app/src/tools/CalcTools.jsx` (line 17)
  calls `calc(op(), parseFloat(a()), parseFloat(b()))` directly, which
  means `NaN` inputs flow straight into the switch — and `NaN` compared
  with `=== 0` is false, so `calc("4", 1, NaN)` returns `NaN` rather
  than an error string. Is that the intended contract? Today nobody
  knows, because no test says so.
- `bmi(weight, height)` (lines 57–64) returns German strings with a
  classification ladder (Untergewicht / Normalgewicht / Übergewicht /
  Adipositas) whose boundary values (18.5, 24.9/25, 29.9/30) contain a
  latent gap: a BMI of exactly 24.95 falls through every branch and is
  classified as Adipositas. Whether that gap is a bug or a deliberate
  mirror of the archived original is exactly the kind of question a
  pinned test answers once and forever.
- `gcd`/`bruchText` (lines 66–75) silently coerce a zero denominator to
  1 (`n === 0 ? 1 : n`), and `ViewBruch` (line 45) additionally coerces
  empty input to `0`/`1`. Two layers of coercion with no test between
  them is how "0 / 0" becomes "0 / 1" without anyone noticing.
- `tokyo(km)` (lines 77–82) implements a five-band fare table with child
  fares rounded up to the nearest 10 yen. The band boundaries (6, 11,
  19, 27 km) and the rounding rule (`Math.ceil((adult / 2) / 10) * 10`)
  are pure arithmetic with no test — a one-character change to any
  boundary silently reprices every trip.
- `verbrauch(previous, now, litres)` (lines 84–89) validates that the
  odometer increases and that fuel is non-negative, then formats a
  German sentence with `r2(...).toFixed(2)`. The double rounding
  (`r2` rounds to cents, then `toFixed(2)` formats) is harmless but
  untested, and the `NaN` path (`parseFloat("")` from empty inputs in
  `ViewVerbrauch`, line 73) produces the "muss steigen" error only by
  accident of `!(NaN > 0)` being true.
- `parseWetter(text)` (lines 91–107) parses `id | name | date | value`
  records with a strict regex, collects per-line errors in German, and
  sorts by id ascending, then date descending, then name ascending. The
  sort comparator (lines 100–104) has three tiers and the date tier
  compares ISO strings lexicographically — correct for ISO dates, but
  the regex accepts any `[\d-]+` as a date, so `"2025-13-45"` parses
  and sorts without complaint. The onlyde facto test of this function
  is the `WETTER_SAMPLE` constant and whatever a developer eyeballs in
  the view.
- `runPseudo(src)` (lines 110–131) is a small `SET`/`ADD`/`PRINT`/`LOOP`
  interpreter with indentation-sensitive loop bodies. Interpreters are
  famously test-hungry: off-by-one errors in the loop-body scanner
  (`while (i < lines.length && /^\s/.test(lines[i]))`) change program
  semantics, and today the only check is manual.

Beyond `logic.js`, `app/src/store.js` (21 lines) is the persistence
foundation for favorites, recents, feed posts, and per-tool state — yet
its failure modes (private browsing where `localStorage` throws on
access, quota exceeded on write, corrupt JSON on read) are handled by
`try/catch` fallbacks that have never been executed under test. And in
the views, quiz scoring (`ViewCcna.result()`, lines 1194–1205 of
`Games.jsx`) computes `score`, `pct`, and a German message from an
answers array that may contain `null` for skipped questions; the
comparison `answers()[i] === q.correctAnswer` treats `null` as wrong,
which is presumably intended, but the review screen's indexing of
`q.options[answers()[i()]]` for skipped questions is unguarded. The
Action Shooter's double-scoring quirk (score increments both when an
enemy escapes, line 1129, and when shot, line 1139) survived to the
present day precisely because no test ever asserted "shooting an enemy
yields exactly one point."

### 2.2 Repo evidence with file paths

The following table summarizes the inspection evidence behind this
proposal. Every entry was read in the file body, not inferred from
search snippets.

| # | File | Lines | Finding |
|---|------|-------|---------|
| 1 | `app/src/logic.js` | 1–131 | Seven exported logic units, zero tests; mixed number/string returns; untested NaN paths |
| 2 | `app/src/store.js` | 1–21 | try/catch persistence fallbacks never exercised; silent-failure contract undocumented |
| 3 | `app/src/tools/CalcTools.jsx` | 5–96 | All six views pass raw `parseFloat`/`parseInt` results into logic; NaN flows untested |
| 4 | `app/src/tools/Games.jsx` | 1093–1176 | ViewShoot double-scores (lines 1129, 1139); `boxHit` uses 50px box for 10px bullet |
| 5 | `app/src/tools/Games.jsx` | 1178–1208+ | ViewCcna scoring treats skipped (`null`) as wrong; review indexing unguarded |
| 6 | `app/tools/check.py` | 96–99 | Brace/bracket balance is the only per-file code check; no logic execution |
| 7 | `app/tools/check.py` | 24–53 | Catalog checks crash on missing `catalog.json` (line 24, unguarded read) |
| 8 | `.github/workflows/ci.yml` | 94–134 | `app`, `d5lang`, `verify` jobs build and check but run zero unit tests |
| 9 | `app/src/ccna-data.js` | 1–975 | 14 quizzes / ~79 questions consumed unvalidated; no schema test |
| 10 | `app/src/App.jsx` | 13–23 | Catalog fetch failure yields a single error string; no retry, no cache |

Findings 1–5 are the direct subject of this proposal. Findings 6–8 are
shared context with idea 3 (check hardening and CI gates): this proposal
adds the `npm test` job, idea 3 hardens `check.py` and wires the full
gate matrix. Finding 9 motivates the contract-test section below.
Finding 10 motivates idea 2 (catalog resilience); the contract tests here
cover the catalog's shape, not its fetching.

### 2.3 Alternatives considered

**Alternative A: Extend `check.py` with logic assertions.** Rejected.
`check.py` is Python; the logic under test is JavaScript with ES-module
imports and SolidJS-adjacent idioms. Driving JS from Python would require
a Node subprocess bridge, duplicating the module graph and creating a
second, divergent execution path. Worse, it would test the logic through
a harness no contributor runs locally while editing JS, so the feedback
loop would be slow and the tests would rot. The right tool tests JS with
JS.

**Alternative B: `node:test` with no new dependencies.** Seriously
considered and kept as the fallback. Node's built-in runner is fast,
dependency-free, and adequate for the pure functions in `logic.js` today
— they import nothing and use no JSX. The reason to prefer Vitest is the
growth path: the moment tests need to import a `.jsx` view helper, read
`import.meta.env.BASE_URL`, or mount a Solid component, `node:test`
requires custom loaders and manual transforms, while Vitest handles all
of it through the existing Vite pipeline. Since ideas 4 and 5 in this
batch will need exactly those capabilities, standardizing on Vitest now
avoids a mid-stream runner migration later. If dependency minimization
ever becomes a hard constraint, the table-driven test data designed here
ports to `node:test` almost verbatim.

**Alternative C: Jest.** Rejected. Jest's transform pipeline is Babel-
based and would need `babel-preset-solid` plus module-name mapping to
mirror what Vite already does, creating two sources of truth for how
source becomes executable code. In a Vite-native repo, Jest is strictly
more configuration for strictly less fidelity.

**Alternative D: Do nothing; rely on manual QA and `check.py`.** This is
the status quo, and the evidence above shows it failing in slow motion:
the shooter double-score, the BMI boundary gap, and the unguarded CCNA
review indexing all shipped without detection. Manual QA does not scale
to 60 tools and does not run on every pull request. The cost of the
status quo is paid as user-visible bugs and as fear of refactoring —
both of which this suite directly addresses.

**Alternative E: Full TDD rewrite of the logic layer.** Rejected as
over-scoped. Rewriting `logic.js` to a new API (typed results instead of
mixed strings, i18n keys instead of German literals) is tempting but
couples test adoption to a behavior migration, which is exactly how test
initiatives stall. This proposal pins current behavior first; behavior
migrations become safe follow-ups that the suite then protects.

### 2.4 Why now

Three forces make this the right moment. First, the tree is mid-
consolidation: the prior review notes 262 unstaged deletions and a stuck
pull, and downstream workers are about to restore files, split bundles,
and unify storage. Every one of those changes is safer with a pinned
behavior suite in place first. Second, the logic surface is still small
enough to cover exhaustively — `logic.js` is 131 lines — so the suite can
reach 100% line coverage of the core in a single focused effort rather
than chasing a moving target. Third, the companion enhancements in this
batch (game-logic extraction, Playwright smoke tests, check hardening)
all assume a unit-test foundation exists; building it first unblocks all
of them and lets each later suite focus on its own layer instead of
backfilling unit coverage.

## 3. Implementation plan

### Phase 0 — Scaffolding (half a day)

1. Restore `app/package.json` if the tree-repair worker has not already
   done so (the prior review found it deleted among the 262 unstaged
   deletions), and add `vitest`, `@vitest/coverage-v8`, and `jsdom` as
   `devDependencies`. Pin versions with a lockfile; the repo currently
   has no lockfile discipline, so record exact versions in the PR.
2. Add `app/vitest.config.js`:

```js
import { defineConfig } from "vitest/config";
import solid from "vite-plugin-solid";

export default defineConfig({
  plugins: [solid()],
  test: {
    environment: "node",
    include: ["src/**/*.test.js"],
    coverage: {
      provider: "v8",
      include: ["src/logic.js", "src/store.js"],
      thresholds: { lines: 90, functions: 90, branches: 80 },
    },
  },
});
```

Note the deliberate choice to reuse `vite-plugin-solid` in the test
config: it guarantees the transform pipeline is identical between
`vite build`, `vite dev`, and `vitest`, so a test that passes cannot
disagree with production about what the source means.

3. Add scripts to `app/package.json`:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  }
}
```

4. Verify `npm test` runs (with zero test files it should exit 0 and
   report "no test files found" — that is the green baseline).

### Phase 1 — `logic.js` table-driven tests (two days)

Create `app/src/logic.test.js`. The guiding pattern is `describe` per
function plus `it.each` tables, so adding a regression case later is a
one-line table row rather than a new test function. Sketch:

```js
import { describe, it, expect } from "vitest";
import {
  r2, factorial, fibonacci, calc, bmi, gcd, bruchText,
  tokyo, verbrauch, parseWetter, runPseudo, CALC_OPS,
} from "./logic.js";

describe("calc", () => {
  it.each([
    ["1", 2, 3, 5],
    ["4", 1, 0, "Error: Division by zero"],
    ["6", -1, 0, "Error: Cannot calculate square root of negative number"],
    // ... one row per op, plus every documented error branch
  ])("op %s with (%s, %s) yields %s", (op, a, b, expected) => {
    expect(calc(op, a, b)).toBe(expected);
  });

  it("rejects unknown ops", () => {
    expect(calc("99", 1, 2)).toMatch(/Invalid choice/);
  });

  it("documents NaN behavior", () => {
    // Pinned quirk: NaN inputs flow through the switch today.
    expect(calc("4", 1, NaN)).toBeNaN();
  });
});
```

Coverage checklist per function (each item becomes one or more table
rows):

- `r2`: positive, negative, halfway rounding (`r2(2.345)`), large
  values, `NaN` passthrough (pinned, not blessed).
- `factorial`: 0 → 1, small ints, truncation of floats (`factorial(5.9)`
  → 120), negatives → error string, large input overflow to `Infinity`
  (pinned).
- `fibonacci`: 1 → 1, 2 → 1, 10 → 55, truncation, `n <= 0` → error.
- `calc`: every one of the 25 ops with a happy path, every error
  branch, unknown op, and the NaN matrix (`NaN` as `a`, as `b`, as
  both) pinned with comments marking which rows are quirks awaiting a
  product decision.
- `bmi`: one row per classification band including exact boundaries
  (18.5, 24.9, 25, 29.9, 30), the 24.95 gap pinned as a known quirk
  with a `// KNOWN QUIRK` comment and a linked follow-up, invalid
  inputs (zero, negative, `NaN`) → German error string.
- `gcd`/`bruchText`: reduction cases, negatives, zero numerator,
  zero denominator pinned (`bruchText(0, 0)` → `"0 / 1"`), `gcd(0,0)`
  → 1 (pinned quirk of `a || 1`).
- `tokyo`: one row per fare band at both edges (6/7, 11/12, 19/20,
  27/28 km), child-fare rounding spot checks (adult 170 → child 90;
  adult 250 → child 130), zero/negative/`NaN` → German error.
- `verbrauch`: happy path with exact expected string (locks the
  double-rounding), odometer-not-increasing → error, negative fuel →
  error, `NaN` inputs pinned.
- `parseWetter`: `WETTER_SAMPLE` golden test (exact records array and
  empty errors), blank-line skipping, invalid-line error messages with
  1-based line numbers, three-tier sort order with a crafted fixture
  (same id different dates, same id+date different names), CRLF input,
  empty input → `{ records: [], errors: [] }`, non-ISO `[\d-]+` date
  pinned as accepted (quirk).
- `runPseudo`: `SET`/`ADD`/`PRINT` basics, undefined-variable print
  falls back to literal text, `LOOP n` with indented body, `LOOP`
  with `n` unparseable → 1 iteration (pinned), empty source →
  `"(keine Ausgabe)"`, nested-loop behavior pinned (today: inner
  `LOOP` line is passed to `exec`, which ignores it — almost
  certainly a quirk worth a test so the fix is reviewable).
- `CALC_OPS`: length 25, ids unique, arity flags match `calc`'s
  actual parameter use (a mini contract test guarding view/handler
  drift).

Wherever a pinned quirk is recorded, the test carries a `KNOWN QUIRK:`
comment naming the suspected-correct behavior and referencing the
follow-up issue. This convention turns the suite into a living bug
backlog: grepping for `KNOWN QUIRK` lists every suspected logic bug
with a reproduction attached.

### Phase 2 — `store.js` persistence tests (one day)

Create `app/src/store.test.js` with `// @vitest-environment jsdom` at
the top (per-file environment override, keeping the default `node`
environment for everything else). Cases:

- Round-trip: `storeSet(k, v)` then `storeGet(k, fb)` deep-equals `v`
  for strings, numbers, arrays, objects, `null`.
- Missing key returns the fallback, by identity for objects (documents
  that no clone is made).
- Corrupt JSON in storage returns the fallback (write garbage with
  raw `localStorage.setItem("d5:" + k, "{oops")` first).
- Key namespacing: raw `localStorage.getItem("d5:" + k)` holds the
  value; unprefixed `k` is untouched (locks the `d5:` convention that
  worker-1's storage-unification proposal standardizes on).
- Write failure: stub `localStorage.setItem` to throw (quota
  exceeded) and assert `storeSet` swallows; stub `getItem` to throw
  (private mode) and assert `storeGet` returns fallback.
- `esc`: table of `&<>"'` escaping, non-string input coercion
  (`esc(42)` → `"42"`, `esc(null)` → `"null"` pinned).

These tests also serve as the executable specification for the storage
unification work: any replacement module must pass this file (possibly
moved) before it can claim compatibility.

### Phase 3 — Contract tests (one day)

Create `app/src/contracts.test.js`, importing the real data modules
and a checked-in catalog fixture:

- `catalog.json` schema: every entry carries exactly the eight known
  fields; `slug` matches `^[a-z0-9-]+$`; `path` starts with
  `segments/`; `status` is one of the known values. (Shape only —
  cross-references against disk remain `check.py`'s job, per the
  agreed split with idea 3.)
- `CCNADATA`: `quizzes` is a non-empty array; every quiz has a
  non-empty title and questions; every question has `options` length
  ≥ 2, integer `correctAnswer` within bounds, and non-empty prompt
  text. This single test would have caught an entire class of
  "quiz data typo breaks the runner" failures, including the
  unguarded review-screen indexing noted in the prior review.
- `RUNNABLE`/`PORTED` shape test: import the registry source
  (extracted to a module, or parsed the same way `check.py` does)
  and assert values match `tool id` / `entry path` patterns. If
  extraction is deferred, this test asserts against a snapshot with
  an expiry comment.
- Persistence-envelope test: `d5_fav` is an array of strings,
  `d5_recent` caps at 8 (by calling the real helpers once they live
  in an importable module — until then, a documented skip with a
  TODO pointing at the extraction).

Contract tests run in the `node` environment and must not touch the
network or the real `localStorage`; any fixture catalog is a small
hand-written JSON file under `app/src/__fixtures__/`, not the 140-
entry production catalog, so the tests stay fast and hermetic.

### Phase 4 — CI wiring and coverage floor (half a day)

Extend `.github/workflows/ci.yml`: add a `test` job (Node 20 to match
the existing `app` job) that runs `npm ci && npm run test:coverage`
in `app/` under the same `superapp` path filter, and upload the
coverage summary as a job artifact. Alternatively — and preferably if
idea 3 lands first — fold this into a unified `verify` job matrix.
Either way, the job must be a required status check for the super-app
paths before this enhancement is declared complete; a test suite that
CI does not enforce is documentation, not a gate.

Set the initial coverage thresholds at the levels Phase 1–3 actually
achieve (expected: 100% lines/functions on `logic.js` and `store.js`,
lower on data modules), then ratchet: the thresholds in
`vitest.config.js` may only ever be raised, never lowered, without an
explicit reviewer exception recorded in the PR description.

### Phase 5 — Documentation and handoff (half a day)

- Add a "Testing" section to the app README (or `docs/SHELL.md` if
  that is where shell contributor docs live after the tree repair):
  how to run the suite, how to add a table row, the `KNOWN QUIRK`
  convention, and the coverage-ratchet rule.
- File one follow-up issue per `KNOWN QUIRK` test, each quoting the
  test name and the pinned behavior, so product decisions on the
  quirks are tracked and the tests can be flipped from "pinned" to
  "fixed" one by one.
- Announce the suite to the other enhancement workers: worker-1's
  storage unification and idea 4's game-logic extraction both gain a
  regression net the moment they rebase onto this suite.

### Files to touch (summary)

| File | Change |
|------|--------|
| `app/package.json` | Add vitest deps + `test*` scripts (restore first if still deleted) |
| `app/vitest.config.js` | New: solid plugin, node env, coverage thresholds |
| `app/src/logic.test.js` | New: exhaustive table-driven logic tests |
| `app/src/store.test.js` | New: persistence + escaping tests (jsdom) |
| `app/src/contracts.test.js` | New: catalog/CCNA/registry shape tests |
| `app/src/__fixtures__/*` | New: small catalog + quiz fixtures |
| `.github/workflows/ci.yml` | New `test` job under `superapp` filter |
| `docs/SHELL.md` or app README | New "Testing" contributor section |

### API and data shapes

No production API changes. The test files export nothing; they import
the existing named exports of `logic.js` and `store.js`, which
constrains those modules' public surface for the first time — any
future rename must update the tests, which is precisely the point.
Fixture shapes mirror production exactly (`catalog.json` entries with
the eight known fields; quiz objects with `questions[].options[]` and
integer `correctAnswer`).

### Test plan for the tests (meta-testing)

A test suite needs its own verification, or it can pass vacuously:

1. **Mutation spot-check:** deliberately break one branch per
   function (flip a fare boundary, swap a sort tier, drop a zero
   guard) and confirm the suite goes red with a message naming the
   broken expectation. Record the mutations tried in the PR.
2. **Empty-suite guard:** CI fails if Vitest reports zero test
   files (catches config regressions that silently skip
   everything). Vitest exits non-zero on "no test files found"
   only with `--passWithNoTests=false` explicitly — set it.
3. **Flakiness audit:** run the suite 50 times in a loop locally;
   zero flakes allowed since everything is deterministic and
   hermetic by construction. (No timers, no network, no random.)
4. **Runtime cross-check:** after the suite is green, run
   `python tools/check.py` and `npm run build` to confirm the new
   dev dependencies and config did not disturb the existing gates.

## 4. Risks and mitigations

### Risk 1 — Pinning quirks cements bugs as "expected"

Recording today's behavior verbatim means some tests will assert
behavior everyone agrees is wrong (the BMI 24.95 gap, `gcd(0,0)` to 1,
nested `LOOP` being ignored). A future reader may mistake a pinned
quirk for a blessed contract and "fix the fix" back to the bug.

Mitigation: three layers. First, the `KNOWN QUIRK` comment convention
with a mandatory follow-up issue link, so every pinned quirk is one
grep away from its remediation ticket. Second, quirks are pinned in
separately named tests (`it("KNOWN QUIRK: ...")`), never silently
inside happy-path tables, so they read as what they are. Third, Phase 5
files one issue per quirk at suite-creation time, so the backlog exists
before the suite merges and no quirk can be forgotten.

### Risk 2 — Snapshot-style tests become change detectors that annoy

If the suite leans on large inline snapshots (full `CALC_OPS` dumps,
whole-quiz golden strings), every legitimate content edit breaks tests
for no semantic reason, teaching contributors to blindly update
snapshots with `-u` — at which point the suite proves nothing.

Mitigation: ban opaque snapshots in this suite by convention (document
it in the Testing guide). Prefer semantic assertions: lengths, bounds,
per-row tables, and targeted golden values with a comment explaining
why that exact value matters. Where a golden string is genuinely the
right assertion (the `verbrauch` sentence, the BMI message format), keep
it to one line with its derivation shown in the comment. Reviewers
reject PRs that add snapshot-update churn without semantic
justification.

### Risk 3 — Test-only transform divergence

Vitest uses the Vite pipeline, but `vitest.config.js` is still a
second config file that can drift from `vite.config.js` (different
plugins, different aliases, different `define` values), recreating the
two-sources-of-truth problem this proposal claims to avoid.

Mitigation: keep `vitest.config.js` minimal and have it import shared
settings from `vite.config.js` where possible (or a tiny shared
`app/vite.shared.js`). Add a CI step (owned by idea 3's gate matrix)
that diffs the plugin lists. In practice the risk is low: the pure-logic
tests exercise no transforms at all, so divergence can only bite the
contract tests, which import plain JS data modules.

### Risk 4 — CI time and flakiness budget

A new CI job adds minutes to every super-app PR. If `npm ci` is slow or
the coverage upload flakes, contributors learn to resent and then to
bypass the gate.

Mitigation: the suite is hermetic and fast by construction (no browser,
no network, sub-10-second target), so the dominant cost is `npm ci`,
which the existing `app` job already pays — use the same Node version
and `actions/setup-node` cache so the marginal cost is one extra
`vitest run`. Set no coverage-upload hard dependency: upload as an
artifact with `if: always()` and never fail the job on upload errors.
Monitor job duration for the first month; if it exceeds three minutes
p50, split install caching out per idea 3's CI work.

### Risk 5 — jsdom environment cost and version churn

`jsdom` is a heavy dependency with a history of breaking changes, and
it is needed only for the `store.js` tests. Pulling it in for one file
adds install weight and a future maintenance burden.

Mitigation: isolate jsdom to the single per-file override in
`store.test.js`, so removing it later touches one file. Evaluate
`happy-dom` (lighter, faster) as the implementation choice during Phase
0 and pick whichever passes with less configuration; record the
decision in the PR. As a fallback, the `store.js` tests can run against
a five-line in-memory `localStorage` stub in the `node` environment —
slightly lower fidelity (no quota semantics), zero new dependencies.
The proposal recommends trying the stub first and escalating to jsdom
only if a real-behavior gap is found during implementation.

### Risk 6 — The suite lands but nobody runs it locally

A suite that only runs in CI gets written once and then slowly rots as
contributors push, watch CI fail, and fix forward — the slowest
possible feedback loop.

Mitigation: make the local loop instant and obvious. `npm test` must
work with no flags, no env vars, and no services. `test:watch` gives
sub-second re-runs on save. The Testing guide leads with the three-
command setup. Optionally add a pre-push hook (owned by idea 3) that
runs the suite; keep it fast enough (under 30s) that nobody disables it.

## 5. Rollout and next steps

### Rollout sequence

1. **Week 1, days 1–2:** Land Phase 0 + Phase 1 as PR 1 ("unit tests
   for logic.js"). Small, reviewable, immediately useful. CI job runs
   in non-blocking mode (report-only) to gather timing data.
2. **Week 1, days 3–4:** Land Phase 2 + Phase 3 as PR 2 ("persistence
   and contract tests"). Flip the CI job to required for super-app
   paths.
3. **Week 1, day 5:** Land Phase 4 + Phase 5 as PR 3 ("coverage floor
   and testing guide") plus the batch of `KNOWN QUIRK` follow-up
   issues. Announce to all workers.
4. **Week 2+:** Other enhancements rebase onto the suite. Idea 4's
   game-logic extraction moves scoring helpers into tested modules;
   worker-1's storage unification must keep `store.test.js` green;
   the bundle-splitting work proves behavior preservation by
   running this suite before and after.

Staggering the rollout across three small PRs (rather than one giant
"add tests" PR) keeps each review focused and lets the team validate
the Vitest setup before investing in hundreds of assertions. If Phase 1
reveals that the tree-repair worker has not yet restored
`app/package.json`, PR 1 blocks on that restoration — which is correct
ordering, not delay: tests need a manifest to hang their scripts on.

### Success metrics

- **Coverage:** 100% lines/functions on `logic.js` and `store.js`
  within the landing PRs; thresholds enforced in CI thereafter.
- **Quirk backlog:** every `KNOWN QUIRK` test has a linked issue
  within one week of landing; quirk-fix PRs flip tests from pinned
  to fixed with zero unrelated churn.
- **Adoption:** within one month, at least two other enhancement PRs
  cite this suite's green run as their behavior-preservation
  evidence; zero super-app PRs merge with the test job red or
  skipped.
- **Speed:** `npm test` p50 under 10 seconds on a developer laptop;
  CI test job p50 under 3 minutes including install.
- **Stability:** zero flaky failures in the first month (expected:
  trivially achievable given hermetic design; any flake is a P1
  bug in the suite itself).

### Next steps after this enhancement

1. **Fix the pinned quirks** in priority order: BMI boundary gap,
   CCNA review-screen indexing, shooter scoring (with idea 4),
   `gcd(0,0)`, nested `LOOP`. Each fix is a tiny PR that flips one
   test — the suite turns bug-fixing into a mechanical, reviewable
   routine.
2. **Extend coverage outward:** as idea 4 extracts pure helpers from
   views (2048 merge, quiz scoring, collision), each extraction PR
   adds its tests to this suite following the same table-driven
   pattern. The suite grows helper by helper until the views are
   thin shells over tested logic.
3. **Harden the data pipeline:** the contract tests here validate
   shapes at test time; worker-1's data-layer work can promote the
   same schemas to build time (validate `catalog.json` and
   `ccna-data.js` during `npm run build`), so malformed data fails
   the build instead of the test run.
4. **Mutation testing (optional, later):** once the suite is stable,
   run Stryker (or a hand-rolled mutation script per the meta-test
   plan) in a nightly job to measure true fault-detection rather
   than line coverage. Do not gate PRs on mutation score — use it
   as a quarterly health metric.
5. **Share the pattern:** the infra-pilot segment already runs
   pytest with coverage (`ci.yml` `all-tests` job); document the
   JS/Python testing split (Vitest for shell logic, pytest for
   tooling per idea 3, Playwright for E2E per idea 5) in one
   contributor-testing page so newcomers know which runner owns
   which layer.

### Relationship to the other worker-2 ideas

- **Idea 2 (catalog resilience):** depends on this suite's contract
  tests for the catalog shape; adds runtime fetching, caching, and
  error-boundary behavior that this suite does not cover.
- **Idea 3 (check hardening + CI gates):** shares the CI job design;
  this idea contributes the `npm test` job, idea 3 contributes the
  hardened `check.py`, the pytest tooling suite, and the unified
  gate matrix. Either may land first; the second folds its job into
  the first's structure.
- **Idea 4 (game-logic harness):** consumes this suite directly —
  extracted helpers land with tests written in this suite's style,
  and the property/fuzz layer in idea 4 sits on top of the unit
  foundation built here.
- **Idea 5 (Playwright smoke + telemetry):** the E2E complement;
  where this suite proves functions correct in isolation, idea 5
  proves the assembled app works in a real browser. Failures in
  idea 5's suite that reproduce as pure-logic bugs get reduced to
  regression rows in this suite's tables.

### Closing

The most expensive bugs in a growing codebase are not the ones that
crash loudly — they are the ones that compute quietly wrong answers
for months: a fare table with a shifted boundary, a quiz that marks
skipped questions without telling the reviewer, a game that rewards
letting every enemy escape. The d5 shell has all of these today, not
because its authors were careless but because no executable
specification of "correct" exists. This enhancement writes that
specification for the core, in the cheapest possible form — a few
hundred table rows running in seconds — and in doing so buys every
future refactor its safety net. Pin first, fix second, and never ship
a silent wrong answer again.

