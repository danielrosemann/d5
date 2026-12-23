# Hardening check.py and Building a Real CI Gate Matrix

**TL;DR:** `app/tools/check.py` is the repository's only automated
consistency gate, and today it is both too brittle and too weak: too
brittle because a single missing input (`catalog.json`, which is deleted
right now) crashes it with an unhandled traceback instead of reporting
structured failures, and too weak because it checks only structural
properties while running exactly one Python version in CI with no test
suite of its own, no machine-readable output, and no enforcement relationship
to the JavaScript build or the pytest suites living in the segments. This
document proposes hardening `check.py` into a graceful, modular, self-tested
checker with pass/fail/skip semantics and JSON reporting, adding a pytest
suite for the Python tooling (`check.py` helpers, `d5lang.py`, slug
utilities), and rewiring `.github/workflows/ci.yml` into an explicit gate
matrix — build, unit tests, consistency check, tooling tests, E2E smoke —
where every job has a documented path filter, a required-check designation,
and a failure output a contributor can act on without re-running CI locally
from scratch.

## 1. The idea

### 1.1 One-paragraph statement

Refactor `app/tools/check.py` from a 170-line linear script that crashes on
missing inputs into a modular checker where every check is an isolated
function returning a structured result, missing inputs produce FAIL (or
SKIP, where semantically right) with actionable messages instead of
tracebacks, and a `--format=json` mode emits machine-readable results for
CI annotation and trend tracking; add `app/tools/tests/` — a pytest suite
covering the checker's parsing helpers, the catalog/schema invariants, and
the `d5lang.py` driver — runnable via a single command; and restructure the
super-app portion of `.github/workflows/ci.yml` into a named gate matrix
with one job per concern, shared path filters, concurrency behavior that
matches the existing cancel-in-progress policy, and required-status
configuration so that red gates actually block merging.

### 1.2 What "done" looks like

A contributor who breaks a registry invariant — say, adding a tool id to
`TOOLS` without adding it to exactly one `SECTIONS` entry — and pushes
should see, within minutes, a failed `verify consistency` check whose
output names the check (`sections cover every tool exactly once`), the
offending id, and the file to fix, with the same failure reproducible
locally via one command (`python tools/check.py` from `app/`, or a
`--check sections` filter for just that check). A contributor who deletes
`catalog.json` (or works in today's tree, where it is already gone) should
see `check.py` report a crisp set of FAILs naming the missing file and
SKIPs for every downstream check that cannot run without it — exit code 1,
zero tracebacks. The Python tooling itself should have tests: `pytest
tools/tests` green, covering the block-extraction regexes, the slug-shape
rules, and the d5lang driver's argument handling. And the CI workflow file
should read as a manifest of gates: a comment block at the top mapping each
job to its purpose, its path filter, and whether it is required — so that
adding a new gate (idea 1's Vitest job, idea 5's Playwright job) is a
mechanical edit following the established pattern rather than a fresh
design exercise.

Concretely, "done" means:

1. `app/tools/check.py` — refactored: `CheckResult` dataclass
   (`name`, `status`, `detail`, `hint`), per-check functions in a
   registry, `--format=text|json`, `--check <name>` filter,
   `--strict` (warnings become failures) flag; missing-file inputs
   yield FAIL + dependent SKIP cascade, never tracebacks.
2. `app/tools/tests/` — new pytest suite: `test_parsing.py`
   (block/regex extraction against fixtures),
   `test_invariants.py` (catalog shape, slug rules, section
   coverage logic on synthetic registries), `test_d5lang_driver.py`
   (smoke + argument handling of `d5lang.py`).
3. `app/tools/tests/fixtures/` — small synthetic `App.jsx`
   fragments, catalogs, and segment trees exercising edge cases
   (duplicate slugs, unknown PORTED ids, unbalanced braces in
   strings, old slugs in comments).
4. `.github/workflows/ci.yml` — super-app gate matrix: `build
   (shell)`, `unit tests (vitest)`, `verify consistency`
   (hardened check.py), `tooling tests (pytest)`, `e2e smoke`
   (idea 5 hook, may land as placeholder-disabled with a tracked
   issue); shared `superapp` filter; required checks documented.
5. Contributor docs: "Checks and gates" section explaining what
   each gate owns, how to run each locally, and how to add a new
   check to `check.py` (register function, add fixture test, done).

### 1.3 What this idea explicitly does not do

This proposal hardens the checker and the gates; it does not change what
is being checked at a product level. It adds no new registry invariants
beyond the missing-input handling (new invariants — lazy-route coverage,
i18n key coverage — belong to the enhancements that introduce those
systems, each adding its check following this idea's pattern). It does not
rewrite `check.py` in JavaScript or merge it with the Vitest suite: the
Python checker owns cross-artifact consistency (disk vs catalog vs source
registries), the JS suite owns runtime behavior, and idea 1's document
already justifies the split. It does not fix the 262 deletions or the
stale git lock — tree repair is worker-1's theme; this idea only ensures
the checker reports that damage gracefully instead of crashing on it. And
it does not touch the infra-pilot segment's extensive existing CI jobs
(`cli-lint`, `all-tests`, etc.) beyond ensuring the super-app matrix
follows compatible conventions (Node/Python versions, caching) — the
segment pipelines are out of scope.

### 1.4 Why the checker deserves its own enhancement

In a monorepo-shaped project with 140 content directories, generated
registries, and 60 hand-wired tool routes, the consistency checker is load-
bearing infrastructure: it is the only thing standing between "renamed a
segment directory" and "shipped a dead link to 404". Yet today it has no
tests, no modularity, and no graceful degradation — the three properties
that let infrastructure evolve safely. Every other enhancement in this batch
adds something the checker must eventually cover (new test files that must
balance braces, new CSS classes that must be defined, new routes that must
be registered), so hardening the checker first is what makes those later
extensions one-line registrations instead of surgical edits to a fragile
script. The CI matrix half of this idea matters equally: gates that are
not required, not documented, and not locally reproducible are theater.
This idea turns them into machinery.

## 2. Justification

### 2.1 The problem: the only gate crashes on the current tree

**Receipt 1: `check.py` line 24 crashes when the catalog is missing.**
Read in full (170 lines), the script's first substantive statement is:

```python
catalog = json.loads((APP / "public/catalog.json").read_text(encoding="utf-8"))
```

No existence check, no try/except. In the current tree
`app/public/catalog.json` does not exist (verified: `app/public/` holds
only `launch/` and `trip-assets/`), so running the repo's only gate today
produces `FileNotFoundError: ... catalog.json` and exit code 1 via
traceback — technically "red", but red in a way that reports nothing,
skips every other check that could still run (brace balance, slug
hygiene, section coverage need no catalog), and teaches contributors that
a red `verify` job means "the tool is broken" rather than "my change is
wrong". The same crash-on-missing pattern repeats for `slug-map.json`
(line 126) and would bite any future input file added the same way.

**Receipt 2: checks are not isolated — one bad input poisons the rest.**
Because the script is linear with module-level state (`by_slug` built at
line 31 from the crashed catalog, `shell` read at line 55, regex-extracted
registries at lines 64–66), a failure anywhere early either crashes
(halting all later checks) or silently degrades them: if the `TOOLS`
block regex finds nothing (say, after a formatting refactor moves the
opener), `tool_ids` is empty and the "registries parsed" check FAILs —
good — but then "sections cover every tool exactly once" compares two
empty lists and PASSes vacuously. Vacuous passes are worse than crashes:
they report green while checking nothing. A modular registry where each
check declares its inputs and SKIPs when they are unavailable eliminates
both failure modes at once.

**Receipt 3: output is human-only and unactionable at a distance.**
The `check()` helper prints `PASS name` / `FAIL name -- detail` lines and
tracks failures for the exit code. There is no machine-readable mode, so
CI cannot annotate the offending file/line on the PR, cannot distinguish
"3 checks failed" from "the script crashed", and cannot trend failure
counts. Details are truncated ad hoc (`str(bad[:3])`), hints ("did you
mean…?", "fix by running…") don't exist, and there is no `--check`
filter, so debugging one failing check requires re-running the whole
suite including the multi-thousand-file old-slug sweep (lines 132–162),
which walks the entire repo on every invocation.

**Receipt 4: the checker has no tests, so it cannot evolve safely.**
`block()` (lines 58–61) uses `source.find(opener)` with no not-found
guard — if the opener is absent, `start` is -1 and the slice silently
returns garbage that downstream regexes parse into empty registries
(see Receipt 2's vacuous pass). The class-coverage regexes (lines 102–
112) encode subtle policy (lowercase-only class names, literal-only
`class={...}` expressions) with no test pinning the intended matches.
The old-slug scanner's boundary rule (lines 140–151) is genuinely
tricky substring logic. Any enhancement that touches these parsers —
per-tool CSS modules, registry extraction to a shared module, new
quote styles — risks silently breaking the gate that guards everything
else, with no test to catch it. Infrastructure without tests is a
liability that compounds with every dependent.

**Receipt 5: CI runs the gate but doesn't enforce a matrix.**
`.github/workflows/ci.yml` (read through line 199; the super-app jobs
at lines 94–134) defines `app` (npm build), `d5lang` (driver smoke),
and `verify` (check.py) jobs under the `superapp` path filter — a good
start, but: there is no unit-test job (idea 1 adds it), no tooling-test
job (this idea adds it), no E2E job (idea 5 adds it), no documented
required-check set in the workflow comments, and the `verify` job gives
no version pinning beyond `python-version: "3.11"` (no pip cache, no
dependency file — fine today since check.py is stdlib-only, but the
pytest suite needs one). The `all-tests` job (lines 136–167) runs the
infra-pilot segment's suite on every PR regardless of paths — correct
for that segment, but super-app contributors get no equivalent
always-on signal for their own code. The matrix this idea builds gives
each layer its own fast, filtered, required gate.

### 2.2 Repo evidence with file paths

| # | File | Lines | Finding |
|---|------|-------|---------|
| 1 | `app/tools/check.py` | 24 | Unguarded catalog read; crashes on today's tree |
| 2 | `app/tools/check.py` | 58–66 | `block()` not-found → slice garbage → vacuous downstream passes |
| 3 | `app/tools/check.py` | 14–17 | Text-only output; no JSON, no filter, no hints |
| 4 | `app/tools/check.py` | 102–114 | CSS class policy regexes untested; blocks CSS modularization |
| 5 | `app/tools/check.py` | 126–162 | Old-slug sweep walks whole repo; no incremental/filtered mode |
| 6 | `app/tools/d5lang.py` | 1–748b | Build/smoke driver with no tests (see Phase 2) |
| 7 | `app/tools/` | — | No `tests/` directory; no pytest config; no requirements file |
| 8 | `.github/workflows/ci.yml` | 94–134 | Build+check jobs exist; no unit/tooling/E2E jobs, no required-set docs |
| 9 | `app/src/App.jsx` | 161–166 | SECTIONS coverage rule the checker enforces — formatting-sensitive parse |
| 10 | `app/src/styles.css` | 1–6730b | Single stylesheet the class-coverage check pins — needs an evolution path |

### 2.3 Alternatives considered

**Alternative A: Rewrite `check.py` in Node and merge with Vitest.**
Rejected. The checker's inputs span Python-friendly territory (walk
140 segment dirs, parse JSON, run anywhere Python exists including
minimal CI images) and its stdlib-only nature is a feature: zero
install step, runs in seconds. Moving it to Node would add an `npm ci`
prerequisite to the fastest gate in the matrix and entangle
consistency checking with the JS toolchain's version churn. The right
shape is two suites with a clean contract (idea 1's document §2.3
Alternative A covers the reverse direction), not one merged suite.

**Alternative B: Keep the script linear; just wrap `main()` in
try/except.** The minimal fix for the traceback — catch the
`FileNotFoundError` and print a nicer message. Rejected as
insufficient: it fixes the crash's cosmetics while preserving every
structural problem (no isolation, vacuous passes, no JSON, no filter,
no tests). The incremental cost of doing the modular refactor properly
is small (the checks already exist as sequential blocks; wrapping each
in a function is mechanical), and the try/except-only version would
need the same refactor the moment anyone adds the next check. Do it
once, do it right.

**Alternative C: Replace the checker with off-the-shelf tools
(ESLint, tsc, linkcheck).** Partially attractive — ESLint could own
brace-adjacent syntax sanity better than counting `{` characters — but
no off-the-shelf tool knows the d5 invariants (catalog↔disk↔registry
↔sections correspondence, old-slug hygiene, shadowcore-name ban).
Adopting ESLint as an additional gate is a fine follow-up (listed in
§5), but it complements rather than replaces the bespoke checker. The
bespoke invariants are the checker's reason to exist.

**Alternative D: Git hooks only, no CI matrix changes.** Pre-commit
hooks running `check.py` would catch violations before push with zero
CI work. Rejected as a substitute (but adopted as a supplement in
Phase 4): hooks don't run on the merge result, don't run when
contributors use `--no-verify` or web edits, and can't be required the
way status checks can. Local hooks are a convenience accelerator; CI
gates are the enforcement. This idea builds enforcement and adds hooks
as the accelerator.

**Alternative E: Big-bang CI rewrite including infra-pilot jobs.**
Rejected as out of scope and risky. The infra-pilot segment's pipeline
(`cli-lint`, `all-tests`, service builds) is extensive, working, and
owned by a different concern. This idea confines its CI edits to the
super-app gate block (lines ~94–134 plus new jobs), follows the
file's existing conventions (path filters, concurrency group, Node 20
for shell work), and leaves every other job byte-identical.

## 2.4 Why now

The checker is about to gain dependents faster than at any point in
the project's history: idea 1 adds test files and fixtures the brace
check must cover; idea 2 adds CSS classes and a components directory
the class-coverage and import checks must understand; idea 4 extracts
game helpers into new modules the export check must trace; idea 5 adds
an E2E directory the old-slug sweep must not trip over. Each of those
is easy against a modular, tested checker and hazardous against
today's linear script. Hardening now — before the dependents land —
turns four risky integrations into four routine check registrations.
Additionally, the current tree state (missing catalog) makes graceful-
missing-input handling verifiable today rather than hypothetical: the
hardened checker can be demonstrated red-but-informative on the live
tree before the repair lands, then green after, which is the strongest
possible before/after evidence.

## 3. Implementation plan

### Phase 0 — Test harness and safety net (half a day)

Before touching `check.py`, capture its current behavior as
characterization tests so the refactor is provably behavior-preserving
on the inputs that matter:

1. Create `app/tools/tests/` with `conftest.py` providing a
   `tiny_repo` fixture: a synthetic mini-tree (temp dir) with a
   3-entry catalog, 3 segment dirs, a minimal `App.jsx` with 2 tools
   / 1 section, and a 5-line `styles.css`. Every parser test runs
   against fixtures, never against the real 140-segment tree, so
   the suite stays under a second.
2. Add `app/tools/requirements-test.txt` (or a `test` extra):
   `pytest` only. Keep `check.py` itself stdlib-only — the checker
   must run on a bare Python without installing anything; only its
   tests need pytest.
3. Write the first characterization tests against the *unmodified*
   `check.py` by importing its pure helpers (`flag_state`,
   `holds_old_slug`) and snapshotting current outputs on fixture
   inputs. These tests must pass before and after the refactor.
4. Record the current end-to-end behavior on the real tree: run
   `python tools/check.py`, save the traceback (missing catalog) as
   `tests/snapshots/before-repair.txt` with a note that Phase 1
   intentionally changes this output — the one sanctioned
   behavior change of the refactor.

### Phase 1 — Modular refactor of check.py (two days)

Restructure without changing check semantics (except missing-input
handling):

```python
@dataclass
class CheckResult:
    name: str
    status: str  # "pass" | "fail" | "skip"
    detail: str = ""
    hint: str = ""   # actionable next step shown on fail

@dataclass
class Context:
    root: Path
    catalog: list | None      # None when unloadable
    catalog_error: str | None
    shell: str | None
    ...
```

Each current check block becomes a function `check_*(ctx) ->
list[CheckResult]` registered in a `CHECKS` list. A small runner loads
the context (catalog, shell source, slug map — each guarded, each
failure recorded as a FAIL on a `inputs/*` pseudo-check), runs every
registered check, and renders text or JSON. Checks whose inputs are
missing return `skip` with detail naming the missing input ("skipped:
catalog unloadable") instead of crashing or passing vacuously. The
`block()` helper gains a not-found contract: raises a `BlockNotFound`
that the runner converts to FAIL on the owning check with a hint
quoting the expected opener — turning today's silent garbage-slice
into a loud, precise error.

CLI surface:

```text
python tools/check.py [--format=text|json] [--check <substr>...]
                      [--strict] [--root <path>]
```

`--check` filters by substring over check names (repeatable);
`--strict` promotes `skip` to failure for CI contexts where every
check must run (used once the tree is repaired; until then CI runs
non-strict so the missing-catalog SKIP cascade doesn't mask other
signal — see Rollout). `--root` lets the suite run the checker
against fixture trees end to end. JSON mode emits
`{ "results": [...], "summary": { "pass": n, "fail": n, "skip": n } }`
plus a top-level `ok` boolean, suitable for `jq` and for CI step
summaries.

Preserve the existing text output format for the pass/fail lines
(`PASS name` / `FAIL name -- detail`, new: `SKIP name -- reason`) so
existing contributor muscle memory and any log scraping keep working;
append `hint` lines (`  hint: ...`) only on failure.

### Phase 2 — pytest suite for the tooling (one to two days)

- `test_parsing.py`: `block()` happy path / missing opener /
  missing closer; registry regexes against `App.jsx` fragments
  (extra whitespace, trailing commas, commented-out entries that
  must NOT match); class-coverage extraction (plain `class=""`,
  `class={...}` literals, template expressions that must be
  ignored, uppercase classes that must be ignored per current
  policy — pinned with `KNOWN QUIRK`-style comments mirroring
  idea 1's convention).
- `test_invariants.py`: section-coverage exact-once logic on
  synthetic registries (missing tool, doubled tool, unknown id);
  slug-shape rules; catalog-field exactness; old-slug boundary
  matcher (`holds_old_slug`) with adversarial cases (prefix
  collisions like `tablist` vs `tablist-v2`, hyphen boundaries,
  matches at end-of-string).
- `test_d5lang_driver.py`: read `d5lang.py` fully first (748 bytes —
  small), then test argument handling and failure modes with
  subprocess stubs; if the driver shells out to a C toolchain,
  test the no-toolchain path explicitly (that path is the CI
  reality on minimal images).
- `test_check_end_to_end.py`: run the refactored `check.py --root
  <tiny_repo> --format=json` via subprocess in green, red (seeded
  violations), and missing-input (no catalog) configurations;
  assert statuses, exit codes (0/1), and that JSON parses.
- Fixtures under `tests/fixtures/`: `app-fragment.jsx`,
  `catalog-mini.json`, `slug-map-mini.json`, `styles-mini.css`,
  plus a `segments/` micro-tree. Keep every fixture under 30 lines;
  fixtures are documentation — a reader should grasp the invariant
  from the fixture alone.

Target: the pytest suite runs in under 5 seconds and covers every
parser branch in `check.py`. Coverage of the checker itself (via
`pytest --cov`) is informational, not gated — the checker's contract
is its end-to-end behavior on fixtures, and branch-coverage gaming
on regex-heavy code produces busywork tests.

### Phase 3 — CI gate matrix (one day)

Edit `.github/workflows/ci.yml`'s super-app block (only that block):

```yaml
# ── Super app gates (d5 app/) ──────────────────────────────────
# Job per concern; all filtered on `superapp` paths; all REQUIRED
# except e2e-smoke until idea 5 lands (tracked in #XXX).
# Local equivalents: build → `npm run build` in app/;
# unit → `npm test`; consistency → `python tools/check.py`;
# tooling → `pytest tools/tests`.
app:            # existing build job, unchanged behavior
  ...
unit-tests:     # NEW (or folded in from idea 1, whichever lands first)
  needs: changes
  if: superapp filter
  runs: npm ci + npm run test:coverage (Node 20, setup-node cache)
verify:
  needs: changes
  if: superapp filter
  runs: python tools/check.py --format=json --strict (after repair; non-strict until)
  + pipe JSON to $GITHUB_STEP_SUMMARY table on failure
tooling-tests:  # NEW
  needs: changes
  if: superapp filter
  runs: pip install pytest + pytest tools/tests (Python 3.11, pip cache)
e2e-smoke:      # owned by idea 5; placeholder here documents the slot
```

Conventions to follow: same `needs: changes` + `superapp` filter as
existing jobs; same Node 20 / Python 3.11 versions; `actions/setup-*
` caching keyed on the app lockfile/requirements; `fail-fast: false`
within any matrix; failure step that renders the JSON summary into
the GitHub step summary so contributors see the failing check names
without downloading logs. Update the workflow's top comment to map
jobs → purposes → required status, and file the branch-protection
change (mark new jobs required) as an explicit ops step in the PR —
workflow edits alone don't enforce anything until branch protection
references the job names.

### Phase 4 — Hooks, docs, and checker evolution path (half a day)

- Add an optional pre-push hook (`.githooks/` + setup note, or a
  `pre-commit` config if the repo adopts that framework — spike and
  pick the lighter one): runs `check.py --check` fast subset
  (registries, sections, braces; skips the full-tree slug sweep)
  plus the pytest suite. Must complete in under 30s or contributors
  will bypass it; measure and record timing in the docs.
- Write the "Checks and gates" contributor section: what each gate
  owns (and explicitly doesn't — pointer to idea 1's JS/Python
  split), local commands, how to add a check (1. write
  `check_*` + register, 2. add fixture test, 3. update the gate
  map), the strict/non-strict policy, and the JSON schema.
- Define the CSS-modularization evolution path the current
  class-coverage check blocks: document that when per-tool styles
  land, the check extends to `defined = union(all tool css)` rather
  than being deleted — a named parking spot preventing "the check
  is in the way, let's drop it".

### Files to touch (summary)

| File | Change |
|------|--------|
| `app/tools/check.py` | Modular refactor: registry, results, CLI flags, JSON |
| `app/tools/tests/*.py` | New: characterization + parser + invariant + e2e tests |
| `app/tools/tests/fixtures/*` | New: micro-tree fixtures |
| `app/tools/requirements-test.txt` | New: pytest pin |
| `.github/workflows/ci.yml` | Super-app gate matrix (scoped edit) |
| Contributor docs | "Checks and gates" section + gate map |

### API and data shapes

- `CheckResult(name, status, detail, hint)`; `status ∈
  {pass, fail, skip}`.
- JSON output: `{ "ok": bool, "results": [{name, status, detail,
  hint}], "summary": {pass, fail, skip} }`. Schema versioned
  implicitly by the checker; bump rendezvous documented in the
  gate doc if fields ever change.
- CLI flags as above; exit codes preserved (0 all-pass, 1 any
  fail; skips don't fail unless `--strict`).
- No production runtime API changes — the checker observes the
  tree; it modifies nothing.

### Test plan

1. **Before/after equivalence:** characterization tests from Phase
   0 pass unchanged against the refactored checker on all inputs
   except the missing-catalog case, whose new output (FAIL + SKIP
   cascade, no traceback) is asserted explicitly.
2. **Fixture matrix:** green/red/missing-input tiny-tree runs via
   `--root`, asserting exact status sets and exit codes.
3. **Real-tree rehearsal:** run hardened checker on the live
   (broken) tree — expect informative FAIL+SKIPs, zero tracebacks;
   re-run after tree repair — expect green (or pre-existing
   violations reported crisply, each filed as an issue, none
   silently passing).
4. **CI dry run:** open the PR and verify each matrix job triggers
   on a super-app path touch, skips on a docs-only touch, and
   renders its failure summary readably (test by temporarily
   seeding a violation in a scratch commit, then removing it).
5. **Timing budget:** `check.py` full run within 2x of today's
   wall time on the real tree (modularity must not meaningfully
   slow the sweep); fast-subset hook under 30s; pytest suite
   under 5s, every one of them verified in the landing PRs.

## 4. Risks and mitigations

### Risk 1 — Refactor changes check semantics accidentally

Any restructuring of 170 lines of regex-heavy code risks subtly
altering what passes: a moved `find` bound, a reordered filter, a
regex recompiled with different flags. A gate that quietly starts
passing violations (or failing clean trees) is worse than no gate,
because it carries authority it hasn't earned.

Mitigation: the Phase 0 characterization tests are the contract —
they run against the unmodified script first, then must pass
unchanged after the refactor, with exactly one sanctioned output
change (the missing-catalog case). Additionally, run old and new
checkers side by side on both the real tree and every fixture tree
during review and diff the status sets; the PR includes the diff
(an empty diff plus the one sanctioned change). Reviewers verify the
equivalence evidence, not just the new code.

### Risk 2 — `--strict` vs non-strict confusion

Two strictness modes means two meanings of green, and a contributor
who runs non-strict locally may be surprised when strict CI fails on
a SKIP — or worse, CI runs non-strict forever and SKIPs mask real
rot (a check that always skips is a check that doesn't exist).

Mitigation: make strict the default everywhere and require an
explicit `--no-strict` (with a logged warning) to relax — then the
only non-strict invocation in the repo is the temporary CI line used
while the tree is unrepaired, carrying a dated TODO and a tracked
issue to flip it. The JSON summary always reports skip counts
prominently, and a quarterly hygiene review greps CI logs for
persistent SKIPs. The goal state is unambiguous: green means every
check ran and passed.

### Risk 3 — CI matrix bloat slows every PR

Four to five super-app jobs, each with its own checkout and install,
can push PR feedback past the patience threshold — especially the
`npm ci` duplication between build and unit-test jobs.

Mitigation: keep every job filtered on the same `superapp` paths so
docs-only and segment-only PRs skip the whole matrix; share
`actions/setup-node` and `setup-python` caches aggressively; keep the
pytest job install to a single `pip install pytest` (no heavy
dependencies); and record per-job p50 durations in the PR to prove the
matrix stays under about 5 minutes wall (jobs run in parallel, so wall
time is the max, not the sum). If install duplication ever
dominates, a later optimization can merge build+unit into one job
with two steps — but start split for clarity, since split jobs give
split failure signals, which is the point of a matrix.

### Risk 4 — JSON output becomes an unversioned API others depend on

The moment `--format=json` exists, someone will script against it
(dashboards, badges, bots), and any later field change breaks them
silently.

Mitigation: document the JSON as versioned from day one with a
`"schema": 1` top-level field, and state the compatibility policy in
the gate doc: additive changes are fine freely; renames or removals
bump `schema` and keep the old shape for one quarter behind a
`--format=json:1` alias. This is cheap insurance that costs one
integer and one paragraph.

### Risk 5 — Pre-push hook gets disabled or never installed

Git hooks live outside the repo's enforcement reach: contributors
must opt in (or run a setup script), and anyone finding the hook
slow will `--no-verify` once and then forever.

Mitigation: treat the hook as pure accelerator, never as
enforcement — CI remains the gate, so a disabled hook costs speed,
not safety. Keep the hook fast (fast subset only, timed budget,
documented), make setup one command, and have the hook's output
teach ("full check: python tools/check.py; this was the 20s
subset"). Measure adoption informally (ask in retro, don't phone
home); if nobody uses it, that's data that the subset is too slow
or the setup too fiddly — fix the cause, don't mandate the hook.

### Risk 6 — Fixture drift: tiny-repo fixtures stop resembling reality

As `App.jsx` evolves (lazy routes, extracted registries, new config
shape), the 30-line fixtures keep testing yesterday's format while
the real parse paths rot — green tests, broken checker.

Mitigation: two-part. First, every end-to-end case runs against
fixtures AND the suite's CI job also runs `check.py` against the
real tree (it already does — that's the `verify` job), so real-
format drift fails loudly in CI even if fixtures lag. Second, adopt
the rule that any PR changing a parsed format must update the
corresponding fixture in the same PR — enforced by reviewer
checklist, not tooling, since format changes are always deliberate
and visible in diff.

## 5. Rollout and next steps

### Rollout sequence

1. **PR 1 (Phase 0 + characterization):** tests directory,
   fixtures, characterization tests against the unmodified
   checker. Purely additive; cannot break anything; establishes
   the equivalence baseline reviewers will hold PR 2 to.
2. **PR 2 (Phase 1 + parts of Phase 2):** the modular refactor
   plus parser/invariant tests. Review focus: side-by-side
   old-vs-new output diff (empty except the sanctioned change)
   and the new CLI surface. CI's `verify` job starts using the
   refactored checker in non-strict mode (tree still unrepaired).
3. **PR 3 (Phase 2 remainder + Phase 3):** d5lang tests, end-to-end
   tests, CI matrix jobs (`tooling-tests` new, `unit-tests` slot
   coordinated with idea 1, `verify` JSON summary rendering).
   Branch-protection update filed as the ops companion step.
4. **PR 4 (Phase 4):** hooks, docs, CSS evolution path. After the
   tree repair lands, a final one-line PR flips `verify` to
   `--strict` and closes the tracked issue — the moment the gate
   reaches its goal state.

This sequencing keeps each PR's blast radius small and puts the
risk-reduction artifact (characterization tests) first, before any
production-checker line is touched. If tree repair lands mid-rollout,
PR 2's rehearsal step simply runs against the repaired tree early —
the plan is robust to either order.

### Success metrics

- **No tracebacks:** from PR 2 on, `check.py` on any tree state
  (including missing inputs) exits with structured output and a
  correct exit code; zero unhandled exceptions in CI logs.
- **No vacuous passes:** every check either ran or explicitly
  skips with a named reason; a coverage-style audit (mutate each
  parsed format, confirm loud FAIL not silent green) passes.
- **Suite health:** pytest tooling suite under 5s, green on
  main, required in branch protection; every new check added
  afterward ships with its fixture test (reviewer checklist).
- **CI clarity:** a seeded violation produces a step-summary
  failure naming the check and the fix within one screen of
  reading; contributor retro confirms failures are actionable
  without local reproduction spelunking.
- **Speed:** full `check.py` within 2x of today's wall time;
  matrix wall time under about 5 minutes p50; hook subset under 30s.

### Next steps after this enhancement

1. **Flip to `--strict`** once the tree is repaired (tracked
   issue) — the one-line change that completes the gate.
2. **Add ESLint as a JS syntax/style gate** in the matrix
   (replacing brace-counting's weakest half over time while
   keeping the bespoke invariants in `check.py`), following the
   gate-map pattern: local command, CI job, required status.
3. **Per-check ownership and alerting:** annotate slow or
   flaky-prone checks (the full-tree slug sweep) with timing in
   JSON output; consider a nightly full-sweep job plus a PR-time
   changed-files-scoped sweep once timing data justifies it.
4. **Checker-driven repair tooling:** the catalog generator the
   prior review calls for (rebuild `catalog.json` from segment
   dirs) should reuse this idea's context loading and shape
   validation — generator and checker sharing one schema
   definition so they cannot disagree.
5. **Trend dashboard (optional):** ship JSON summaries to a
   lightweight history (CI artifacts plus a simple chart) tracking
   check counts and durations; useful for spotting the slow
   creep of new checks and for justifying sweep optimizations.

### Relationship to the other worker-2 ideas

- **Idea 1 (Vitest suite):** the sibling gate — idea 1 owns
  `npm test`, this idea owns `check.py` plus `pytest tools/tests`
  plus the matrix they all plug into. The `unit-tests` matrix slot
  is co-owned: whoever lands second folds into the first's
  structure. The JS/Python testing-split doc is co-authored.
- **Idea 2 (resilience):** consumes the `verify` job's CSS
  class-coverage rule (new error styles must be defined) and
  contributes boundary-injected fixtures the checker must not
  choke on (new components directory covered by import-tracing
  checks).
- **Idea 4 (game-logic harness):** each extraction PR adds
  modules the checker's brace/export checks cover automatically,
  plus (where new invariants arise, e.g., every scoring helper
  has a test) new registered checks following this idea's
  pattern.
- **Idea 5 (Playwright + telemetry):** fills the `e2e-smoke`
  matrix slot this idea reserves; the JSON step-summary
  rendering built here is reused for Playwright's failure
  output. Telemetry's error-code taxonomy aligns with the
  checker's hint vocabulary where they overlap.

### Closing

A repository's gates are its immune system: they decide, on every
single change, what "healthy" means and whether the change qualifies.
Today d5 has one white blood cell — a 170-line script that faints at
the sight of a missing file and naps through everything it can't
parse. This enhancement turns it into a real immune system: isolated
checks that fail loud and skip honest, a test suite that lets the
checker itself evolve, and a CI matrix where every layer of the app —
build, units, consistency, tooling, E2E — gets its own fast, filtered,
required verdict with a human-actionable summary. The work is
unglamorous and almost entirely invisible when it succeeds — which is
exactly what infrastructure should be. Green should mean green, red
should say why, and adding the next check should be the easiest PR of
the week.
