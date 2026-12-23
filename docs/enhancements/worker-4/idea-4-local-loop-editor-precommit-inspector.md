# Idea 4: The Ten-Second Local Loop — Editor Defaults, Pre-Commit Hooks, and a Dev Inspector Overlay

**TL;DR:** d5's local development loop is slow, silent, and inconsistent:
there is no `.editorconfig`, Prettier, or ESLint config (verified absent),
no `.vscode/` recommendations, no pre-commit hooks — so formatting,
indentation, and import hygiene are per-author improvisation that surfaces
only as review noise or CI failures minutes later; the Vite dev server
(`app/vite.config.js`, 43 lines) is a bare `solid()` plugin plus the
`/segments/` middleware with no error overlay customization, no route
inspector, and no storage viewer, so debugging a tool means `console.log`
plus full-page reading of 53 KB mega-modules; and the only fast feedback
available is Vite HMR itself, with every project-specific invariant
(registry coverage, CSS subset, brace balance) gated behind a full
`check.py` run or a CI round-trip. This proposal builds the ten-second
local loop: committed editor defaults (EditorConfig + Prettier +
`eslint-plugin-solid`, zero-config for contributors), lightweight pre-commit
hooks (format-check + fast project checks on changed files, under 10
seconds), an HMR-safe dev inspector overlay (route/registry panel, storage
panel, catalog-health panel — dev-only, tree-shaken from production), and a
watch-mode fast check (`check --watch --changed`) that re-validates
project invariants on save. Estimated effect: formatting and mechanical
issues stop reaching review entirely; tool debugging gains X-ray vision
(current route params, live storage contents, catalog state) without
leaving the browser; and the full local gate suite runs in seconds on every
commit instead of minutes on every push.

---

## 1. The idea

### 1.1 One-paragraph statement

Make the local loop fast, automatic, and revealing: (1) commit editor
configuration so every contributor's editor agrees on indentation, line
endings, charset, and formatting (EditorConfig for the basics, Prettier for
JS/JSX/CSS/Markdown, ESLint with the Solid plugin for reactive-code
correctness) with VS Code recommended settings + extensions checked in;
(2) install pre-commit hooks on `npm run setup` (via a zero-dependency
`postinstall`-wired script, not a hooks framework) running format verification
and the fast subset of project checks scoped to changed files, with `--no-verify`
documented as the escape hatch and CI as the backstop; (3) ship a dev-only
inspector overlay toggled by a keyboard shortcut, showing the live route +
registry resolution, localStorage contents (decoded envelopes per the
storage contract), catalog health, and gate shortcuts (run `check.py`,
re-run `doctor` probe) — all reading live app state, never mocks; (4) add
watch-mode fast checks so saving a file re-validates the project invariants
that file can break, printing file:line diagnostics in the terminal within
seconds. The design principle: no human should ever wait on, or manually
perform, a check a machine can do in under ten seconds.

### 1.2 What "done" looks like

A contributor clones, runs `npm run setup` (Idea 1), and their editor —
VS Code with the recommended extensions, or anything honoring EditorConfig —
immediately formats like everyone else's: same indent, same quotes, same
line width. They edit `Games.jsx`, hit save, and within two seconds the
terminal shows the scoped fast checks (brace balance for that file, CSS
subset for classes used, registry integrity if `App.jsx` changed). They
commit; the hook re-verifies formatting + fast checks on the staged set in
under ten seconds and either passes silently or prints file:line fixes.
They open the dev server, press the inspector shortcut, and see: current
hash route with parsed params, the resolved tool row (id, section, module,
view), every localStorage key with decoded JSON values, catalog status
(count, fetch error if any), and buttons linking to the exact handbook
pages (Idea 3) for what they see. They break a registry invariant
deliberately; the overlay's registry panel turns red naming the uncovered
id before they even open the terminal. Nothing in this loop requires CI,
and nothing in it ships to production (the overlay compiles out of
`npm run build` — verified by a build-content test).

Concretely, "done" means:

1. `.editorconfig`, Prettier config + ignore file, ESLint flat config with
   `eslint-plugin-solid`, and `.vscode/{settings,extensions}.json` exist;
   `npm run format` (write) and `npm run format:check` (verify) work.
2. The full existing tree is format-clean on landing day (one formatting
   PR, `--ignore-unknown` hygiene, reviewed as whitespace-only), so the
   hooks start green and every later diff is meaningful.
3. Pre-commit hook installed by setup: `format:check` + fast checks on
   changed files, < 10 s typical, skippable via `--no-verify`, with a
   `doctor` probe (`hooks-installed`) diagnosing missing hooks.
4. Dev inspector overlay: shortcut-toggled, four panels (route/registry,
   storage, catalog, gates), dev-only (compile-time flag +
   `import.meta.env.DEV` gating), zero production bytes (build assertion).
5. `check --watch` mode (or `npm run check:watch`): file watcher running
   affected fast checks on save with ms-level reporting.
6. Documented in `CONTRIBUTING.md` (Idea 1) + `handbook/debug-shell.md`
   (Idea 3): what runs when (save → watch, commit → hook, push → CI),
   what each layer owns, and how to bypass each layer safely.

### 1.3 Scope and non-goals

In scope: editor configs, formatter + linter choice and config, the
formatting big-bang PR, pre-commit hooks + installer, the dev inspector
overlay, watch-mode fast checks, and the layering documentation.

Explicitly out of scope: CI gate design (worker-2 Idea 3 owns CI; this
idea's hooks are the local prequel and must agree with CI's verdicts, but
the required-check matrix lives there); `check.py`'s internal refactor
(worker-2 Idea 3 — this idea consumes its fast/slow check split and file
scoping, and specifies the interface it needs if that refactor hasn't
landed: `--only`, `--changed`, `--format`); content refactors the linter
may flag (fixing 60 tools' reactive patterns is follow-up work tracked per
finding, not part of landing the linter — the linter lands with a
grandfathered baseline); and production observability (worker-2 Idea 5's
telemetry covers shipped behavior; the inspector is dev-only by design).

### 1.4 The core insight

Feedback latency shapes code quality more than any checklist: a formatting
nit caught in 2 seconds by a hook is fixed cheerfully; the same nit caught
in 8 minutes by CI is resented; caught in review the next day, it poisons
the review. d5 currently delivers *all* project-specific feedback at CI
latency or review latency, with zero at save/commit latency — the exact
inversion of what makes contributors productive. The inspector extends the
same principle to debugging: every minute spent re-deriving "which route am
I on, what storage does this tool see, did the catalog load" from
`console.log` archaeology is a minute the overlay answers at a glance. Fast
loops don't just save time; they change behavior — contributors experiment
more, verify more, and fear the gates less when the gates answer in
seconds on their own machine.

---

## 2. Justification

### 2.1 The problem, concretely

**Problem 1 — no shared editor reality.** Verified absent from the tree:
`.editorconfig`, any Prettier config, any ESLint config, `.vscode/`. The
consequences are visible in the sources: `app/src/*.jsx` files mix
indentation widths and quote habits; `Games.jsx` leans on inline styles
while `styles.css` stays 98 lines; line endings are CRLF in some files
(rendered through the read tool as CRLF) with no declared policy. Every
multi-author file becomes a formatting negotiation, every PR diff carries
whitespace noise, and reviewers cannot distinguish "changed logic" from
"my editor reflowed this". The cost is diffuse but constant: formatting
discussions in review, `git blame` pollution, and newcomers guessing the
house style from whichever file they opened first.

**Problem 2 — nothing runs before push.** The repo has no pre-commit or
pre-push hooks (no `.husky/`, no `lefthook.yml`, no `pre-commit` config,
no `lint-staged` — nothing to even conflict with). The only automated
feedback is `check.py` (manual run) and CI (push latency, Ubuntu-only,
`shell: bash` per `ci.yml` line 21 — a Windows contributor cannot even
reproduce some CI steps locally). A contributor who forgets a `SECTIONS`
entry, uses an undefined CSS class, or unbalances a brace discovers it
minutes after pushing — the slowest possible loop for the most mechanical
possible issues. Worker-2 Idea 3 makes CI's verdicts better; this idea
moves the fast subset of those verdicts to commit time.

**Problem 3 — the dev server is bare.** `app/vite.config.js` (43 lines)
configures `solid()`, the `repoServe` middleware, and `strictPort: 5173`
— nothing else. No overlay customization, no dev-only instrumentation, no
route debugging. The shell's own error surfaces are minimal: `ensureCatalog`
in `App.jsx` lines 16–23 prints one banner for all catalog failures, and
route mismatches fail silently (unknown `#/tool/<id>` renders whatever the
fallback is — discoverable only by reading the router). Debugging a tool
today means: add `console.log`s, reload, squint at a 53 KB module, repeat.
For state bugs (storage envelopes, quiz progress, catalog shape) the
contributor must hand-decode `localStorage` in DevTools — the keys use
three conventions (`d5:`, raw `d5_*`, `d5stream_`), so even finding the
right key is work.

**Problem 4 — `check.py` is all-or-nothing.** Today's checker runs every
check over the whole tree (including the full-repo old-slug scan across
`REPO.rglob("*")`, lines 132–162 — the slowest check by far) with no
`--only`, `--changed`, or `--watch` flags. There is no fast subset a hook
or watcher can call: even a one-line CSS change pays for the repo-wide slug
scan. This is why no one runs the gate on save — it was never shaped for
that. (Worker-2 Idea 3's modularization creates the seam; Section 3 of this
document specifies the exact CLI surface the local loop needs from it, and
a fallback shim if it lands later.)

**Problem 5 — production/debug ambiguity.** Any instrumentation added
ad hoc (debug routes, `?debug` params, console tables) risks shipping to
users unless the dev-only boundary is structural. Today there is no
established pattern for dev-only code in the shell — no `import.meta.env.DEV`
usage to copy, no build-content assertion. The inspector must establish that
pattern, not just be one more unguarded debug affordance.

### 2.2 Who pays this cost

**Every contributor, every day** pays the formatting tax (Problem 1) and
the push-latency tax (Problem 2) — small per incident, enormous in
aggregate. **Tool authors debugging state/route/catalog issues** pay
Problem 3's archaeology time precisely when they are stuck and frustrated.
**Reviewers** pay in whitespace-noise diffs and mechanical fixup rounds.
**The CI system** pays in wasted runs: pushes that fail on formatting or
registry coverage consume Ubuntu runners for verdicts a 2-second local hook
would have delivered. And **Windows contributors** pay a platform premium on
all of it, since CI's bash steps are not locally reproducible.

### 2.3 Repo evidence index

| # | File | Lines / fact | What it proves |
|---|------|--------------|----------------|
| E1 | `.editorconfig`, `.prettierrc*`, `.eslintrc*`, `.vscode/` | all absent | No shared editor reality |
| E2 | `.husky/`, `lefthook.yml`, `.pre-commit-config.yaml` | all absent | No hooks of any kind |
| E3 | `app/vite.config.js` | 43 lines, `solid()` + middleware only | Bare dev server, no instrumentation |
| E4 | `app/src/App.jsx` | 16–23 catalog banner; silent route fallback | Minimal debug surfaces |
| E5 | `app/tools/check.py` | 132–162 full-repo scan, no flags | No fast subset; all-or-nothing gate |
| E6 | `app/tools/check.py` | 96–114 per-file checks exist but unscoped | Fast checks exist logically, not invocably |
| E7 | `app/src/tools/Games.jsx` | 53 KB mega-module | Debug target too large to read cold |
| E8 | `app/src/store.js`, `App.jsx:168-169`, `Stream.jsx` | 3 storage conventions | Storage debugging needs a decoder |
| E9 | `.github/workflows/ci.yml` | line 21 `shell: bash`, Ubuntu runners | CI not locally reproducible on Windows |
| E10 | `app/src/` | no `import.meta.env.DEV` usage | No dev-only code pattern established |
| E11 | `app/src/styles.css` | CRLF endings, 98 lines | No line-ending/charset policy declared |
| E12 | `docs/SHELL.md` | 66–67 cleanup note | Reactive correctness is prose, not linted |

### 2.4 Alternatives considered

**A. "Format-on-save in each contributor's editor, uncommitted."**
Zero repo changes, pure convention. Rejected: conventions without committed
config drift immediately (my Prettier 2 vs your Prettier 3 reformat each
other's lines), cannot be verified in CI, and leave newcomers guessing.
Committed config + CI verification is the only stable equilibrium — this is
settled practice, not innovation.

**B. "Husky + lint-staged (the standard JS stack)."** The obvious off-the-shelf
choice. Rejected in favor of a lighter approach for three d5-specific
reasons: (1) hook frameworks add `node_modules` weight and version churn for
what is ultimately two shell invocations; (2) d5's hooks must also run Python
(`check.py` fast subset) and work pre-install (hooks installed by `npm run
setup`, but `doctor` must diagnose them without Node present — a plain
`.git/hooks` script + a `doctor` probe does this, a framework hides it);
(3) Windows + PowerShell hook ergonomics are historically the flaky edge of
every framework. The proposal: plain git hooks (small checked-in scripts
installed by setup into `.git/hooks/`, plus `core.hooksPath` alternative
documented) invoking `npm run` scripts. Boring, inspectable, debuggable.

**C. "React-DevTools-style external inspector."** Rely on Solid DevTools
browser extension instead of building an overlay. Partially adopted, not
substituted: Solid DevTools is excellent for reactivity graphs and is
recommended in the handbook, but it cannot show d5-specific state (registry
resolution for `#/tool/<id>`, storage-envelope decoding per d5's three
conventions, catalog health, gate shortcuts). The overlay shows *project*
state; DevTools shows *framework* state. They compose; neither replaces the
other. The overlay is also deliberately small (four read-only panels, no
component tree) to avoid re-implementing the extension.

**D. "Put the fast checks in the Vite plugin (in-browser overlay)."**
Run project invariants inside `vite.config.js` and surface via Vite's error
overlay. Rejected: it couples the checker to the dev server lifecycle (no
checks without `vite dev`), duplicates the Python checker's logic in JS
(two implementations of registry coverage will disagree), and slows server
startup. The chosen split keeps `check.py` (Python) as the single
implementation with a watch mode, and the overlay as a *reader* of app
state — each tool does what its runtime is good at.

**E. "Skip the big-bang formatting PR; format incrementally."**
Format only touched lines going forward (`--staged`-scoped formatting).
Rejected: perpetual mixed-style tree, `git blame` ambiguity forever ("is
this line unformatted because it's old or because the hook failed?"), and
CI's `format:check` cannot pass on a partially formatted tree without an
allowlist that rots. The big-bang PR is one reviewed whitespace-only commit
(plus `.git-blame-ignore-revs`), after which every diff is meaningful and
the check is binary. This is the standard migration and the only one that
converges.

---

## 3. Implementation plan

### Phase 0 — Configs + big-bang format (2 days, no dependencies)

Land the configuration files (all new, all at repo root unless noted):

- `.editorconfig`: `charset = utf-8`, `end_of_line = lf` (declare LF; the
  tree's CRLF files convert in the format PR — EditorConfig + Prettier +
  `.gitattributes` update together end the mixed-endings era),
  `indent_style = space`, `indent_size = 2` for `*.{js,jsx,json,css,md,yml}`,
  `indent_size = 4` for `*.py`, `trim_trailing_whitespace = true`,
  `insert_final_newline = true`.
- `.prettierrc.json` (+ `.prettierignore`): quote style decided by sampling
  the tree (the config records the majority habit, minimizing the big-bang
  diff), `printWidth: 100`, `endOfLine: lf`;
  include `*.md` (prose wrap: `proseWrap: preserve` — never reflow
  hand-written prose) and `*.css`.
- `eslint.config.js` (flat config, in `app/`): `eslint:recommended` +
  `eslint-plugin-solid` recommended rules (the ones that catch real
  Solid footguns: useless `createEffect` deps, impure render paths —
  start with recommended, tune after one week of signal), plus a
  `no-restricted-syntax` rule against new `localStorage.*` direct uses
  outside the storage module (ratchet toward worker-1 Idea 2; grandfather
  existing call sites with file-level disables that the unification
  workstream burns down).
- `.vscode/settings.json` (format-on-save with Prettier as default for
  the workspace's languages, `editor rulers` at print width, file
  associations) + `.vscode/extensions.json` (recommend Prettier, ESLint,
  Solid, Python, EditorConfig extensions — recommendations only, never
  forced).
- `.git-blame-ignore-revs` seeded in the format PR.

Then the format PR: run `prettier --write` across the covered globs,
review the diff as whitespace-only (CI asserts `git diff -w` is empty for
that commit — a neat self-check), merge off-hours, and immediately update
`CONTRIBUTING.md` (Idea 1) + the handbook (Idea 3) to say formatting is
settled law. `app/package.json` gains `format`, `format:check`, `lint`
scripts (coordinate with worker-1 Idea 5's script table — same file, one
combined review).

### Phase 1 — Pre-commit hook + installer (2 days)

Checked-in hook source `tools/githooks/pre-commit` (POSIX sh — works in
Git Bash on Windows, the project's Windows git default — plus a
`pre-commit.ps1` twin for native PowerShell users; setup installs the one
matching `git config core.hooksPath` reality, defaulting to `.git/hooks/`):

```
1. stash-none flow: run on staged content via `git stash push --keep-index`
   guard? NO — too magical. Instead: verify the working tree subset
   (documented limitation: `git commit -a`-style flows stay honest;
   partial staging + unstaged fixes may disagree — CI remains backstop).
2. prettier --check on staged JS/JSX/CSS/MD/JSON (fast: only staged paths).
3. eslint on staged JS/JSX (fast: only staged paths, --max-warnings 0).
4. python tools/check.py --changed <staged paths> --format=short
   (the fast subset: registry/imports/sections/CSS/braces scoped to what
   the staged set can affect; full-repo slug scan NEVER runs in the hook).
5. On failure: print file:line diagnostics + fix commands
   (`npm run format -- <file>`, the handbook link), exit 1.
   On success: silent (< 10 s budget; print elapsed ms when > 3 s so slowdowns
   are visible early).
```

Installer: `npm run setup` (Idea 1) copies the hook into place and
`doctor` gains probe `hooks-installed` (hook file exists + executable +
content hash matches checked-in source — detects hand-modified or missing
hooks with the fix `npm run setup -- --hooks-only`). The required CLI
surface on `check.py`: `--changed <paths...>`, `--only <check-id,...>`,
`--format short|json` — specify as an interface contract to worker-2
Idea 3; if that refactor hasn't landed, ship a minimal shim in this idea
(arg parsing + dispatch to extracted per-file functions — small, deleted
when the real refactor lands, tracked by issue).

Also: `pre-push` hook (same installer) running the *full* fast suite
(`format:check` whole tree + `check.py` full fast set, still excluding the
slow slug scan) — the last local net before CI latency. Budget < 60 s.

### Phase 2 — Dev inspector overlay (4–5 days)

New module `app/src/dev/Inspector.jsx` + `app/src/dev/panels.js`, mounted
from `app/src/index.jsx` behind `import.meta.env.DEV` (Vite replaces the
flag at build time; the production bundle contains zero inspector bytes —
asserted in Phase 3). Toggle: backtick-double-tap? No — explicit shortcut
`Ctrl+Shift+I` conflicts with DevTools; use `Alt+D` ("dev") + a tiny
floating button in dev mode only. Four read-mostly panels:

1. **Route panel.** Current `location.hash`, parsed segments, resolved
   registry row (tool id → title, section, module, view export, `PORTED` /
   `RUNNABLE` mapping if any), and the resolution verdict (green: exact
   match; red: unknown id with "nearest ids" suggestions via edit distance
   — the typo-driven blank page becomes a one-glance diagnosis).
2. **Storage panel.** All `localStorage` keys grouped by convention
   (`d5:*`, `d5_*`, `d5stream_*`, other), each value JSON-decoded and
   pretty-printed with envelope version highlighted (`{v: N}`), oversized
   values truncated with byte counts. Read-only v1 (a "clear tool keys"
   button is v2 — mutation needs the safety design worker-1 Idea 2 will
   bring).
3. **Catalog panel.** fetch status (loaded N entries / error string),
   current route's segment row if applicable, and the recovery hint
   (`npm run doctor`, probe id) when missing — same vocabulary as Idea 1.
4. **Gates panel.** One-click runners for the local gates that don't need
   a terminal context switch: "fast checks" (spawns nothing — instead shows
   the exact command + copies it to clipboard, since browsers can't run
   Python; honesty over magic), links to `handbook/debug-shell.md`
   sections, and `new-tool` command prefill for "scaffold a sibling"
   (Idea 2 tie-in).

Implementation rules: the overlay reads live signals/state only (no mock
data paths — a panel that can't read live state shows "unavailable: <reason>"
instead of inventing values); it never subscribes in ways that alter app
behavior (read-only signal reads, no writes except its own open/closed
state); styling reuses `styles.css` classes only (keeps the CSS-subset gate
green — the overlay itself is the style discipline's best-behaved citizen);
and it is HMR-safe (state in a module-level signal that survives hot
updates, overlay doesn't unmount on every save).

### Phase 3 — Watch mode + production-exclusion proof (2 days)

`python tools/check.py --watch` (stdlib `os.scandir` polling at ~300 ms —
no watchdog dependency per ADR-0004; document why polling: zero-dep,
correct on network drives/OneDrive, fast enough for this tree size):
on change, map paths → affected checks (`.jsx` → braces + CSS subset +
registry-if-`App.jsx`; `.css` → subset revalidation; `catalog.json` →
catalog checks), print `ok (3 checks, 41 ms)` or file:line failures,
never exit except on Ctrl-C. `npm run check:watch` wraps it.

Production-exclusion proof: a build test (extends worker-2 Idea 1's Vitest
suite or a small Node script in CI, whichever exists first) asserting the
built `dist/` assets contain none of the inspector markers
(`d5-inspector-root`, `Alt+D`, panel test-ids) — the dev-only boundary as
an executable guarantee, establishing the `import.meta.env.DEV` pattern
(Problem 5) with precedent + test for all future dev-only code.

### API and data shapes

Hook behavior contract: hooks print `d5 hook <name>: <verdict> (<ms>)` as
the last line always (parseable, greppable); failure output is
`path:line:col: <rule> <message>` per line (same shape as ESLint, so
editors parse it free); `--no-verify` bypass is allowed and logged
(hooks print a reminder that CI remains the backstop — no guilt, just
information). `check.py --changed` accepts path lists and prints only
checks affected by those paths plus a `skipped N checks (unaffected)` line
so contributors learn what the fast subset covers.

Inspector state shape (module signal): `{open: bool, tab: route|storage|
catalog|gates, pinned: bool}` persisted to `sessionStorage` (not
`localStorage` — inspector state must never leak into user-visible
persistence or confuse the storage panel's own inventory).

### Test plan summary

- Config tests: Prettier `--check` over the tree passes post-format-PR
  (CI asserts); ESLint recommended set passes on a synthetic fixture
  corpus (each enabled rule has a failing + passing fixture — documents
  what the linter actually enforces); EditorConfig compliance spot-check
  via `editorconfig-checker` in CI (or a 30-line Python equivalent to
  honor the zero-dep rule — decide in review, either is fine).
- Hook tests: fixture git repo (tmp dir) with staged violations →
  hook exits 1 naming the file:line; clean staging → exit 0 < 10 s
  (assert elapsed); `--changed` scoping test (touch one tool file → slug
  scan skipped, braces/CSS run).
- Overlay tests: component tests (per worker-2 Idea 1's harness) for each
  panel's render-against-fixture-state (route resolution incl. typo
  suggestions, storage grouping incl. malformed JSON values, catalog error
  hint); HMR-safety is manual (document the check: open overlay, save a
  tool file, overlay stays open); build-exclusion test asserts dist bytes
  lack inspector markers.
- Watch tests: spawn `--watch` on a fixture tree, touch a file, assert
  affected-check output within 5 s; kill, assert clean exit.
- Manual acceptance: full loop timing (save → watch verdict, commit →
  hook verdict) on Windows + Linux; inspector walkthrough against each of
  the five `debug-shell.md` failures (overlay must shorten each diagnosis
  vs terminal-only baseline).

---

## 4. Risks and mitigations

**R1 — The format PR conflicts with in-flight work.** A tree-wide reformat
collides with every open branch. Mitigation: announce a format window
(merge or rebase open PRs first — the tree currently has few enough open
branches that this is a day's coordination, not a project); land off-hours;
keep the commit purely mechanical (`git diff -w` empty, CI-enforced) so
rebases resolve trivially; seed `.git-blame-ignore-revs` in the same merge.

**R2 — Hooks slow down commits and get `--no-verify`ed into irrelevance.**
If the hook is slow or flaky, contributors bypass it permanently.
Mitigation: the < 10 s budget is a release blocker, not an aspiration
(measured in tests on the fixture repo and in CI on the real tree); the
hook never runs the slow slug scan; failures print fix commands, not just
verdicts; and `doctor`'s `hooks-installed` probe + a CI-side "hook would
have caught this" annotation (when CI fails on a hook-covered check, the
message says so) create social pressure to keep hooks installed.

**R3 — ESLint Solid rules are noisy on the existing tree.** Recommended
rules may flag dozens of pre-existing patterns, blocking the lint landing.
Mitigation: land the linter with a grandfathered baseline (file-level
disables for existing violations, each tagged `lint-grandfathered` +
tracking issue for the owning workstream); the `max-warnings 0` + hook
enforcement applies to *new* violations only (ESLint `--max-warnings` on
staged files). New code is clean from day one; old code burns down via
owned follow-ups, never via a flag-day rewrite.

**R4 — Inspector becomes a second app to maintain.** Feature requests
(edit storage! hot-patch routes! network inspector!) bloat the overlay.
Mitigation: v1 is read-only with a closed four-panel scope; the proposal
names v2 candidates explicitly as *rejected for v1* (mutation, network —
DevTools owns those); overlay code budget ~300 lines + tests, reviewed
against that budget. Any panel addition needs its own proposal citing
measured debugging time saved.

**R5 — `import.meta.env.DEV` boundary leaks.** Someone imports the
inspector unconditionally or gates on a runtime check the bundler can't
tree-shake. Mitigation: the build-exclusion test (Phase 3) fails the build
on any leaked marker — the boundary is executable, not conventional; the
mount site in `index.jsx` is the single allowed import (an ESLint
`no-restricted-imports` rule forbids importing `dev/*` from anywhere else);
document the pattern in `handbook/debug-shell.md` so the next dev-only
feature copies the guarded shape.

**R6 — Watch mode fights with Vite + OneDrive.** Polling watchers can wake
excessively on cloud-synced folders (this repo lives under OneDrive on the
author's machine), and two watchers (Vite HMR + check watch) double the
wakeups. Mitigation: poll at 300 ms with mtime-size short-circuit (cheap);
ignore `node_modules/`, `dist/`, `.git/` explicitly; document
`--watch --lazy` (validate on demand via Enter key) for constrained
machines; and default `check:watch` to off — it's opt-in via a second
terminal, never auto-started by `vite dev`.

**R7 — Interface dependency on worker-2 Idea 3.** The hooks and watcher
need `--changed/--only/--format` on `check.py`, owned by another
workstream on another schedule. Mitigation: Section 3 specifies the CLI
surface as a contract with a minimal fallback shim (arg parsing + dispatch,
~60 lines, deleted when the real refactor lands); coordinate the check-id
vocabulary early (one shared review of id names); either landing order
works — shim first then delete, or contract first then consume.

---

## 5. Rollout and next steps

**Week 1 — Configs + format PR + hook.** Land Phase 0 (configs, scripts,
format commit, blame-ignore) and Phase 1 (hook + installer + `doctor`
probe). Every contributor re-runs `npm run setup` to get hooks; announce
the format settlement prominently (the diffs get quieter starting now).

**Week 2 — Watch mode + overlay v1.** Land `--watch` and the inspector's
route + storage panels (the two highest-value debugging views). Handbook
`debug-shell.md` gains overlay walkthroughs for its first three failures.

**Week 3 — Overlay completion + exclusion proof.** Land catalog + gates
panels, the build-exclusion test, and the `dev/*` import restriction.
Run the manual acceptance matrix (loop timings, five-failure walkthrough).

**Next steps after rollout:**

1. Measure: median save-to-verdict and commit-to-verdict times (targets:
   < 2 s watch, < 10 s hook); CI failures on hook-covered checks (target:
   trending to zero — each one is a bypass to understand, not punish);
   inspector usage (opt-in anonymous toggle counts? or qualitative — ask
   tool authors quarterly what the overlay lacks).
2. Ratchet the linter: burn down `lint-grandfathered` disables per owning
   workstream (storage rule → Idea 2 of worker-1; reactive rules → tool
   owners); promote new Solid rules from warn to error once signal is
   clean for two weeks.
3. Extend the overlay deliberately: v2 candidates (storage mutation with
   undo, route prefill for `new-tool`, catalog diff viewer) each need a
   one-page proposal + measured need — no drive-by panels.
4. Feed Idea 5: the PR template's "hooks green?" checkbox references this
   idea; feed Idea 3: layering diagram (save/commit/push) lives in the
   handbook permanently.
5. Sunset check: one quarter out — is any formatting discussion still
   happening in review? (Should be zero.) Do contributors keep hooks
   installed? (Spot-check via `doctor` self-reports in pairing sessions.)
   Has the overlay caught a bug class worth a new fast check? (Promote
   overlay red-flags into `check.py` rules where they generalize.)

**Definition of success:** zero formatting or mechanical-fixup review
comments in the quarter after rollout; median local gate feedback under
ten seconds at commit time; every tool author can demonstrate diagnosing a
route/storage/catalog issue via the overlay faster than via terminal-only;
and the production bundle provably contains zero inspector bytes on every
build.
