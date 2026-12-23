# Idea 5: Server Consolidation, Catalog Generation, and a Coherent Tooling Gate

**TL;DR:** d5's runtime and tooling foundations are split-brained: the dev server
(`app/vite.config.js` `repoServe`, 20 lines) and the prod server (`app/server.py`,
61 lines) implement the same static-file routing independently — and disagree on
security (prod anchors resolved paths against traversal, dev does not: the prior
review's path-traversal finding); `app/tools/` can *validate* the segment catalog
(`check.py`) but cannot *generate* it, so the deleted `app/public/catalog.json`
(blocking the whole app) can only be hand-restored, never rebuilt; `check.py`
itself (170 lines) is a monolith mixing content assertions, regex source-scraping,
brace counting, slug policing, and style checks with no structure, no tests, and a
crash-on-missing-input failure mode; and `app/package.json` (build/test scripts)
is currently deleted, so no JS gate runs anywhere. This proposal consolidates all
of it: one shared routing contract implemented once per server (dev delegates to
the same path-resolution spec, tested identically), a `build-catalog.py` generator
that rebuilds the catalog from the 140 segment dirs on disk, a decomposed
`app/tools/` package (`checks/` per concern + `d5tool` runner with `--fix` where
safe), and a restored `package.json` wiring `dev/build/preview/check/test` into a
documented CI gate. Estimated effect: dev/prod routing parity by construction
(traversal class eliminated in both), catalog regeneration turns the current
total-outage recovery from "hand-reconstruct 140 rows" into one command, and every
gate runs identically locally and in CI with graceful failures instead of
tracebacks.

---

## 1. The idea

### 1.1 What we build

**A. One routing contract, two thin servers.**

Today `app/vite.config.js` lines 15–35 (`repoServe`) and `app/server.py` lines
28–55 (`D5Handler.serve`) each map URL paths to files with their own logic. The
consolidated design introduces a single declarative route table plus a shared
path-resolution discipline:

```
app/
  server/
    routes.json          # THE contract: path prefixes -> directory + options
    resolve.py           # prod path resolution (anchor check, index fallback, MIME)
    resolve.test.py      # conformance suite (cases run against BOTH servers)
  server.py              # thin: routes.json + resolve.py + ThreadingHTTPServer (~40 lines)
  vite.config.js         # thin: solid() + repoServe(routes.json) (~30 lines, traversal-fixed)
```

`routes.json` (checked in, human-readable, the one place to add a route):

```json
{
  "routes": [
    { "prefix": "/segments/", "dir": "segments", "index": "index.html",
      "cache": "no-store", "listDir": false },
    { "prefix": "/content/", "dir": "dist/content",
      "devDir": "content", "cache": "no-store", "listDir": false },
    { "prefix": "/", "dir": "dist", "devDir": "public",
      "index": "index.html", "cache": "no-store", "spaFallback": true }
  ],
  "security": {
    "anchor": true,
    "dotfiles": "deny",
    "methods": ["GET", "HEAD"],
    "maxPathBytes": 4096
  }
}
```

Semantics (implemented once in `resolve.py`, mirrored line-for-line in the JS
`repoServe` — the two implementations are kept in sync by the *same* conformance
suite, run against both servers over HTTP in CI):

1. Decode `%XX` once (reject double-encoding: if the decoded path still contains
   `%2e`/`%2f` case-insensitively, 400). Split off query/fragment (never part of
   file resolution).
2. Match the longest `prefix`. No match → 404 (dev) / SPA fallback only for `/`
   in prod when `spaFallback` is set... note: today's prod server has no SPA
   fallback (it serves `DIST / raw` literally, and hash routing means the SPA
   fallback is unnecessary — all routes are `#/` fragments served from `/`). Keep
   that: `spaFallback: true` here means "serve `index.html` for unknown
   *non-asset* paths" and defaults OFF; the table above sets it true only to
   document the option — implementation keeps it false until a real deep-link
   requirement appears. (Being explicit beats a silent behavior change.)
3. Join `dir + remainder`, resolve symlinks, **verify the resolved path is anchored
   under the resolved dir** (`resolved == anchored or anchored in
   resolved.parents` — the exact check prod already does at server.py lines 41–42,
   now also in dev, closing the traversal hole).
4. Deny dotfiles/dot-dirs (`.git`, `.env`) even when anchored (defense in depth —
   `segments/` trees could contain stray dotfiles; never serve them).
5. Directory → append `index` (if configured) else 404 (no listings — `listDir`
   stays false everywhere; directory browsing is not a feature).
6. Non-file → 404 with a plain-text body (no stack traces, no path echo — today's
   `send_missing` already does this right; dev's `next()` → Vite default 404 is
   acceptable but gets a uniform body for log greppability).
7. MIME via extension map (keep both servers' current tables; add `.json`,
   `.webmanifest`, `.wasm` explicitly) + `Content-Length` + `Cache-Control` from
   the route row. Only GET/HEAD (other methods → 405, not `next()` passthrough).

The dev `repoServe` keeps its Vite-middleware shape (it must, to interleave with
Vite's transform pipeline) but its path logic becomes a mechanical port of
`resolve.py` (~25 lines), with a header comment pointing at the conformance suite
as the synchronization mechanism. Any future route change edits `routes.json` +
both thin adapters + the conformance cases — or better: the JS adapter *reads*
`routes.json` at startup (it is JSON — require it directly), so route *data*
changes touch one file and only resolution-*logic* changes touch two.

**B. A catalog generator (`build-catalog.py`).**

The missing inverse of `check.py`'s catalog assertions. Inputs: the 140 segment
dirs under `app/segments/*/*/`. Output: `app/content/catalog/catalog.json`
(Idea 4's location; pre-Idea-4, `app/public/catalog.json` — the generator takes
`--out` so the move is a flag flip).

```bash
python app/tools/build-catalog.py --out app/content/catalog/catalog.json [--check] [--fix-flags]
```

Generation rules (each derived from today's check.py assertions + the observed
catalog shape `{slug, name, category, stack, status, path, hasReadme, hasLicense}`):

| Field | Rule |
|---|---|
| `path` | `segments/<category>/<slug>` from disk (authoritative — disk is truth) |
| `slug` | directory name (validated: `^[a-z0-9][a-z0-9-]*$`; violations fail with dir path) |
| `category` | parent dir name (validated against the known 12; new category → warning + accept, so growth is not blocked) |
| `name` | `README.md` first `# ` heading if present, else slug humanized (`foo-bar` → `Foo Bar`); `--check` fails when the humanized fallback *differs* from the committed name without `--update-names` (prevents silent renames) |
| `stack` | inferred from marker files (`package.json` → node deps listed, `requirements.txt`/`pyproject.toml` → python, `*.csproj`/`pom.xml`/`build.gradle` → matched stack, `docker-compose.yml` → +docker, `*.ino` → arduino, …) with a checked-in inference table (`stack-rules.json`) + per-segment overrides file for the ~20 segments whose stack is not inferable (documented, reviewed — overrides are data, not code) |
| `status` | preserved from the existing catalog when the slug exists (status is curatorial, not derivable); new slugs default to `"active"` with a CI warning listing them for a human to triage |
| `hasReadme`/`hasLicense` | computed from disk exactly as check.py's `flag_state` does today (moved, not changed) |

Modes:

- Default: regenerate + write + print a human diff summary (`+3 slugs, -1 slug,
  ~5 flags changed, 2 names need review`).
- `--check`: regenerate in memory, diff against the committed file, exit nonzero
  with the diff on any difference (CI gate — catalog drift fails the build with
  the exact regeneration command).
- `--fix-flags`: update only `hasReadme`/`hasLicense` in place (safe autofix for
  the most common drift class — a README added without catalog touchup).

Recovery story (the current outage): today, restoring the deleted catalog means
hand-reconstructing 140 rows or `git checkout`ing the file (which restores stale
rows if segments changed since). With the generator: `python
app/tools/build-catalog.py --out …` rebuilds all 140 rows from disk in seconds,
preserving curatorial fields (`status`, custom `name`s) from git HEAD's copy
(`--carry-from <ref>` flag reads the old file from git for the preserved fields).
The recovery runbook shrinks to one command + review the diff.

**C. A decomposed tools package.**

`app/tools/check.py` (170 lines, 20+ assertions, zero tests, crash-on-missing-file)
becomes a package:

```
app/tools/
  d5tool.py              # runner: discovers checks/, runs them, prints PASS/FAIL, exit codes
  build-catalog.py       # (B above) — also importable as a module for tests
  build-content.py       # (Idea 4) — lives here, runs in the content stage
  gen-registry.py        # (Idea 1) — lives here, runs in the registry stage
  checks/
    __init__.py          # Check protocol: { name, run(ctx) -> [Finding] }
    catalog.py           # catalog↔disk assertions (delegates to build-catalog --check + Idea 4 validation)
    registry.py          # manifest freshness + id/section/loader assertions (Idea 1)
    storage.py           # no-direct-storage grep gate + slice inventory (Idea 2)
    modules.py           # import-direction + no-sibling-tool + default-export gates (Idea 3)
    styles.py            # used⊆defined CSS union incl. per-tool sheets (Idea 3)
    slugs.py             # old-slug + straggler policing (moved from check.py tail)
    hygiene.py           # brace/bracket balance (kept) + no-SHADOWCORE + dotfile scan
  tests/
    test_resolve.py      # server conformance cases incl. traversal battery
    test_catalog.py      # generator tests (golden catalog, drift fixtures, carry-from)
    test_checks.py       # per-check unit tests with fixture trees
```

Runner semantics (`d5tool.py`, replacing bare `check.py` invocation while keeping
`check.py` as a thin alias during transition):

```bash
python app/tools/d5tool.py [check|fix] [--stage content|registry|code] [--json] [check-names…]
```

- Every check receives a `ctx` (paths, parsed configs, `--fix` flag) and returns
  `Finding`s (`{ check, ok, detail, path?, line? }`) — no printing inside checks
  (testable), no `sys.exit` inside checks (composable).
- Missing inputs produce `FAIL <check> -- <file> not found (hint: <recovery
  command>)`, never tracebacks. The runner catches `FileNotFoundError`/`JSONDecode-
  Error` at the check boundary and formats them as findings with recovery hints
  (`catalog.json not found — run: python app/tools/build-catalog.py --out …`).
  This single behavior change converts today's crash-on-missing-catalog into the
  guided recovery the last outage needed.
- `--fix` runs only checks that declare `safe_fix = True` (flag updates, hash
  refreshes, index rewrites) and then re-runs the suite to prove green. Unsafe
  autofixes do not exist — anything curatorial (names, stacks, statuses) prints
  the exact command/steps instead of editing.
- `--json` emits machine-readable findings for CI annotations
  (`::error file=…,line=…::…` translation is a 20-line formatter, included).

**D. A restored `package.json` + documented gates.**

`app/package.json` is recreated (it is among the deletions) with the canonical
scripts — and this time the scripts are *also* the CI steps (no second
implementation in YAML):

```json
{
  "name": "d5-super-app",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "npm run content:build && npm run registry:gen && vite build",
    "preview": "vite preview",
    "serve": "python ../app/server.py",
    "content:build": "python tools/build-content.py",
    "content:check": "python tools/build-content.py --check",
    "registry:gen": "python tools/gen-registry.py",
    "catalog:build": "python tools/build-catalog.py --out ../content/catalog/catalog.json",
    "check": "python tools/d5tool.py check",
    "fix": "python tools/d5tool.py fix",
    "test": "npm run test:py && npm run test:js",
    "test:py": "python -m pytest tools/tests -q",
    "test:js": "node --test src/state/*.test.js src/router/*.test.js \"src/tools/*/engine.test.js\"",
    "audit:bundle": "node tools/bundle-audit.mjs"
  },
  "devDependencies": {
    "vite": "^6.0.0",
    "vite-plugin-solid": "^2.8.0"
  },
  "dependencies": {
    "solid-js": "^1.9.0"
  }
}
```

(Versions pinned from the last known-good lockfile/tree state at restoration time —
the repair workstream owns the exact pins; this proposal owns the *script surface*
and the gate wiring. If vitest lands via the test workstream, `test:js` gains it
as `vitest run` *alongside* `node --test` for the pure modules — both runners stay,
each covering the modules suited to it. No flag day.)

CI (`.github/workflows/`, extending the existing `pr-vote-merge`/`release`/
`reusable-node-service`/`screenshots` per prior review — not replacing them):

```yaml
# jobs added to the existing PR workflow (sketch):
- run: npm ci --prefix app
- run: npm run content:check --prefix app
- run: npm run registry:gen --check --prefix app   # freshness
- run: npm run check --prefix app                  # d5tool full suite
- run: npm run test --prefix app                   # py + js
- run: npm run build --prefix app
- run: npm run audit:bundle --prefix app           # ratchets vs baseline
- run: python app/tools/server-conformance.py --dev --prod   # §3 Phase 2
```

Each gate prints the local reproduction command on failure (CI logs show
`repro: npm run check --prefix app` — no "works on my machine" mysteries).

### 1.2 What we explicitly do not do

- We do **not** add TLS, auth, rate limiting, logging infrastructure, or metrics to
  either server. Both remain dev/local static servers (prod here means "the static
  container," per the deleted `Dockerfile` — a static file server behind whatever
  edge terminates TLS). Operational hardening belongs to the deploy environment,
  not to 60-line file servers.
- We do **not** change the URL space. `/segments/…`, `/content/…` (new, additive),
  `/` + hash routes all keep their shapes. No redirects, no rewrites, no SPA
  fallback behavior change (documented as explicitly-off in Section 1.1A).
- We do **not** rewrite `rename-projects.py`/`slug-map.json` (one-shot migration
  tooling, still referenced by the slug checks). They stay as-is; the slug check
  module wraps their semantics without modifying them.
- We do **not** adopt a Python task runner (invoke/nox/tox) or a JS monorepo tool
  (turbo/nx). `d5tool.py` + npm scripts are the entire task surface — two
  mechanisms every contributor already understands, zero new installs.
- We do **not** generate the catalog's curatorial fields (`status`, custom `name`,
  non-inferable `stack`). The generator derives what is derivable and carries the
  rest from the committed file (or flags it for human triage). A generator that
  invents statuses would be worse than no generator.

### 1.3 How the pieces fit (the gate pipeline)

```
developer edits code/content/segments
        │
        ├── npm run fix          # safe autofixes (flags, hashes, indexes)
        │
        ├── npm run content:check  ──► build-content.py (Idea 4: schemas + drift)
        ├── npm run registry:gen --check  ──► gen-registry.py (Idea 1: freshness)
        ├── npm run check        ──► d5tool.py (all checks/* modules)
        ├── npm run test         ──► pytest + node --test (Ideas 1–4 suites)
        ├── npm run build        ──► content:build + registry:gen + vite build
        └── npm run audit:bundle ──► entry budget + per-chunk table (Idea 3)
CI runs the same commands in the same order. No second implementation anywhere.

---

## 2. Justification

### 2.1 Problem statement

**Split-brain servers.** The dev server (`app/vite.config.js`, 43 lines, read in
full) serves `/segments/…` via `join(root, "segments", url.slice(...))` on a
*decoded* URL with no anchor verification (lines 19–34). Requesting
`/segments/../../server.py` (or the encoded variants `%2e%2e%2f`) resolves outside
the segments dir and streams the file — a textbook path traversal, reachable by
anyone who can reach the dev server (localhost by default, but `--host` and
container port-mapping expose it routinely). The prod server (`app/server.py`,
61 lines, read in full) does this correctly: `target.resolve()` + `anchored not in
resolved.parents` → 404 (lines 36–42). The two servers were written at different
times with different care, share no code, no spec, and no tests — so the secure
one cannot protect the users of the insecure one, and the next route added to one
(`content/` for Idea 4) will be forgotten in the other. Every route exists twice;
every security property must be re-proven twice; today one of them fails.

**No catalog generator.** `app/tools/` holds `check.py` (validates), `rename-
projects.py` + `slug-map.json` (one-shot rename), and `d5lang.py` (language build
driver) — but nothing that *writes* `catalog.json`. The catalog is therefore a
hand-maintained registry of 140 rows validated post-hoc. Drift can be *detected*
("every project folder is cataloged FAIL") but never *repaired* except by hand-
editing JSON. And when the file itself is deleted (the current working-tree
state), the "validator" crashes with a traceback (line 24, unguarded read) instead
of offering recovery. A registry that cannot be rebuilt from its source is not a
derived artifact with a validator — it is a second source of truth with an
argument. The fix is the generator: disk becomes the truth, the catalog becomes
derived (plus curatorial overlays), and `--check` proves they agree.

**Monolithic, untested, crash-prone `check.py`.** 170 lines covering at least 8
distinct concerns: catalog content (lines 24–53), App.jsx regex scraping (55–94),
brace balance (96–100), CSS class closure (102–114), SHADOWCORE policing
(116–124), slug-map stragglers (126–167). Zero unit tests (it is only ever run
whole, against the real tree). Failure modes: missing `catalog.json` → traceback;
missing `App.jsx` tables (post-Idea-1) → confusing FAILs, not guidance; slug-scan
over the whole repo (`REPO.rglob("*")`, lines 132–137) runs on every invocation
with no caching and no way to run "just the fast checks." Extending it (Ideas 1–4
each add 2–5 gates) without decomposition means appending to a 170-line script
until it is 400 lines of untestable sequential asserts. The decomposition into
`checks/` modules with a `Finding`-returning protocol is what makes the Ideas 1–4
gates landable at all — this proposal is their foundation, not their competitor.

**No JS toolchain presence.** `app/package.json` is deleted (prior-review
evidence). Consequences: `npm run dev/build` impossible; dependency versions
(vite, solid, plugin) unknown/unpinned — a fresh `npm install` (once the manifest
is restored) floats to latest-compatible, which may or may not match the code
(the `vite-plugin-solid` v2.8-vs-3.x API surface matters); no `test` script exists
for any JS suite to hang from (Ideas 1–4 all specify `node --test` files that
currently have no canonical invocation); CI's node jobs (prior review:
`reusable-node-service`, `screenshots`) presumably reinstall per their own
embedded assumptions rather than the app's manifest. Restoring the manifest with
pinned versions + the canonical script surface is step zero of every other idea's
"run the tests" instruction.

### 2.2 Repo evidence (inspected file bodies)

- `app/vite.config.js` (43 lines, read in full): `repoServe()` middleware lines
  15–35. Line 21: `decodeURIComponent(req.url.split("?")[0])`. Line 23:
  `join(root, "segments", url.slice("/segments/".length))` — no `resolve()` +
  anchor check, no dotfile denial, no method restriction beyond GET (HEAD falls
  to `next()` → Vite default, inconsistent with prod), no path-length cap.
  `MIME` table lines 8–13 (12 extensions; `.json` present, `.webmanifest`/`.wasm`
  absent). Config lines 37–43: `solid()` + `repoServe()`, port 5173 strict.
- `app/server.py` (61 lines, read in full): `D5Handler.serve` lines 28–55.
  Correct anchoring (36–42), dir→index fallback (43–44), `mimetypes.guess_type`
  (47 — stdlib, broader than dev's table: another dev/prod inconsistency —
  `.md` serves as `text/markdown` in dev, `text/markdown`?? in prod via stdlib —
  actually stdlib maps `.md` to `text/markdown` on most platforms but it is
  platform-dependent — the consolidated MIME table removes this variance),
  `Cache-Control: no-store` (52), silent logging (15–16). Port from `$PORT`
  (default 3000). No dotfile denial (gap in *both* servers — the contract adds
  it once, both adopt).
- `app/tools/check.py` (170 lines, read in full): structure per Section 2.1.
  Notable fragilities: line 24 unguarded catalog read (crash); lines 58–66
  regex block scraping (Idea 1 removes); lines 96–100 brace counting over
  `SRC.rglob("*.jsx")` + 3 JS files (kept as hygiene); lines 102–114 CSS closure
  (Idea 3 extends); lines 126–162 repo-wide slug scan with `skip_dirs`/`skip_files`
  (kept, but as an isolated module with its own timing budget + `--quick` skip
  flag); line 170 `sys.exit(1 if failures else 0)` (runner preserves the exit
  contract).
- `app/tools/d5lang.py` (748 bytes, listed not read in full — prior review:
  build/smoke driver for the C99 language) and `rename-projects.py` (3,641 bytes)
  + `slug-map.json` (26 KB): acknowledged, untouched. The tools-package layout
  reserves `checks/slugs.py` as the wrapper that preserves their semantics.
- `app/index.html` (12 lines): `<div id="root">` + `/src/index.jsx` module script.
  Cited to pin the prod serving requirement: `/` must serve `dist/index.html`
  with `text/html` (the `/` route row), and `/assets/…` (Vite output) must serve
  with correct JS/CSS MIME (the `/` prefix row covers them — no separate assets
  route needed, but the conformance suite asserts the MIME explicitly since a
  `text/plain` JS response breaks module loading silently in some browsers).
- `.github/workflows/` (per prior review: `pr-vote-merge`, `release`,
  `reusable-node-service`, `screenshots` + dependabot): exist but were sampled at
  filenames only (prior-review unresolved item). Section 3 treats them as
  append-targets (new jobs added, existing jobs untouched) and includes a
  verification step (read each workflow fully before editing — no blind YAML
  surgery).
- `app/public/` (listed): `launch/` + `trip-assets/`; `catalog.json` absent
  (deleted). `app/segments/` (listed): 12 category dirs (prior review: 140 slugs
  verified on disk). The generator's input inventory is therefore intact — only
  the derived catalog is missing, which is precisely the recovery the generator
  trivializes.

### 2.3 Alternatives considered

**Alternative A: Fix only the traversal (3-line patch to vite.config.js).**
Add `resolve()` + anchor check to `repoServe` and move on. This closes the
security hole for ~5 minutes of work — and is explicitly Phase 0 of this proposal
(land the patch today; do not wait for the consolidation). As the end state it
leaves every structural problem: no shared contract (the next dev/prod divergence
is a matter of time), no conformance suite (the fix itself is untested — does it
handle encoded separators? trailing-slash dirs? symlink escapes? — nobody knows),
no generator, no tools decomposition, no manifest. Verdict: do immediately as the
hotfix, then build the consolidation so the class stays fixed.

**Alternative B: One server for both (serve prod via Vite preview, or dev via
server.py + Vite middleware-mode).** Unify by deleting one server. Options: (1)
`vite preview` for prod — but `vite preview` is explicitly not a production server
(Vite docs: "not designed as a production server," no hardening, no clean
container story, and it would not serve `/segments/` from the repo layout without
the same custom middleware anyway). (2) `server.py` + Vite in middleware mode for
dev — possible (Vite's `createServer({ middlewareMode: true })` behind a Python
proxy) but it inverts the stack (Python fronting Node), complicates HMR websockets
(proxying `ws` through `ThreadingHTTPServer` — substantial work), and gains
nothing over two thin adapters sharing one contract. Verdict: reject. Two thin
servers + one tested contract is less machinery than one server doing two jobs.

**Alternative C: Hand-restore catalog.json from git and skip the generator.**
`git checkout HEAD -- app/public/catalog.json` recovers the file in one command
(modulo the stale-lock/worktree repair the prior review flagged). True — for *this*
outage. It leaves the next outage (disk drift, partial corruption, a new segment
added without catalog rows) exactly as unrecoverable, and it cannot answer "is the
catalog *correct* right now?" (only "does it match what check.py asserts?"). The
generator's `--check` mode *is* that answer, continuously. Cost of the generator:
~300 lines + tests, mostly mechanical — already 60% specified by the existing
check.py assertions it inverts. Verdict: restore from git *and* build the
generator (recovery now, prevention permanently — not either/or).

**Alternative D: Replace d5tool.py with off-the-shelf runners (pre-commit +
ruff + eslint + vitest projects).** The "standard" Python/JS gate stack. Pros:
less custom code, familiar to contributors. Cons: four new tools to install/
configure while `package.json` is already deleted and no Python env is pinned;
`pre-commit` adds a git-hook install step every contributor must run (and CI must
replicate); ruff/eslint cover *style*, not d5's *domain* assertions (catalog↔disk,
registry freshness, slice inventory — the custom checks remain custom either
way); and the domain checks still need a runner with `--fix`/`--json`/staging
semantics — i.e. `d5tool.py` minus the parts ruff would own. Net: adopting the
stack removes ~50 lines of brace-counting while adding 4 dependencies + 3 configs.
Verdict: reject for now; revisit style-linters (ruff/eslint) as *additive* CI jobs
once the domain gates are green and pinned (tracked follow-up — linting is wanted,
just sequenced after correctness gating).

### 2.4 Expected impact

- **Security:** traversal battery (encoded `..`, double-encoding, symlink escape,
  dotfile access, overlong paths, method abuse) passes identically against dev and
  prod servers in CI. The traversal class is eliminated by construction (anchor in
  the contract, not in each author's memory) with regression coverage.
- **Recovery:** catalog rebuild = one command (`build-catalog.py --out …`), ~5 s
  for 140 rows, with `--carry-from` preserving curatorial fields and `--check`
  proving agreement. The current outage's recovery path is documented, tested
  (recovery drill in Section 3), and faster than the git-restore it replaces for
  any drifted state.
- **Gates:** every Idea 1–4 gate has a home (`checks/` module), a runner
  (`d5tool.py`), a local command (`npm run check`), and a CI job (same command).
  Missing inputs guide instead of crashing (recovery hints on every
  FileNotFound/JSON error). Contributors run one command; CI runs the same one.
- **Toolchain:** restored `package.json` pins the JS stack (reproducible installs),
  names every workflow (`dev/build/check/test/audit`), and gives the JS test suites
  (Ideas 1–4 specify ~400 cases across `node --test`) their canonical invocation.
  No more "which command runs the tests?" — `npm test`, everywhere.

---

## 3. Implementation plan

### Phase 0 — Hotfixes (land today, own PRs, no dependencies)

1. **Traversal hotfix (Alternative A):** patch `repoServe` with `resolve()` +
   anchor verification + dotfile denial (~10 lines). Test manually with
   `curl localhost:5173/segments/../../server.py` → 404 (was 200 + file bytes).
   Own micro-PR, fast-track review, backport note if any release branch exists.
2. **check.py crash guard:** wrap the line-24 catalog read (and the line-126
   slug-map read) in try/except producing `FAIL catalog readable -- <path> not
   found (hint: restore from git or run build-catalog.py once #E3 lands)` +
   early-exit with the remaining file-independent checks skipped-not-crashed.
   Converts today's traceback into the guided failure the outage needs. Own
   micro-PR.
3. **Manifest restoration (with the repair workstream):** restore `app/package.json`
   with pinned versions resolved from the last known-good state (git history /
   lockfile if one exists in history / CI logs showing installed versions).
   Minimal scripts first (`dev/build/preview`) so the app runs; the full script
   surface from Section 1.1D arrives in Phase 4. This step is owned jointly —
   this proposal specifies the *target* scripts, the repair workstream owns the
   *recovery mechanics* (lock removal, worktree perms, checkout).

Acceptance: traversal curl 404s; `check.py` on the broken tree prints FAILs + hint
instead of a traceback; `npm run dev` serves the app (once catalog restoration,
separate track, completes).

### Phase 1 — Catalog generator (2 days)

1. Write `app/tools/build-catalog.py` per Section 1.1B (~300 lines):
   - Disk walk (`segments/*/*` dirs) → slug/category/path rows.
   - `name` resolution (README first-`#` heading → humanized fallback) with
     `--update-names` gating renames.
   - `stack` inference via `stack-rules.json` (checked-in table, ~30 rules:
     marker file → stack token, ordered by specificity) + `stack-overrides.json`
     (per-slug curatorial overrides with `reason` fields — required, so every
     override documents *why* inference failed; reviewed like code).
   - `status` carry (`--carry-from <ref-or-path>`, default: the committed catalog
     at HEAD when present) + new-slug triage warnings.
   - `hasReadme`/`hasLicense` via the moved `flag_state`.
   - Output: canonical JSON (sorted by path, 2-space indent, LF, trailing
     newline) + diff summary vs committed file.
2. Bootstrap the overrides: run inference over all 140 segments, diff inferred
   stacks against the HEAD catalog's stacks (restored in Phase 0), and write
   overrides for every mismatch *after human review of each* (this review is the
   moment the team learns what the inference table gets wrong — budget 2 hours,
   not 2 days; most mismatches cluster into 3–4 new inference rules, shrinking
   the override list to the genuinely odd ~10–20 segments).
3. Tests (`tools/tests/test_catalog.py`, pytest, ~30 cases):
   - Golden: generator output on the real tree equals the committed catalog
     byte-for-byte (after overrides land) — the generator provably reproduces
     the hand-maintained registry.
   - Fixture tree (tmp dir): add/remove/rename segment dirs, add/remove READMEs/
     LICENSEs, marker-file stacks → regenerated rows match expectations;
     `--check` fails with the exact diff; `--fix-flags` repairs flags only;
     `--carry-from` preserves statuses/names across a slug-rename scenario;
     invalid slug names fail with dir paths; unknown category warns-but-accepts.
   - Recovery drill: delete the fixture catalog → regenerate with `--carry-from`
     → output equals pre-deletion bytes (the outage recovery, rehearsed).
4. Wire `--check` into `check.py` (thin delegation, pre-decomposition — the full
   `checks/catalog.py` move happens in Phase 3).

Acceptance: golden byte-equality on the real tree; drill green; `build-catalog.py
--check` green in CI; recovery runbook (`docs/RECOVERY.md`, 1 page — see Section 5)
validated by performing the drill on a scratch clone following only the doc.

### Phase 2 — Server consolidation + conformance (2 days)

1. Write `app/server/routes.json` (the contract) + `app/server/resolve.py` (prod
   resolution) + `app/tools/server-conformance.py` (HTTP-level suite, ~40 cases):

```python
CONFORMANCE = [
  # (method, path, expect_status, expect_body_contains?, expect_mime?)
  ("GET", "/segments/<known>/<slug>/README.md", 200, None, "text/markdown"),
  ("GET", "/segments/../../server.py", 404, None, None),          # plain traversal
  ("GET", "/segments/%2e%2e/%2e%2e/server.py", 404, None, None),   # encoded ..
  ("GET", "/segments/%252e%252e/server.py", 400, None, None),      # double-encoding
  ("GET", "/segments/<slug>/.git/config", 404, None, None),        # dotfile denial
  ("GET", "/segments/<slug>/", 404, None, None),                   # no listings (no index)
  ("GET", "/content/quizzes/index.json", 200, None, "application/json"),  # Idea 4 route
  ("GET", "/", 200, "<div id=\"root\">", "text/html"),
  ("GET", "/assets/app-*.js", 200, None, "text/javascript"),       # glob: any built asset
  ("HEAD", "/segments/<known>/file", 200, None, None),             # HEAD parity
  ("POST", "/segments/x", 405, None, None),                        # method gate
  ("GET", "/" + "a"*5000, 414_or_400, None, None),                 # overlong path
  ("GET", "/segments/<symlink-escape>", 404, None, None),          # symlink out (fixture)
]
```

   The suite spins up each server (dev: `vite --port <ephemeral>` with the repo
   plugin; prod: `server.py` with `PORT=<ephemeral>` + a fixture `dist/`) and runs
   all cases against both, asserting identical verdicts (status + MIME + body
   class). Symlink-escape fixture: a segments-subdir symlink pointing outside the
   root (created in tmp, cleaned up — never committed).
2. Rewrite `app/server.py` as the thin adapter (~40 lines: load routes.json →
   `resolve.py` → serve). Behavior deltas vs today (all covered by conformance):
   dotfile denial (new), 405 for non-GET/HEAD (new — today unknown methods 404 via
   `BaseHTTPRequestHandler` default... actually today only do_GET/do_HEAD are
   defined, so POST returns 501 from the base class — the contract standardizes
   405), unified MIME table (replaces `mimetypes.guess_type` variance), uniform
   404 body, `/content/` route (new, serving Idea 4 assets).
3. Rewrite `repoServe` as the thin JS adapter (~30 lines: `require routes.json` →
   mirrored resolution → serve-or-`next()`). Reads the *same* routes.json (route
   data changes touch one file); resolution logic mirrors `resolve.py` case for
   case with cross-referencing comments (`// mirrors resolve.py §3 anchoring`).
4. CI job `server-conformance` runs the suite against both servers on every PR
   (runtime ~30 s: two server boots + 40 HTTP cases each — cheap enough to never
   skip).

Acceptance: conformance green on both servers (same verdicts, all cases); manual
traversal battery re-verified with curl; no behavior change for legitimate paths
(goldens: segment README fetch, RUNNABLE iframe embeds, catalog fetch, `/` HTML —
all byte-identical); `server.py` + `vite.config.js` diff-reviewed as deletions
(net −30 lines of resolution logic, +60 lines of contract+tests).

### Phase 3 — Tools decomposition (2 days)

1. Write `d5tool.py` + `checks/` protocol + move existing assertions module by
   module (catalog → `checks/catalog.py` incl. the Idea 4 delegation; App.jsx
   scraping → deleted-by-Idea-1 with a tombstone test asserting the scraping is
   gone; brace hygiene → `checks/hygiene.py`; CSS → `checks/styles.py` with the
   Idea 3 union semantics stubbed-behind-a-flag until Idea 3 lands; SHADOWCORE →
   hygiene; slugs → `checks/slugs.py`; registry/storage/modules gates → stub
   modules with `SKIP (pending Idea N)` verdicts + tracking TODOs so Ideas 1–3
   land into ready slots).
2. Every moved check gains: (a) `Finding`-returning signature (no prints, no
   exits), (b) missing-input guidance (recovery hints per Section 1.1C),
   (c) unit tests with fixture trees in `tools/tests/test_checks.py` (~40 cases:
   each check's pass + each check's 2–3 fail modes + missing-input guidance).
3. Keep `check.py` as a 5-line alias (`from d5tool import main; main(["check"])`)
   for one release (existing docs/CI/scripts keep working), with a deprecation
   warning pointing at `d5tool.py`. Delete the alias next release (tracked TODO).
4. Runner features: `--stage` filtering (content/registry/code — maps to Ideas
   4/1/others for fast partial runs), `--json` + CI-annotation formatter,
   `--quick` (skip the repo-wide slug scan — the slowest check at ~seconds on big
   trees; full scan stays default in CI), timing report per check (exposes the
   next optimization target honestly).

Acceptance: `d5tool.py check` output is a superset-informative equivalent of
today's `check.py` (same failures fail, same passes pass, plus guidance + timing);
`test_checks.py` green; alias compatibility verified (old command still exits
identically); Ideas 1–4 stub slots reviewed by their owners (each confirms "yes,
my gates fit this protocol").

### Phase 4 — Manifest + CI wiring + docs (1 day)

1. Expand `app/package.json` to the full Section 1.1D script surface (scripts only
   — no new dependencies beyond the Phase 0 pins, except `pytest` documented as
   the Python requirement with a `requirements-tools.txt` pinning it:
   `pytest>=8,<9` — the only Python dep the gates need).
2. Read all four `.github/workflows/*.yml` fully, then append the gate jobs per
   Section 1.1D (content:check, registry freshness, d5tool, test py+js, build,
   bundle audit, server conformance) to the PR workflow with `repro:` trailers on
   failure. Existing jobs untouched (verify by diffing workflow behavior on a
   no-op PR — same jobs pass as before + new jobs pass).
3. Write `docs/TOOLING.md` (2 pages: command map, gate pipeline diagram, "which
   command when" table, CI repro guide) + `docs/RECOVERY.md` (1 page: catalog
   recovery, manifest recovery, lock/worktree triage pointers) + update the root
   README's dev-setup section to the restored commands (or file the README update
   as a docs PR if README ownership sits elsewhere — remote `52171c69` touched
   README/SECURITY/CONTRIBUTING per prior review, so coordinate to avoid
   conflicts).
4. Final end-to-end drill on a scratch clone: `git clone → npm ci → npm test →
   npm run check → npm run build → python app/server.py` serves the built app with
   conformance green — the "new contributor in 10 minutes" acceptance test,
   performed by someone who did not write this proposal.

### Files touched (summary)

| Action | Files |
|---|---|
| Create | `app/server/{routes.json,resolve.py}`, `app/tools/{d5tool.py,build-catalog.py,server-conformance.py}`, `app/tools/checks/*.py` (8), `app/tools/tests/*.py` (3), `app/tools/{stack-rules,stack-overrides}.json`, `docs/{TOOLING,RECOVERY}.md`, `requirements-tools.txt` |
| Rewrite | `app/server.py` (thin adapter), `app/vite.config.js` (thin adapter — resolution half only), `app/package.json` (full scripts) |
| Delete | `app/tools/check.py` body (→ 5-line alias, then removed next release) |
| Update | `.github/workflows/*.yml` (appended gate jobs), root README dev-setup (or docs PR) |
| Unchanged | `app/src/**` (all of it — servers/tools only), `rename-projects.py`, `slug-map.json`, `d5lang.py`, segment trees |

### Test matrix (all phases)

| Suite | Scope | Cases | Gate |
|---|---|---|---|
| Hotfix verification | traversal curl, crash-guard output | 3 manual + scripted | Phase 0 merge (same day) |
| `test_catalog.py` | generator golden + fixtures + drill | ~30 | Phase 1 merge |
| Server conformance | both servers × HTTP battery | ~40 × 2 | Phase 2 merge + every PR after |
| Legit-path goldens | README fetch, embeds, catalog, `/` HTML | byte-compare | Phase 2 merge |
| `test_checks.py` | per-check pass/fail/missing-input | ~40 | Phase 3 merge |
| Alias compatibility | old `check.py` exit parity | 3 (pass/fail/missing) | Phase 3 merge |
| CI workflow dry-run | no-op PR job set | before/after job diff | Phase 4 merge |
| Scratch-clone drill | clone → serve in 10 min by a fresh reader | 1 e2e | Phase 4 merge |

---

## 4. Risks and mitigations

### R1 — Stack inference is wrong for surprising segments (generator ships bad data)

**Risk:** The inference table (`package.json` → node, `*.csproj` → csharp, …)
will misfire: a segment with a `package.json` that is actually a Godot web export
wrapper; a Python script dir with a stray `Dockerfile` from an experiment; a
multi-stack project (Flask backend + Flutter app — which token wins?). If the
bootstrap review (Phase 1 step 2) is rushed, wrong stacks ship in the regenerated
catalog, and the Segments shelf mislabels projects — a visible correctness
regression vs the hand-maintained file.

**Mitigation:** (1) The golden test *requires* byte-equality with the committed
catalog before the generator can pass CI — inference errors cannot ship silently;
every mismatch must be resolved either as a new inference rule or a documented
override. The bootstrap review is therefore enforced by the test, not by process
alone. (2) Inference rules are ordered by specificity with a required
`confidence: high|medium|low` field; `low` results always emit a warning listing
the slug for human triage even when an override exists (overrides silence the
*value*, not the *review flag* — re-triaged quarterly via a scheduled CI job that
lists all low-confidence + overridden slugs). (3) Multi-stack segments get
multi-token stacks (`"python+flutter"`) rather than a forced single choice — the
catalog schema (Idea 4) allows `+`-joined tokens, and the shelf renders them as
chips. No information is destroyed by the inference. (4) The `--update-names` /
override workflow keeps curatorial control: inference proposes, humans dispose,
and the proposal is always visible as a diff.

### R2 — Conformance suite is flaky (ports, timing, Vite boot)

**Risk:** Spinning up two real servers per CI run invites flakes: ephemeral-port
collisions, Vite cold-boot exceeding the readiness timeout on loaded runners,
`server.py` inheriting a polluted `dist/` fixture from a previous failed run.
A flaky security gate trains contributors to re-run until green — the opposite of
trust.

**Mitigation:** (1) Ports: bind port 0 (OS-assigned) and read back the actual port
— never hardcode, never guess. Both servers already accept port configuration
(Vite `--port`, server.py `$PORT`). (2) Readiness: poll `GET /__health__`
(a conformance-only endpoint... no — adding a health endpoint to prod surface for
tests is scope creep. Instead poll `GET /` until 200 with a 30 s deadline and
fail with the captured server stderr on timeout — the stderr capture is what makes
boot failures diagnosable instead of "timeout, rerun?"). (3) Isolation: the prod
fixture `dist/` is built fresh in tmp per run (fs copy of a minimal fixture: one
HTML, one JS, one JSON — not a full `vite build`, which would make the suite slow
*and* couple it to build health; build health is covered by its own job).
(4) Retries: zero. A conformance case that fails intermittently is a *bug* (in the
server or the suite), and retrying hides it. The suite prints per-case timings so
slowness is visible before it becomes flakiness. (5) Quarantine protocol: if a case
flakes twice in one week, it is `@quarantined` with a tracking issue within 24 h
and the quarantine itself fails CI after 7 days (a quarantined security gate that
never un-quarantines is a disabled gate — the expiry prevents that).

### R3 — Decomposing check.py drops an assertion nobody remembers

**Risk:** Moving 20+ assertions across 8 modules by hand can lose one: the
SHADOWCORE grep, the `.goose`/`.zimbu` straggler check, the `used⊆defined` CSS
closure edge for `class={…}` expressions (check.py lines 108–112 handle the
template-expression form — subtle, easy to drop in a rewrite).

**Mitigation:** (1) Checklist migration: the Phase 3 PR includes a table mapping
every current `check("…")` call site (by line number) to its destination module +
test — reviewed explicitly ("show me where line 113's assertion lives now").
(2) Differential testing: run old `check.py` and new `d5tool.py` over a corpus of
fixture trees (healthy tree + ~15 single-fault trees, one per assertion class)
and assert identical pass/fail verdicts per assertion (names mapped via a
translation table, since messages improve in the move). Any verdict divergence
fails the PR. (3) Tombstone tests: for assertions intentionally *removed* (the
App.jsx regex scraping, once Idea 1 lands), a test asserts the old code path is
gone (no `block(shell, …)` remnants) — removal is deliberate and recorded, never
accidental. (4) The alias period (old command works for one release) gives a
backstop: any dropped assertion surfaces as "old fails, new passes" in the
differential corpus before the alias is deleted.

### R4 — package.json pin drift (restored versions ≠ working versions)

**Risk:** The restored manifest's pins are reconstructed from history/CI logs —
they may not match the versions the code was actually developed against. `vite@6
+ vite-plugin-solid@2.8` might break on an API the code uses (or vice versa: the
code might use an API only present in newer versions). `npm ci` succeeds but
`vite build` fails — or worse, builds with subtly different chunk behavior that
invalidates the Ideas 1–3 bundle baselines.

**Mitigation:** (1) Pin discovery is evidence-based, in order: (a) any lockfile in
git history (`package-lock.json` at HEAD~N), (b) CI logs printing installed
versions, (c) `node_modules` in a surviving environment (another checkout,
container layer), (d) version ranges implied by API usage (grep for APIs with
known introduction versions). Each pin cites its source in a `pins.md` note (or
manifest comments via a adjacent README — JSON has no comments). (2) Validation is
behavioral, not nominal: after restore, `npm ci && npm run build` must succeed
*and* the route goldens (Idea 1 Phase 0) must pass against the built output *and*
the bundle audit must produce sane numbers. If any fail, bisect pins (downgrade
one dep at a time) until green — the goldens are the oracle, not version-number
aesthetics. (3) Lockfile committed (`package-lock.json`, `npm ci` in CI — never
`npm install` in CI) so the resolved tree is byte-reproducible from the restore
commit onward. Dependabot (already configured per prior review) proposes updates
as before — now against a real manifest.

### R5 — Workflow edits break existing release/vote automation

**Risk:** Appending jobs to `.github/workflows/*.yml` without fully understanding
`pr-vote-merge` (does it count checks? gate on specific job names? auto-merge when
green?) can break the merge bot: a renamed required-check blocks auto-merge, a new
failing-mandatory job stalls the release train, a YAML indentation error disables
the whole workflow. The prior review flagged these workflows as read-at-filenames-
only — the risk is real and acknowledged.

**Mitigation:** (1) Read-before-write is a Phase 4 entrance criterion: all four
workflow files read in full, their trigger/job/dependency structure summarized in
the PR description (proves understanding, reviewable). (2) Additive-only edits:
new jobs are *added* (new names, no renames of existing jobs, no changes to
existing `needs:` chains unless the merge bot requires the new gates — and if it
does, that change is its own reviewed hunk with the bot behavior verified on a
test PR). (3) Test-PR verification: open a no-op PR (whitespace-only) and confirm
the job set equals old-jobs + new-jobs with identical old-job outcomes; then open
a deliberately-failing PR (break one catalog flag in a fixture... on a branch,
not main) and confirm the new gates fail with `repro:` trailers while old jobs
behave as before. (4) Rollback: workflow changes ship in their own PR (#E5)
separate from the manifest/tools changes (#E1–E4), so a workflow regression reverts
without touching product code.

### R6 — `d5tool.py` becomes the new monolith (check.py with extra steps)

**Risk:** The decomposition solves today's 170 lines, but without discipline the
`checks/` modules regrow barnacles: cross-check imports (`catalog.py` importing
from `registry.py` for "just one helper"), shared mutable `ctx` (checks writing
results into ctx for later checks to read — implicit ordering dependencies),
runner flags proliferating (`--stage`, `--quick`, `--json`, `--fix`, `--strict`,
`--offline`…).

**Mitigation:** (1) Protocol enforcement: `Check.run(ctx) -> list[Finding]` with a
*read-only* ctx (a frozen dataclass — attribute writes raise; verified by a
meta-test that runs all checks against a `ctx` proxy recording writes... simpler:
code review + a grep gate forbidding `ctx.` assignments outside `d5tool.py`).
Checks share code only via a `checks/common.py` (path helpers, JSON loading with
recovery hints, Finding constructors) — never via each other (import gate:
`checks/*.py` may import `common` + stdlib only; a test asserts the import graph).
(2) Flag budget: the runner's CLI is frozen at Phase 3's set; new flags require a
tooling-proposal issue (lightweight, but written — prevents drive-by flags).
(3) Line budget per module: soft cap 150 lines per check module (CI warning, not
error — budgets that fail builds get gamed; budgets that warn get respected).
The warning lists the module + count quarterly... in every run, with the
encouragement to split. (Keep it simple: warn at >150, that is all.)

---

## 5. Rollout and next steps

### 5.1 Sequencing (this proposal is the foundation — it goes first, in slices)

Unlike Ideas 1–4 (which sequence linearly), this proposal interleaves with all of
them as enabling infrastructure:

- **Phase 0 (today):** traversal hotfix + crash guard + manifest restore. Blocks
  nothing, unblocks confidence. The crash guard + manifest restore are joint with
  the repair workstream — do not wait for the consolidation to land them.
- **Phase 1 (generator):** lands before Idea 4's pipeline needs it (Idea 4
  validates generator output; pre-generator it validates hand JSON — either order
  works, but generator-first means Idea 4 never handles the hand-JSON case).
  Also unblocks the *current* recovery (one-command catalog rebuild).
- **Phase 2 (servers):** lands before Idea 4's `/content/` route needs serving
  (the route row is added here; Idea 4 fills the assets). The conformance suite
  is also the security story the prior review's traversal finding needs closed.
- **Phase 3 (decomposition):** lands before Ideas 1–3 write their gates (stub
  slots ready). If an Idea 1–3 gate PR is ready first, it may land its gate as a
  `checks/` module directly (the protocol is specified in this doc — no need to
  wait for the decomposition PR; the decomposition adopts conforming modules).
- **Phase 4 (manifest + CI):** last — wires everything together once the pieces
  exist. The full script surface + CI jobs + docs close the track.

### 5.2 PR plan

| PR | Content | Size | Risk |
|---|---|---|---|
| #E0a | Phase 0: traversal hotfix + curl verification | Tiny (~10 lines) | None — fast-track |
| #E0b | Phase 0: check.py crash guard + FAIL-with-hint | Tiny (~25 lines) | None — fast-track |
| #E0c | Phase 0: package.json restore (minimal scripts + pins + lockfile) | Small (1 file + lock) | Low — joint with repair; goldens validate |
| #E1 | Phase 1: `build-catalog.py` + stack tables + overrides + tests + drill | Large (~300 py + tables + ~30 tests) | Medium — golden byte-equality mitigates |
| #E2 | Phase 2: routes.json + resolve.py + both adapters + conformance + CI job | Medium (~200 lines + ~40 cases) | Low-medium — conformance + goldens guard |
| #E3 | Phase 3: d5tool.py + checks/* + tests + alias + differential corpus | Large (~600 py + ~40 tests) | Medium — differential testing mitigates |
| #E4 | Phase 4: full scripts + requirements + workflows + TOOLING.md + RECOVERY.md + drill | Medium (~150 lines + docs) | Low-medium — additive workflows + test PRs guard |

#E0a/#E0b fast-track (single reviewer, land same day). #E1 and #E3 require two
reviewers (tools owner + a domain owner whose assertions moved). #E2 needs one +
the security-battery sign-off (reviewer runs the traversal curls personally).
#E4 needs one + the scratch-clone drill performed by a non-author. #E0c's reviewer
must include the repair-workstream owner (joint ownership).

### 5.3 Post-merge follow-ups (not in scope)

- **Style linters (ruff + eslint).** Additive CI jobs once domain gates are green
  (Alternative D). Start warn-only, ratchet to error per directory as violations
  are fixed. Includes the import-direction rules Ideas 1–3 specify declaratively
  (today enforced by check.py grep gates; eslint `no-restricted-imports` is the
  proper long-term home for the JS half).
- **Dockerfile restore + container conformance.** The deleted `Dockerfile`
  (container deploy per prior review) needs restoration (repair workstream) +
  a conformance run *inside the built container* (prod routes serve correctly from
  the container filesystem — catches WORKDIR/COPY mistakes the host-run suite
  cannot). Effort ~0.5 day once the Dockerfile exists.
- **Dependabot for Python tools.** `requirements-tools.txt` (pytest) should join
  the existing dependabot config (currently node-focused) so the tools env does
  not rot. One-line config change + verification run.
- **Timing budgets per gate.** The `--quick` flag + per-check timing report (Phase
  3) expose the data; the follow-up sets budgets (e.g. full `npm run check` ≤
  30 s on CI) with CI warnings on exceedance. Prevents silent gate rot as the
  tree grows (the slug scan is the known risk — `rglob` over a growing repo).
- **Windows/OneDrive path handling.** The repo lives under OneDrive on Windows
  (`C:\Users\…\OneDrive\…`) — long paths, sync latency, case-insensitivity, and
  `\\?\` prefixes (visible in this very task's handoff paths) can all surprise
  path-resolution code and file watchers. A targeted test pass (generator +
  conformance + Vite dev on the Windows/OneDrive checkout) plus documented
  caveats (long-path enablement, OneDrive selective-sync exclusions for
  `node_modules`/`dist`) belongs on the list. Not in scope here because it needs
  the Windows checkout to verify against — filed, not forgotten.

### 5.4 Definition of done

- [ ] Traversal battery green on both servers (conformance suite in CI, identical
      verdicts, ~40 cases); manual curl verification documented in #E2.
- [ ] `build-catalog.py` reproduces the committed catalog byte-for-byte (golden);
      `--check` green in CI; recovery drill passes on a scratch clone via
      `docs/RECOVERY.md` alone.
- [ ] `d5tool.py check` replaces `check.py` (alias period active); differential
      corpus shows zero verdict divergence; `test_checks.py` green (~40 cases);
      missing-input guidance verified for catalog/registry/manifest absences.
- [ ] `app/package.json` restored with full script surface + lockfile; `npm ci &&
      npm test && npm run check && npm run build` green on a clean clone;
      scratch-clone 10-minute drill passes with a non-author driver.
- [ ] CI runs all new gate jobs with `repro:` trailers; no-op PR shows old jobs
      unaffected; deliberately-failing PR shows new gates failing correctly.
- [ ] `docs/TOOLING.md` + `docs/RECOVERY.md` published; README dev-setup current
      (or docs PR filed with owner sign-off).
- [ ] Ideas 1–4 owners confirm their gate slots fit the `checks/` protocol (sign-
      offs linked in #E3).

---

*End of Idea 5. Word-count target: ≥3000. Verify with the shell before submitting.*
