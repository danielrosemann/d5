# Idea 1: Zero-to-Running Onboarding — One-Command Setup, Doctor Diagnostics, and a First-Day Contributor Path

**TL;DR:** A new contributor to d5 today faces a wall, not a door: the 258 KB
`README.MD` opens with stale German planning notes and merge instructions, the
only run instructions in the repo are the six lines in `docs/SHELL.md` ("Requires
Node.js 18+, `cd app`, `npm run dev`"), `app/package.json` is currently deleted
so that command fails immediately, there is no `CONTRIBUTING.md`, no pinned Node
version, no troubleshooting guide, and the first runtime error most newcomers
will ever see is the shell's cryptic "Segments failed to load (HTTP 404) — serve
via the dev server" from `app/src/App.jsx`. This proposal builds a deliberate
onboarding system: a one-command `setup` script that installs, verifies, and
bootstraps the dev environment; a `doctor` diagnostic command that checks every
prerequisite and prints fix commands instead of stack traces; pinned toolchains
(`.nvmrc`, `packageManager`, `.python-version`); a `CONTRIBUTING.md` plus a
guided first-task path (good-first-issue ladder, first-run checklist in the dev
server itself); and an optional devcontainer so that even a bare machine reaches
a green `doctor` in minutes. Estimated effect: time from `git clone` to a
rendered shell drops from "an evening of archaeology" to under fifteen minutes,
and every common failure mode gains a numbered diagnosis with a copy-paste fix
instead of a dead end.

---

## 1. The idea

### 1.1 One-paragraph statement

Build an onboarding system, not just onboarding docs: a `setup` entry point
(one command on Windows, macOS, and Linux) that installs dependencies, generates
or validates the segment catalog, and smoke-tests the dev server; a `doctor`
command that probes Node version, dependency state, required files
(`app/public/catalog.json`, `app/package.json`), port availability, and Python
availability, then reports each probe as PASS/FAIL/WARN with the exact command
that fixes it; pinned toolchain files so "works on my machine" becomes
reproducible; a rewritten contributor entry path (`CONTRIBUTING.md`,
first-day checklist, curated good-first tasks); and a devcontainer definition
for contributors who want zero local installation. The system treats every
onboarding failure as a bug with an owner, a probe, and a fix command — never
as folklore the newcomer must discover by asking in chat.

### 1.2 What "done" looks like

A contributor who has never seen d5 clones the repo and runs exactly one
command. Within minutes they see either a green checklist ending in the dev
server URL, or a red probe naming the precise problem ("Node 16 detected,
need >= 18: run `nvm use` / install from …") with a fix they can copy-paste.
Opening the app shows the shell with segments loading — not the "Segments
failed to load" banner. A `CONTRIBUTING.md` at the repo root tells them where
the code lives (`app/src/`, `app/segments/`, `app/tools/`), how to run the
gates (`npm test`, `python tools/check.py`), how to add a tool (pointing at
the scaffolding generator from Idea 2), and which issues are safe first tasks.
A VS Code user can alternatively click "Reopen in Container" and get the same
green state without installing Node at all. And when something breaks six
months later — a port conflict, a deleted catalog, a stale `node_modules` —
the same `doctor` command diagnoses it, because onboarding tooling is also
everyday repair tooling.

Concretely, "done" means:

1. `setup` entry points exist and are tested: `app/setup.ps1` (Windows),
   `app/setup.sh` (macOS/Linux), both thin wrappers over a shared Node or
   Python core so behavior cannot drift between platforms.
2. `npm run doctor` (and `python tools/doctor.py --check`) runs at least
   twelve probes covering toolchain, files, dependencies, ports, and
   catalog health, exits non-zero on any FAIL, and prints fix commands.
3. Toolchain pins exist: `.nvmrc`, `packageManager` in `app/package.json`,
   `.python-version` (or documented minimum), all referenced by `doctor`.
4. `CONTRIBUTING.md` exists at the repo root with environment setup,
   project map, gate commands, PR expectations, and a first-day checklist.
5. A devcontainer (`.devcontainer/devcontainer.json` + Dockerfile) builds
   and reaches green `doctor` in CI (a scheduled or labeled job).
6. The dev server's first-run experience degrades gracefully: when the
   catalog is missing, the shell shows a recovery hint naming `doctor`
   instead of (or in addition to) the current generic banner.
7. Onboarding is measured: `doctor` supports `--format=json` so CI and
   contributors can diff environment state, and a short "time to green"
   note is recorded for each supported platform.

### 1.3 Scope and non-goals

In scope: everything between `git clone` and "I can see the app and run the
gates" — scripts, pins, diagnostics, contributor docs, devcontainer, and the
missing-file UX in the shell that currently punishes newcomers first.

Explicitly out of scope: the catalog generator itself (worker-1 Idea 5 owns
`build-catalog.py`; `setup` will *call* it once it exists, and until then
validates the catalog's presence with a clear error), the CI gate matrix
(worker-2 Idea 3 owns CI; `doctor --format=json` only emits the data CI could
consume), per-tool module architecture (worker-1 Idea 3), and the tool
scaffolding wizard (this track's Idea 2 — `setup` links to it but does not
implement it). This idea also does not rewrite the 258 KB `README.MD` wholesale;
it adds a short "Start here" header pointing at `CONTRIBUTING.md` and leaves
the historical content for a dedicated docs pass (Idea 3).

### 1.4 The core insight

Onboarding failures are the most expensive bugs in a repository: they strike
exactly the people least equipped to diagnose them, they are invisible to
maintainers (whose machines already work), and each one costs a potential
contributor. d5's current state concentrates this cost: the run path depends
on files that are deleted (`app/package.json`, `app/public/catalog.json`),
the docs that describe the run path are six lines long, and the failure UX
assumes the reader already knows what "serve via the dev server" means. The
fix is not a longer README paragraph — it is executable onboarding: scripts
that do the work, probes that name the failure, and pins that remove the
version-guessing game. Documentation supports the system; the system does not
depend on the documentation being read.

---

## 2. Justification

### 2.1 The problem, concretely

Walk the newcomer path as it exists today, step by step, with evidence:

**Step 1 — the README wall.** `README.MD` is 258,487 bytes. Its first screen
is not a product description but working notes: "DO NOT DELETE ANY FEATURES
JUST MERGE THEM (or archive)", "alles in klare microservices", and a German
paragraph about merging years of experiments. The actual "Run the super app"
section exists further down, but a newcomer must scroll past planning debris
to find it, and nothing at the top says "start here". First impressions
matter: the README currently signals an unmaintained attic, not a project
that wants contributors.

**Step 2 — the six-line run guide.** `docs/SHELL.md` lines 46–62 are the
entire documented run path: "Requires Node.js 18+", `cd app`, `npm run dev`,
open `http://localhost:5173/`. There is no mention of which package manager,
no `npm install` step (implied but unstated — a classic newcomer trap: `npm
run dev` without `npm install` fails with `vite: not found` or similar),
no version pinning, no troubleshooting section, and no pointer to what to do
when — as right now — `app/package.json` does not exist at all. The prior
review verified the working tree has 262 unstaged deletions including
`app/package.json`, `app/public/catalog.json`, and `app/Dockerfile`. A
newcomer following the docs today gets `npm ERR! ENOENT: no such file or
directory, open '.../app/package.json'` — a dead end with no recovery hint.

**Step 3 — the cryptic first error.** Even with a healthy tree, the shell's
catalog fetch in `app/src/App.jsx` lines 16–23 fails with "Segments failed
to load (HTTP 404) — serve via the dev server" whenever the catalog is
missing or the app is opened the wrong way (e.g. `file://`, or `server.py`
without a build). That message is accurate for maintainers and useless for
newcomers: it does not say which file is missing, where it should be, or
what command restores it. The newcomer's first impression of the running app
is an error banner they cannot action.

**Step 4 — the missing contributor contract.** The tree has no
`CONTRIBUTING.md`, no `CODE_OF_CONDUCT.md`, no `SECURITY.md`, no
`CHANGELOG.md` (verified: a glob for all four at the repo root returned
nothing; the prior review notes these exist only on the unapplied remote
commit `52171c69`). There is no PR template (`.github/` contains only
`dependabot.yml` and `workflows/`), no issue templates, no documented gate
commands, no code-style statement, and no map of "which directory does
what" beyond scattered paragraphs. A newcomer who gets the app running still
does not know how to contribute correctly.

**Step 5 — the invisible toolchain.** Nothing pins the Node version: no
`.nvmrc`, no `volta`/`packageManager` field (no `package.json` at all right
now), no `.python-version`, no documented Python minimum even though
`app/tools/check.py` and `app/server.py` are load-bearing. `docs/SHELL.md`
says "Node.js 18+" but nothing enforces or verifies it; a contributor on
Node 16 gets inscrutable Vite plugin errors. There is no `.editorconfig`,
no Prettier/ESLint config, no `.vscode/` recommendations (verified absent),
so even indentation and formatter choice are per-contributor improvisation —
a paper cut that becomes real friction on the first multi-author file.

**Step 6 — no repair path.** When any of the above breaks, the repo offers no
diagnostic command. `app/tools/check.py` validates content consistency but
crashes with a traceback on the missing catalog (line 24 reads
`app/public/catalog.json` unguarded) and checks nothing about the
environment. CI (`.github/workflows/ci.yml`, 28 KB) runs gates on Ubuntu
but a Windows newcomer — the project's own primary platform, given the
PowerShell-flavored docs — cannot reproduce its environment locally.

### 2.2 Who pays this cost

Three groups pay, in increasing order of damage. **Drive-by contributors**
(open-source visitors, hackathon participants) bounce: every extra undocumented
step roughly halves conversion, and d5 currently demands archaeology before
the first green run. **Future maintainers** (including the author after a
six-month gap) pay re-onboarding tax every time: "which Node version did this
need? why is the catalog missing? what regenerates it?" **Reviewers** pay in
the form of PRs that fail CI for environment-shaped reasons (wrong Node,
missing install step, formatter churn) that a local `doctor` would have
caught before push. The common thread: the knowledge exists (in maintainers'
heads and in scattered docs) but is not executable, so it cannot be verified
and rots silently.

### 2.3 Repo evidence index

| # | File | Lines / fact | What it proves |
|---|------|--------------|----------------|
| E1 | `README.MD` | 258,487 bytes; opens with merge notes | No contributor entry point; history-as-wall |
| E2 | `docs/SHELL.md` | 46–62, run section | Six-line run path, no install step, no pins, no troubleshooting |
| E3 | `app/package.json` | absent (deleted) | Documented run command fails immediately |
| E4 | `app/public/catalog.json` | absent (deleted) | Shell shows error banner on first load |
| E5 | `app/src/App.jsx` | 16–23, `ensureCatalog` catch | Cryptic newcomer-facing error text |
| E6 | `CONTRIBUTING.md` etc. | absent at root | No contributor contract |
| E7 | `.github/` | no PR/issue templates | No guided contribution flow |
| E8 | `.nvmrc`, `.editorconfig`, `.vscode/` | all absent | Unpinned, unconfigured toolchain |
| E9 | `app/tools/check.py` | line 24 unguarded read | No graceful environment diagnostics |
| E10 | `.github/workflows/ci.yml` | 28 KB, Ubuntu-only, `shell: bash` | CI env not reproducible on Windows locally |
| E11 | `app/vite.config.js` | port 5173, `strictPort` | Port conflicts are a hard failure with no hint |
| E12 | `docs/INTEGRATION.md`, `docs/UNIFICATION.md` | port/unification reports | Docs describe history, not how to start |

### 2.4 Alternatives considered

**A. "Just write better docs."** A longer README section plus a
troubleshooting page, no scripts. Rejected as the whole solution because
docs rot: nobody re-verifies a twelve-step setup list, and each stale step
is worse than none (it teaches the newcomer to distrust all docs). Docs are
necessary (Section 3 includes `CONTRIBUTING.md`) but the executable layer —
`setup` + `doctor` + pins — is what stays true, because CI runs it.

**B. "Docker-only onboarding."** Ship a Dockerfile/devcontainer as the single
supported path. Rejected as the *only* path: Docker Desktop on Windows is a
heavy prerequisite, file-watch performance through bind mounts hurts the Vite
HMR loop, and frontend contributors reasonably expect native Node. The
devcontainer is included as an *option* (Phase 4), with native setup as the
default.

**C. "Fold diagnostics into check.py."** Extend `app/tools/check.py` with
environment probes instead of a separate `doctor`. Rejected: `check.py` is a
content-consistency gate with its own hardening track (worker-2 Idea 3) and
its own failure semantics (repo-state FAIL vs environment FAIL are different
audiences — one says "your change is wrong", the other "your machine is
wrong"). Mixing them confuses both signals. `doctor` is a separate command
that may *invoke* `check.py` as one probe among many.

**D. "Nix flakes for reproducibility."** Maximum reproducibility, but Nix on
Windows requires WSL2, the learning curve is steep for drive-by contributors,
and it would be the only Nix usage in a Node/Python repo — a foreign
dependency to maintain. Rejected in favor of boring pins (`.nvmrc`,
`packageManager`, `.python-version`) plus container option: 90% of the
reproducibility at 10% of the maintenance cost.

**E. "Do nothing until the tree is repaired."** Tempting — `setup` cannot
fully succeed while 262 files are deleted. Rejected as sequencing, accepted
as phasing: Phase 1 (`doctor` + pins + `CONTRIBUTING.md`) is valuable
*especially* on a damaged tree, because `doctor` is precisely the tool that
turns "262 silent deletions" into a numbered, actionable report. The repair
itself belongs to the tree-repair workstream; this idea makes the damage —
and any future damage — diagnosable.

---

## 3. Implementation plan

### Phase 0 — Pins and entry-point stubs (half day, no dependencies)

Land the zero-risk files first so later phases have something to verify:

- `.nvmrc` at repo root containing the Node major the project standardizes
  on (recommend `20`, the active LTS at time of writing; `docs/SHELL.md`
  says 18+, and 20 satisfies that while giving two more years of life).
- `app/package.json` restoration is owned by tree repair + worker-1 Idea 5,
  but this idea contributes the required fields: `packageManager`
  (e.g. `npm@10.x`), `engines: { "node": ">=18" }`, and the `doctor` and
  `setup` script entries (wired in Phase 2).
- `.python-version` (pyenv convention, `3.12`) plus a one-line minimum in
  `CONTRIBUTING.md`, since `app/server.py` uses only stdlib and
  `app/tools/*.py` need no newer syntax — the pin documents intent, not a
  hard requirement.
- A five-line "Start here" header prepended to `README.MD` pointing to
  `CONTRIBUTING.md` and `docs/SHELL.md`. No other README surgery in this
  idea (Idea 3 owns docs restructuring).

Files to touch: `.nvmrc` (new), `.python-version` (new), `README.MD`
(header only), `CONTRIBUTING.md` (new skeleton, filled in Phase 3).

### Phase 1 — `doctor`: the diagnostic core (2–3 days)

New file `app/tools/doctor.py` (stdlib-only, mirroring `check.py`'s
dependency-free style so it runs before `npm install`). Design:

```python
@dataclass
class ProbeResult:
    id: str            # "node-version", "catalog-present", ...
    status: str        # "pass" | "fail" | "warn" | "skip"
    message: str       # one human line, e.g. "Node v20.11.0 satisfies >=18"
    fix: str = ""      # copy-paste fix command, "" when no fix applies
    detail: str = ""   # optional second line (paths, versions found)
```

The minimum probe set (twelve probes, each id stable because CI and docs
reference them):

1. `node-present` — `node --version` runs; fix names the installer + `nvm`.
2. `node-version` — satisfies `engines` (parsed from `app/package.json`
   when present, else the documented floor); warn (not fail) on newer
   majors, fail on older.
3. `npm-present` / package-manager version check.
4. `package-json-present` — `app/package.json` exists; fix points at tree
   repair (`git status`, restore command) rather than pretending to fix it.
5. `node-modules-fresh` — `app/node_modules` exists and is newer than the
   lockfile; fix is `npm ci` from `app/`.
6. `catalog-present` — `app/public/catalog.json` exists and parses as JSON;
   fix names the catalog generator (worker-1 Idea 5) once it lands, tree
   repair until then.
7. `catalog-nonempty` — array length > 0 and every entry has the eight
   required fields (reuse the field set from `check.py` line 26).
8. `python-version` — interpreter satisfies the documented floor.
9. `port-5173-free` — TCP connect to 127.0.0.1:5173 fails (free) or
   succeeds (warn with the PID-kill hint per platform); never fails the run,
   because the dev server may legitimately already be running.
10. `segments-dir-sane` — `app/segments/` exists with > 100 subdirs (guards
    against partial checkouts/sparse damage); warn below threshold.
11. `git-clean-enough` — not a gate, an inform probe: counts modified /
    deleted tracked files and warns when the tree looks damaged (today it
    would report "262 deletions — run tree repair before trusting results").
12. `check-py-runnable` — `python tools/check.py` executes (exit code
    recorded, not judged); skip when the catalog is missing, with the skip
    reason referencing probe 6 instead of dumping a traceback.

Output contract: human mode prints aligned `PASS/FAIL/WARN/SKIP` lines
(same vocabulary as `check.py` so contributors learn one dialect), then a
"Fixes" section listing only failing probes with their `fix` strings, then
a one-line verdict. `--format=json` emits
`{"probes": [...], "summary": {"fail": n, ...}}` for CI/diffing.
`--only <id>` runs one probe (for docs examples and debugging).
Exit code 0 iff zero FAILs (WARNs do not fail — a running dev server must
not make `doctor` red).

Tests: `app/tools/tests/test_doctor.py` (pytest, new) covering probe logic
with tmp-dir fixtures: each probe's pass/fail/skip transitions, the JSON
schema shape, and the exit-code rule. At least one test simulates today's
damaged tree (missing `catalog.json` + missing `package.json`) and asserts
FAILs with non-empty `fix` strings and zero tracebacks. This suite is
independent of worker-2 Idea 3's `check.py` tests (different module, but
shares the `app/tools/tests/` directory — coordinate the directory, not the
content).

### Phase 2 — `setup`: the one command (2 days, after Phase 1)

`setup` is `doctor` plus remediation plus install, structured as
verify → install → verify:

```
node --version ok? ──no──> print fix, exit 2 (never auto-install toolchains)
        │
       yes
        ▼
npm ci (in app/) ──fail──> print log tail + fix, exit 1
        │
     success
        ▼
catalog check ──missing──> build-catalog.py if present, else fail loudly
        │
     present
        ▼
doctor (full) ──green──> print URL + next steps ("npm run dev")
```

Implementation: `app/setup.sh` and `app/setup.ps1` as thin wrappers
(argument parsing, `set -euo pipefail` / `$ErrorActionPreference`,
platform-specific fix hints) delegating shared logic to
`node app/tools/setup.mjs` or to `doctor.py --setup` mode — one
implementation, two launchers. The setup mode must be idempotent (safe to
re-run: `npm ci` when stale, skip when fresh) and must never auto-install a
toolchain (no silent `nvm install`, no admin prompts — it prints the
command and stops). `npm run setup` becomes the canonical documented
command; the shell scripts exist for the pre-`package.json` disaster case
(today) where npm scripts cannot run.

Files to touch: `app/setup.sh` (new), `app/setup.ps1` (new),
`app/tools/doctor.py` (`--setup` mode), `app/package.json` (`setup`,
`doctor` scripts), `docs/SHELL.md` (rewrite run section to
`npm run setup && npm run dev`).

### Phase 3 — `CONTRIBUTING.md` + first-day path (2 days, parallelizable)

New `CONTRIBUTING.md` at repo root (keep under ~150 lines; link, don't
embed). Required sections: prerequisites with pins; setup (`npm run setup`,
`npm run doctor`); project map (table: `app/src/`, `app/segments/`,
`app/tools/`, `app/d5lang/`, `docs/`, `.github/workflows/`); gate commands
(`npm run dev/build/preview/check/test` — matching the restored
`package.json` from worker-1 Idea 5); how to add a tool (pointer to Idea
2's generator); PR expectations (pointer to Idea 5's template); first-day
checklist (setup green → run gates → pick a `good-first-issue` → open a
draft PR). Also seed the `good-first-issue` label with 3–5 real issues
(small, single-file, with reproduction steps — e.g. "German button label
in OS Picker", "missing touch controls on Shooter").

Additionally: create `.github/ISSUE_TEMPLATE/` with `bug_report.yml` and
`good_first_issue.yml` (the latter with "skills needed" and "mentor notes"
fields), so the first-task ladder is structural, not a wiki page that rots.

### Phase 4 — Devcontainer + first-run shell UX (2–3 days)

- `.devcontainer/devcontainer.json` + `.devcontainer/Dockerfile`
  (Node 20, Python 3.12, `npm ci` + `doctor` as `postCreateCommand`),
  verified by a CI job that builds the container and asserts green
  `doctor --format=json` (monthly schedule is enough; weekly while
  iterating).
- Shell first-run UX: extend `ensureCatalog` in `app/src/App.jsx` so the
  missing-catalog banner appends the recovery command ("Run `npm run doctor`
  from `app/` — probe catalog-present"). One-line change, outsized
  newcomer value. Guard: keep the message short; link `CONTRIBUTING.md`'s
  troubleshooting anchor.
- Troubleshooting appendix in `CONTRIBUTING.md` (or `docs/TROUBLESHOOTING.md`
  if it exceeds ~40 lines): exactly the failure modes `doctor` probes,
  each with symptom → probe id → fix. The appendix and `doctor` fixes must
  match verbatim — enforce with a test that extracts `fix` strings and
  greps the doc (cheap, high-value doc-code consistency check, a pattern
  Idea 3 generalizes).

### API and data shapes

`doctor --format=json` schema (versioned, additive-only evolution):

```json
{
  "doctor": 1,
  "ok": false,
  "summary": {"pass": 9, "fail": 2, "warn": 1, "skip": 0},
  "probes": [
    {"id": "catalog-present", "status": "fail",
     "message": "app/public/catalog.json is missing",
     "fix": "python tools/build-catalog.py  # or: git restore app/public/catalog.json",
     "detail": "looked at: C:\\…\\app\\public\\catalog.json"}
  ]
}
```

Stability promise: probe `id`s never rename (only deprecate with alias);
`fix` strings are plain shell/PowerShell one-liners; JSON gains keys but
never removes them within major version 1.

### Test plan summary

- `test_doctor.py`: per-probe transitions, JSON schema, exit codes,
  damaged-tree simulation, doc-consistency (fix strings appear in
  troubleshooting appendix).
- `setup` dry-run test: `setup --dry-run` prints the plan without
  executing (assert plan mentions `npm ci`, catalog check, `doctor`).
- Manual matrix (record "time to green" per platform): Windows 11 +
  PowerShell, Ubuntu 22.04, macOS 14 — fresh clone, no Node → green.
- Devcontainer CI job: build + green `doctor` JSON.

---

## 4. Risks and mitigations

**R1 — `setup`/`doctor` rot because maintainers never run them.**
Maintainers' machines already work, so they never exercise the onboarding
path and it silently breaks. Mitigation: CI runs `doctor --format=json` on
every PR touching `app/tools/doctor.py`, pins, or setup scripts, asserting
green on a clean checkout; the devcontainer job exercises `setup` monthly;
and `CONTRIBUTING.md` instructs maintainers to re-run `setup` after any
toolchain bump, with the bump PR required to show green `doctor` output in
its description (Idea 5's PR template includes the checkbox).

**R2 — Platform drift between `.sh` and `.ps1`.** Two launchers diverge in
behavior or messaging. Mitigation: both are thin by construction (under 60
lines each, no logic beyond arg parsing and delegation); shared behavior
lives in one implementation (`doctor.py --setup`); a CI job diffs the
*documented* behavior by running `setup --dry-run` on both Ubuntu and
Windows runners and asserting identical plan steps.

**R3 — Over-diagnosing: `doctor` becomes a second `check.py`.**
Scope creep turns environment diagnostics into content validation, duplicating
worker-2 Idea 3. Mitigation: hard rule — `doctor` probes the *machine and
the tree's presence*, never the *tree's correctness*. Content invariants
(registry coverage, slug shape, brace balance) stay in `check.py`; `doctor`
only records whether `check.py` runs. The probe list in Section 3 is a
closed set; adding a probe requires naming the newcomer failure it fixes.

**R4 — Pin churn (Node 18 vs 20 vs 22).** Picking a version invites debate
and future bumps. Mitigation: the pin is data (one line in `.nvmrc` +
`engines`), and `doctor` reads it rather than hardcoding it, so bumps are
one-line PRs verified by CI. Start at 20 (satisfies the documented 18+
floor, LTS through 2026); revisit annually, not per-PR.

**R5 — Devcontainer maintenance burden.** Containers need base-image updates
and break in ways native users never see. Mitigation: keep the definition
minimal (official Node image + Python, no custom layers beyond install),
schedule the build monthly rather than per-PR, and mark it explicitly
"community-supported, native setup is canonical" so a red container job
never blocks merging.

**R6 — Good-first-issues go stale.** Seeded starter issues get claimed,
fixed, or invalidated, and the ladder empties. Mitigation: the
`good_first_issue.yml` template requires "mentor notes" and a "still valid
as of" date; a quarterly triage (calendar reminder, 30 minutes) refreshes
the label to ≥3 open issues; `CONTRIBUTING.md` never names specific issues,
only the label link, so the doc cannot rot.

**R7 — Security: `setup` executes installs on strangers' machines.**
A setup script is a trust-sensitive artifact (it runs `npm ci`, hence
lifecycle scripts). Mitigation: `setup` never curls remote code, never
elevates, never writes outside the repo (except the package-manager cache);
`CONTRIBUTING.md` shows the full command sequence so skeptics can run steps
manually; and the repo's existing Gitleaks job plus lockfile review practice
cover supply-chain hygiene at the dependency layer.

---

## 5. Rollout and next steps

**Week 1 — Land Phase 0 + Phase 1.** `.nvmrc`, `.python-version`, README
header, `doctor.py` with all twelve probes, `test_doctor.py` green. Announce
in the PR description with today's damaged-tree output pasted as proof
(`doctor` should report the missing `package.json`/`catalog.json` with fix
strings — a live demonstration on the current tree). Update `docs/SHELL.md`'s
run section to mention `doctor` immediately, even before `setup` exists.

**Week 2 — `setup` + `CONTRIBUTING.md`.** Land Phase 2 and Phase 3 together
so the documented path is complete end-to-end: `npm run setup && npm run
dev`. Seed 3–5 `good-first-issue`s. Ask one person who has never set up d5
(a friend, a colleague, a community volunteer) to follow `CONTRIBUTING.md`
cold and record time-to-green plus every confusion — that session is worth
more than any internal review.

**Week 3 — Devcontainer + shell UX.** Land Phase 4. The `ensureCatalog`
message change in `app/src/App.jsx` is a one-line PR that can merge fast;
the devcontainer job runs on schedule from day one.

**Next steps after rollout:**

1. Measure: record time-to-green for the cold-run volunteer and each new
   contributor who opts in; target < 15 minutes native, < 25 containerized.
2. Connect: once worker-1 Idea 5 lands `build-catalog.py`, update probe 6's
   `fix` to call it (one-line change + test update).
3. Expand the ladder: grow `good-first-issue` into `good-second-issue`
   (multi-file, needs `check.py` green) as contributors graduate.
4. Feed Idea 3: the troubleshooting appendix becomes the seed of the
   docs-as-code system; feed Idea 4: `doctor` gains an `--ide` hint mode
   pointing at the recommended editor setup.
5. Sunset check: six months after landing, survey (or infer from issues):
   has any newcomer hit an undiagnosed setup failure? Every "yes" becomes a
   new probe with a fix string — the system improves monotonically.

**Definition of success:** a cold-clone contributor reaches a rendered shell
and green `doctor` in under fifteen minutes on all three supported platforms;
zero setup questions in issues lack a probe id in their answer; and the
maintainer re-onboarding tax (fresh laptop, six-month gap) is one command.
