# Idea 3: Docs as Code — Contributor Handbook, ADRs, Generated References, and Lint-Enforced Freshness

**TL;DR:** d5's `docs/` directory today is a memory attic, not a knowledge
system: two long-form personal essays (`from-basic-prompts-to-reliable-ai-
workflows.md`, `building-a-specialized-llm-for-fivem-lua-code-generation.md`),
four port/unification reports (`D5-PORT-REPORT.md`, `GOOSE-PORT-REPORT.md`,
`ZIMBU-PORT-REPORT.md`, `UNIFICATION.md`), a 34 KB integration status dump
(`INTEGRATION.md`), and the 71-line `SHELL.md` — with no handbook (how do I
do X?), no architecture decision records (why is it this way?), no index, no
per-tool docs, no generated API/registry reference, and no automation
verifying that any of it is still true. This proposal builds a docs-as-code
system: a task-oriented contributor handbook (`docs/handbook/`), lightweight
ADRs (`docs/adr/` with the first five decisions recorded), auto-generated
references (registry map, storage-key inventory, gate catalog) rebuilt by a
`docs:build` command and verified in CI, link + prose linting, and a docs
index that makes every document reachable within two clicks from
`docs/README.md`. Estimated effect: "how do I …?" questions gain canonical
linkable answers; "why …?" questions gain dated, attributed decisions; and
every reference claimed about the code is either generated from the code or
tested against it, so docs stop rotting silently.

---

## 1. The idea

### 1.1 One-paragraph statement

Reorganize `docs/` into a curated system with four zones — handbook
(task guides), decisions (ADRs), references (generated, never hand-edited),
and archive (frozen historical reports) — behind a `docs/README.md` index;
write the missing handbook pages for the eight most-asked contributor tasks
(run, test, add a tool, debug the shell, cut a port, write a check,
review a PR, release); record the first five ADRs capturing decisions the
tree already embodies (SolidJS shell, `check.py` as gate, `PORTED`/`RUNNABLE`
split, stdlib-only Python tooling, German/English status quo); build
`app/tools/docs-build.py`, a generator emitting the registry reference
(every tool id → section, module, view, route), the storage-key inventory,
and the gate catalog from live source; and enforce freshness with CI checks
(generated output is current, internal links resolve, new tools have docs
stubs, prose passes a lightweight style lint). The rule the whole system
serves: a contributor should never have to ask a human a question the repo
could have answered, and the repo should never answer a question with a
stale page.

### 1.2 What "done" looks like

A contributor opens `docs/README.md` and sees a map: "I want to … run /
test / add a tool / understand the shell / understand a decision / look up
a tool id / release". Each link resolves to a short page (none over ~150
lines) that answers exactly that task with copy-paste commands verified by
CI. Curious about why the Python tooling avoids dependencies, they open
`docs/adr/0004-stdlib-only-python-tooling.md` and find context, decision,
consequences, and status in the standard five-line shape. Looking up which
section owns tool id `sorting`, they open the generated
`docs/reference/registry.md` — rebuilt from `App.jsx` on every docs build,
stamped with its source hash, CI-failing if stale. Submitting a tool PR
without a docs stub fails the docs check with the exact `new-tool`-generated
stub path expected. And the old port reports still exist, undisturbed, under
`docs/archive/` with a banner noting they are frozen history — respected,
linked where relevant, but no longer masquerading as current guidance.

Concretely, "done" means:

1. `docs/README.md` index exists; every `.md` under `docs/` is reachable
   from it within two links (asserted by the link checker).
2. `docs/handbook/` holds eight task pages (run, test, add-tool, debug,
   port-segment, write-check, review-pr, release), each ≤ ~150 lines,
   each with commands extracted and smoke-tested where feasible.
3. `docs/adr/` holds `0000-template.md` + ADRs 0001–0005 recorded, plus a
   `README.md` explaining the lightweight process (propose in PR, merge =
   accept, supersede never delete).
4. `app/tools/docs-build.py` generates `docs/reference/{registry,storage-
   keys,gates}.md` from source; `npm run docs:build` + `npm run docs:check`
   exist; CI fails when generated output differs from checked-in output.
5. Docs lint runs in CI: internal-link resolution, no orphan pages, per-tool
   stub presence, banned-phrase/prose basics (no "TODO: document", no
   localhost-only URLs presented as canonical), generated-file banners
   intact.
6. Historical reports move to `docs/archive/` with freeze banners and
   redirect notes; no inbound links break (link checker proves it).
7. `README.MD`'s "Start here" header (Idea 1) points into the new index;
   the essays stay where they are but gain index entries under "Background
   reading".

### 1.3 Scope and non-goals

In scope: handbook pages, ADR process + first five records, the reference
generator + freshness checks, link/prose linting, the archive move, and the
index. Out of scope: rewriting `README.MD` wholesale (only the header +
links change here; a full rewrite is a separate editorial project this
system enables but does not attempt); translating docs to German or tools
to English (the i18n workstream owns language policy — the handbook
documents the *current* policy once, in one place); a static-site docs build
(Docusaurus/VitePress — rejected in Section 2.4, though the structure chosen
here keeps that door open); and API docs for `app/segments/` contents
(140 segments with their own READMEs — the handbook links the catalog and
per-segment READMEs but does not consolidate them).

### 1.4 The core insight

Documentation fails in two opposite ways: too little (d5's handbook gap —
answers don't exist) and too stale (d5's report pile — answers exist but
lie). Most docs projects fix only the first, producing pages that immediately
begin rotting. This proposal treats freshness as the primary feature and
coverage as secondary: references are generated so they cannot be stale,
handbook commands are extracted and executed so they cannot lie, links are
checked so the index cannot break, and history is explicitly frozen so it
cannot masquerade as guidance. A small fresh docs system beats a large stale
one — and once freshness is automated, coverage can grow safely, one
verified page at a time.

---

## 2. Justification

### 2.1 The problem, concretely

Inventory `docs/` as it stands (verified on disk):

| File | Size | Genre | Answers "how do I…?" |
|------|------|-------|----------------------|
| `SHELL.md` | 3.4 KB, 71 lines | shell map + 6-line run guide | partially (run only) |
| `INTEGRATION.md` | 34 KB | per-segment integration status | no (status dump) |
| `UNIFICATION.md` | 24 KB | unification decisions/history | no (history) |
| `D5-PORT-REPORT.md` | 11.6 KB | port report | no |
| `GOOSE-PORT-REPORT.md` | 3.2 KB | port report | no |
| `ZIMBU-PORT-REPORT.md` | 2.6 KB | port report | no |
| `from-basic-prompts-….md` | 23.9 KB | personal essay | no |
| `building-a-specialized-….md` | 20 KB | research plan essay | no |
| `cli-sessions/` | dir | session logs | no |

Plus, at repo root: the 258 KB `README.MD` (planning notes + merge history
+ run snippet), `architecture.md` (4.7 KB), `memory.md`, `vision.md`,
`PORT-TO-1-SUPER-APP.md`. There is no `CONTRIBUTING.md` (Idea 1 adds it),
no handbook, no ADR directory, no index, no generated references, and no
automation. The consequences, concretely:

**Gap 1 — task guidance doesn't exist.** "How do I add a tool?" → scattered
across `SHELL.md`'s file list and `check.py`'s failure messages (Idea 2's
checklist covers it, but the checklist needs a home — the handbook).
"How do I debug the shell when the catalog 404s?" → nowhere. "How do I port
a segment natively?" → implied by `a3deb159`/`cdbe2cd5` diffs, documented
nowhere. "How do I write a new check?" → read `check.py`'s 170 lines cold.
"How do I review a tool PR?" → nowhere. Every answer is tribal knowledge or
a code-reading exercise.

**Gap 2 — rationale doesn't exist.** Why SolidJS and not the retired
framework-free shell in `archive/app-static/`? Why is `check.py` regex-based
rather than AST-based? Why do `PORTED` and `RUNNABLE` both exist — what is
the semantic difference? Why is Python tooling stdlib-only? Why is the UI
half-German? Each of these is a decision the tree embodies but no document
records, so every new contributor re-litigates them (or worse, "fixes" them
into inconsistency). The prior review's themes are full of implied
decisions awaiting explicit records.

**Gap 3 — references don't exist.** There is no lookup table for tool ids →
sections → modules → routes (it must be reverse-engineered from `App.jsx`
each time); no inventory of localStorage keys (three conventions, zero
lists); no catalog of gates (what runs where: `check.py`? vitest? which CI
jobs on which paths?). These are exactly the documents humans write badly
and generators write perfectly — and their absence taxes every debugging
session.

**Gap 4 — nothing verifies anything.** No link checker (docs already link
`app/src/catalog.js`, which `check.py` line 115 asserts is *gone* —
`SHELL.md` line 37 mentions it only to say it's gone, a near-miss showing
how easily dead references persist); no orphan detection; no command
verification (the `npm run dev` snippet cannot work today — no
`package.json` — and nothing flagged it); no staleness signal on the 34 KB
`INTEGRATION.md` status dump (is it current? who updates it? on what
trigger?). Docs that cannot be proven fresh will be assumed stale, and then
they are worse than absent: they teach distrust.

**Gap 5 — history and guidance are mixed.** Port reports and essays sit
beside the only run guide, with no signal distinguishing "read this to do
work" from "read this to understand the past". Newcomers cannot triage the
directory, so they read nothing — or read a port report expecting guidance
and bounce.

### 2.2 Who pays this cost

**Newcomers** pay in unanswered questions and wrong turns (reading
`UNIFICATION.md` to learn how to run the app). **Maintainers** pay by
answering the same questions repeatedly in issues/chat, with answers that
evaporate instead of accumulating. **The project** pays in re-litigated
decisions and inconsistent contributions (each author guessing the rationale
behind conventions). **Future refactors** pay most: worker-1's Ideas 1–3 all
change structures whose rationale is currently undocumented, meaning the
refactor PRs cannot cite the decisions they preserve or overturn.

### 2.3 Repo evidence index

| # | File | Lines / fact | What it proves |
|---|------|--------------|----------------|
| E1 | `docs/` | 8 files + `cli-sessions/`, no index/handbook/adr | No knowledge system, only artifacts |
| E2 | `docs/SHELL.md` | 71 lines, run at 46–62 | Only task guide covers only running |
| E3 | `docs/INTEGRATION.md` | 34 KB status dump | Unowned, untriggered freshness |
| E4 | `README.MD` | 258 KB, planning notes first | No entry point; history-as-wall |
| E5 | `architecture.md` | 4.7 KB at root | Architecture note exists but is unlinked from docs/ |
| E6 | `app/tools/check.py` | 170 lines, no doc comment on design | Gate rationale (regex vs AST) unrecorded |
| E7 | `app/src/App.jsx` | `PORTED` vs `RUNNABLE` split | Semantic distinction documented nowhere |
| E8 | `archive/app-static/` | retired shell referenced by `SHELL.md` | Superseded-decision context exists only as a path |
| E9 | `.github/workflows/ci.yml` | 28 KB, no docs job | Docs unverified in CI |
| E10 | `app/segments/*/*/README.md` | 140 segment READMEs (via catalog flags) | Per-segment docs exist but are unindexed from docs/ |

### 2.4 Alternatives considered

**A. "One big handbook page."** A single `docs/HANDBOOK.md` with everything.
Rejected: single pages grow unboundedly, merge-conflict under concurrent
edits, and cannot be link-checked at useful granularity ("see Handbook §7.3"
rots faster than "see `docs/handbook/debug-shell.md`"). Small pages + index
scales with contributors; the monolith scales against them.

**B. "Wiki (GitHub Wiki / Notion / external site)."** Rejected firmly: wikis
bifurcate review (docs changes escape PR review), break offline access,
cannot be generated from source or tested in CI, and historically become
write-only. Docs-as-code — Markdown in the repo, reviewed in PRs, verified
by CI — is the industry-settled answer for exactly this failure mode.

**C. "Static site generator (Docusaurus/VitePress)."** Tempting for
navigability, rejected for now: it adds a Node toolchain dependency to the
docs path, needs hosting decisions, and optimizes reading ergonomics before
the content exists. The structure proposed here (index + small pages +
relative links) migrates cleanly to VitePress later — relative Markdown
links are exactly what static generators consume — so this is a deferred
"yes", sequenced after content + freshness exist.

**D. "Record ADRs for everything retroactively."** Tempting completeness,
rejected as scope: retroactive ADRs for 140 segments and years of merges
would take weeks and produce low-confidence archaeology. Instead: five
high-value ADRs for live shell/tooling decisions (where rationale actively
prevents re-litigation), a template + process for new decisions, and an
explicit policy that old per-segment history stays in `UNIFICATION.md` and
git log unless a live decision needs it.

**E. "Generate handbook pages from code too."** Over-automation: task guides
encode judgment (which order? what pitfalls?) that generators cannot infer.
The line is crisp — *references* generate (facts about code), *handbook*
is hand-written but command-verified, *decisions* are hand-written and
frozen. Each zone gets the freshness mechanism that fits its epistemics.

---

## 3. Implementation plan

### Phase 0 — Structure + index skeleton (1 day, no dependencies)

Create the directory layout and move history aside — pure file moves plus
banners, zero content risk:

```
docs/
  README.md            # THE index (new): task map + zone map
  handbook/            # task guides (new, filled in Phase 1)
  adr/                 # decisions (new, filled in Phase 2)
  reference/           # generated (new, filled in Phase 3)
  tools/               # per-tool stubs (Idea 2 seeds; index links it)
  archive/             # frozen history (moved here in Phase 0)
  cli-sessions/        # untouched
  SHELL.md             # stays until handbook absorbs it (Phase 1), then redirects
  *.md essays          # stay; index links them as background reading
```

Phase 0 moves: `D5-PORT-REPORT.md`, `GOOSE-PORT-REPORT.md`,
`ZIMBU-PORT-REPORT.md`, `UNIFICATION.md` → `docs/archive/` with a standard
freeze banner prepended ("> Frozen <date>: historical record. For current
guidance see `docs/README.md`. Do not update; supersede by ADR."). Leave
`INTEGRATION.md` in place but banner it as "status snapshot — freshness
owner needed" (its fate — generate, shrink, or freeze — is decided in
Phase 3 once the registry generator exists). Add stub `docs/README.md`
with the zone map and "under construction" links so later phases fill a
live index rather than landing a big bang.

Files to touch: 4 moves + banners, `docs/README.md` (new),
`docs/handbook/`, `docs/adr/`, `docs/reference/` (new dirs with stub
READMEs explaining each zone's rules in ~20 lines each).

### Phase 1 — Handbook: eight task pages (3–4 days)

Write the eight pages, each following a fixed shape (Goal / Prerequisites
with links / Steps with copy-paste commands / Verify / Troubleshooting with
`doctor` probe ids where applicable / See also). The eight:

1. `run.md` — setup through `npm run dev`, ports, prod preview
   (absorbs + supersedes `SHELL.md`'s run section; `SHELL.md` then shrinks
   to the shell-structure map or redirects — decide during review).
2. `test.md` — the gate catalog in prose: which command runs what
   (`check.py`, vitest, docs check), in which order, how to run one file /
   one check; links the generated `reference/gates.md`.
3. `add-tool.md` — checklist + `new-tool` walkthrough (Idea 2 writes the
   content; this phase places and links it — single ownership, no fork).
4. `debug-shell.md` — the five common failures (catalog 404, blank route,
   storage weirdness, HMR stall, port conflict) with symptom → cause →
   probe → fix, reusing Idea 1's `doctor` vocabulary.
5. `port-segment.md` — how to port a segment natively, distilled from the
   `a3deb159`/`cdbe2cd5` diffs: when to port vs embed, the port checklist,
   the `PORTED` mapping step, cleanup/i18n/persistence requirements.
6. `write-check.md` — how to add a `check.py` rule (post worker-2 Idea 3
   refactor: which module, result shape, test fixture) or a `doctor` probe
   (post Idea 1) — one page covering "add automated knowledge" generally.
7. `review-pr.md` — reviewer checklist per PR kind (tool, check, docs,
   refactor), pointing at Idea 5's templates; includes "how to check out
   and run a PR locally" for Windows + bash.
8. `release.md` — the weekly release flow (`release.yml` behavior, notes
   curation per Idea 5), versioning policy, hotfix path.

Freshness mechanism per page: every fenced `powershell`/`bash` block
tagged `<!-- verify: <mode> -->` is extracted by `docs-check.py` (Phase 3)
and either executed in CI (`mode=exec`, for read-only commands like
`npm run doctor -- --only node-version`) or parsed for referenced paths
(`mode=paths`, asserting every path mentioned exists). Commands that cannot
be verified (destructive, interactive) carry `mode=manual` and are listed
in the check output as "verify by hand on release" — visible, counted,
capped (if manual commands exceed ~10, the handbook is getting lazy).

### Phase 2 — ADRs: process + first five (2 days)

`docs/adr/README.md` (the process, ~40 lines): number sequence, template
location, "propose as PR, merge accepts, supersede by new ADR never by
editing, `Status:` is `proposed|accepted|deprecated|superseded-by-NNNN`",
and the rule that ADRs record *decisions with consequences*, not every
choice. `docs/adr/0000-template.md` (context / decision / consequences /
alternatives / status — short). Then the first five, each ≤ ~60 lines,
written from tree evidence (they record what is, with the rationale made
explicit and attributed to the extent git log allows):

- `0001-solidjs-shell-and-hash-routing.md` — why SolidJS + Vite + hash
  router (`#/tool/<id>`) is the shell; retired `archive/app-static/`
  acknowledged; consequences (no SSR, hash URLs, fine-grained reactivity
  idioms).
- `0002-ported-vs-runnable-registry-split.md` — the semantic contract:
  `RUNNABLE` = embedded segment entry files served as-is, `PORTED` = native
  shell views replacing segments; consequences for `check.py` validation.
- `0003-check-py-regex-gate.md` — why the consistency gate scrapes source
  with regexes today (zero-dep, fast, good enough for structural invariants)
  and its limits (the documented path toward AST/extracted-registry
  validation owned by worker-1 Ideas 1+5).
- `0004-stdlib-only-python-tooling.md` — why `server.py`, `check.py`,
  `doctor.py`, `new-tool`, `docs-build.py` share the no-dependency rule
  (pre-install availability, UI-free CI, Windows friendliness) and the
  exception process (propose in ADR, never silently).
- `0005-language-status-quo-and-i18n-direction.md` — the honest record:
  UI strings are mixed German/English with no locale switch today; this ADR
  freezes no policy beyond "new tools default to English, record exceptions
  in the tool doc" and points at the i18n workstream for the real strategy.

Each ADR ends with `Consequences for contributors:` (2–3 bullets a tool
author can act on) — the feature that turns decisions from monuments into
guidance.

### Phase 3 — Generated references + `docs-build.py` (3 days)

New `app/tools/docs-build.py` (stdlib-only, same rule as ADR-0004). Three
generators, each reading live source and emitting a stamped Markdown table
(+ surrounding prose fixed in the generator, so regeneration is byte-stable
or the diff shows a real change):

1. `reference/registry.md` — from `App.jsx`: every tool id → title,
   section, module file, view export, route (`#/tool/<id>`), plus
   `PORTED`/`RUNNABLE` mappings with segment paths. Reuses (imports, once
   worker-2 Idea 3 modularizes it; duplicates minimally until then) the
   block-extraction logic from `check.py`.
2. `reference/storage-keys.md` — from `src/**/*.jsx` + `store.js`: every
   string literal passed to `storeGet`/`storeSet`/`localStorage.*`/`sload`/
   `ssave`, with file:line, helper used, and effective key (prefix
   resolved). This table is the evidence base worker-1 Idea 2's unification
   works from — generating it now accelerates that workstream directly.
3. `reference/gates.md` — from `app/package.json` scripts + `ci.yml` job
   names + `check.py` check names: each gate → command → runs where
   (local/CI) → path filter → required? A contributor debugging "CI failed
   but local passed" starts here.

Each file carries `<!-- generated by docs-build.py <hash>; do not edit -->`
and CI's `docs:check` regenerates into a temp dir and diffs — any drift
fails with "run `npm run docs:build`". Also in this phase: decide
`INTEGRATION.md`'s fate using the registry generator's output (likely:
shrink to a pointer + per-category summaries, with the per-segment table
generated or deleted — the 34 KB hand-maintained dump must not survive in
its current unowned form).

### Phase 4 — Lint + CI wiring (2 days)

`app/tools/docs-check.py` (or a `docs` subcommand family — align with
worker-1 Idea 5's `d5tool` shape if it landed; standalone script otherwise),
performing: (a) freshness — regenerated references match; (b) links — every
relative link in `docs/**/*.md` + root `*.md` resolves to a file + optional
`#anchor` (anchors slugified GitHub-style); (c) orphans — every page
reachable from `docs/README.md` within two hops (breadth-first over links);
(d) tool stubs — every id in `TOOLS` has `docs/tools/<id>.md` (warn for the
60 legacy tools with a grandfathered allowlist file that only shrinks —
new tools must have stubs from day one via Idea 2); (e) prose basics —
banned phrases (`TODO: document`, `coming soon`, `obviously`, `simply` as
instructional filler), fenced blocks carry language tags, handbook command
blocks carry `verify:` modes; (f) banners — generated files carry the
generator banner, archived files the freeze banner. One command,
`npm run docs:check`, exit non-zero with file:line diagnostics. CI job
`docs` runs build+check on every PR touching `docs/**`, `app/src/**`,
`app/tools/**`, or `app/package.json`.

### API and data shapes

`docs-build.py` output contract: deterministic bytes (sorted rows, fixed
prose, `\n` endings, trailing newline); stamp line includes the generator's
own git blob hash (`git hash-object`) so reviewers see which generator
version produced the output; `--check` mode diffs instead of writing (CI
uses it); `--only registry|storage-keys|gates` for iteration speed.
`docs-check.py` emits `file:line: code message` diagnostics (link, orphan,
stub, prose, banner, verify codes) plus a summary count, exit 1 on any
error (WARN-level for grandfathered stub gaps only).

### Test plan summary

- `test_docs_build.py`: golden snapshots per reference page from a small
  synthetic `App.jsx` fixture (registry shapes, edge cases: id in two
  sections → generator emits both + flags; missing view export → emits
  `MISSING` cell rather than crashing); determinism test (build twice →
  identical bytes); stamp-hash presence.
- `test_docs_check.py`: fixture docs tree with one of each violation class
  (broken link, broken anchor, orphan page, missing stub, banned phrase,
  missing banner, unverified command block) → assert each diagnostic fires
  with the right code; clean-tree fixture → exit 0.
- Handbook command verification: CI executes `mode=exec` blocks (read-only
  allowlist: `doctor --only`, `docs:check`, `check.py --help`-class) and
  path-checks `mode=paths` blocks.
- Manual acceptance: three "how do I" questions answered by timing a
  newcomer (index → page → working command); target < 5 minutes each.

---

## 4. Risks and mitigations

**R1 — Handbook pages rot despite verification.** Command extraction covers
commands, not prose claims ("the shell does X" can still go stale).
Mitigation: keep pages short and command-dense (claims per page are few and
reviewable); require handbook updates in the PRs that change the underlying
behavior (Idea 5's PR template asks "docs updated?"); and run a quarterly
handbook read-through (one hour, rotate the reader — a fresh reader catches
what the author cannot).

**R2 — ADR process becomes bureaucracy.** Contributors skip ADRs for real
decisions (too heavy) or write ADRs for trivia (noise). Mitigation: the
template is genuinely short (five headings, ≤60 lines for the first five as
the demonstrated norm); the README names what qualifies ("affects more than
one tool, constrains future choices, or was hard to agree on"); and review
— not process police — enforces it ("this PR needs an ADR" is a reviewer
comment like any other).

**R3 — Generated references fight hand edits.** Someone edits
`reference/registry.md` directly, CI fails confusingly. Mitigation: banner
says "do not edit — run `npm run docs:build`" with the exact command; the
CI failure message repeats it; and `docs-check.py` detects banner removal
as its own diagnostic ("generated banner missing — did you hand-edit?").
First occurrence is a teaching moment the tooling handles gracefully.

**R4 — Archive move breaks inbound links.** External bookmarks, issues, and
essays link `docs/UNIFICATION.md` etc. Mitigation: leave `docs/UNIFICATION.md`
-style stub files? No — stubs defeat orphan detection. Instead: move with
`git mv` (history preserved), update all in-repo links in the same PR
(link checker proves completeness), and accept external-link breakage with
mitigation (the archive README lists old→new paths; GitHub renders the move
in history). In-repo correctness is guaranteed; external is best-effort with
a mapping table.

**R5 — `INTEGRATION.md` decision stalls.** The 34 KB dump has implicit
owners and the shrink/generate/freeze call is contentious. Mitigation: Phase
0 only banners it (no decision needed); Phase 3 decides with the registry
generator's output in hand (concrete replacement exists, so the discussion
is specific); default if no consensus: freeze as snapshot with a date
banner (honest staleness beats ambiguous freshness).

**R6 — Check overlap with worker-1 Idea 5 / worker-2 Idea 3.** `docs-check`
and `d5tool`/`check.py` could duplicate parsing (App.jsx blocks) and CI
surface. Mitigation: explicit import direction — docs tooling imports
parsing helpers from the checker modules once worker-2 Idea 3 modularizes
them (until then, minimal duplication with a `TODO(dedupe)` + tracking
issue); CI job is additive (`docs` job alongside `verify`), sharing the
path-filter conventions worker-2 Idea 3 establishes.

**R7 — Prose lint annoys authors.** Banned-phrase lists feel petty and
generate false positives ("simply" in a quote, "TODO" in a code sample).
Mitigation: lint only prose outside fenced blocks and quotes; keep the
banned list tiny (≤6 entries, each with a documented reason); every prose
rule has a `<!-- lint-disable: <rule> -->` escape hatch logged in check
output (visible but permitted — the goal is deliberateness, not purity).

---

## 5. Rollout and next steps

**Week 1 — Structure + index + two handbook pages.** Land Phase 0 (moves,
banners, zone READMEs) and `run.md` + `test.md` (the highest-traffic
answers). The index goes live with honest "under construction" stubs for
the rest — partial but navigable beats complete-but-unlanded.

**Week 2 — Remaining handbook + ADRs.** Land the six remaining task pages
and all five ADRs. Each ADR merges as its own PR to model the process
("propose as PR, merge accepts") and to invite rationale corrections while
the decisions are fresh in review.

**Week 3 — Generator + lint + CI.** Land `docs-build.py`, the three
reference pages, `docs-check.py`, and the CI job. Decide `INTEGRATION.md`'s
fate. Backfill `docs/tools/` stubs for new tools only (legacy allowlist for
the 60 existing).

**Next steps after rollout:**

1. Measure: newcomer time-to-answer for three canonical questions (target
   < 5 min); count of "how do I" issues answered with handbook links
   (target: all of them); docs-check red rate (target: catches real drift
   monthly, zero false-positive complaints).
2. Grow coverage deliberately: each new handbook page needs an owner + a
   verify mode for its commands; each new ADR needs a decision with
   consequences; each new reference table needs a generator (never a hand
   table of code facts).
3. Revisit the static-site question (Alternative C) once: with content +
   freshness proven, evaluate VitePress purely on reading ergonomics —
   the structure already fits.
4. Feed Idea 5: `release.md` + changelog process cross-link; feed Idea 1:
   `CONTRIBUTING.md`'s project map links the generated registry reference.
5. Sunset check: six months out, audit the archive boundary — has any
   frozen page been silently treated as guidance? Has any handbook page
   exceeded 150 lines (split signal)? Has the grandfathered stub allowlist
   shrunk?

**Definition of success:** every common contributor question has a canonical
linkable answer reachable from `docs/README.md` within two clicks; the five
foundational decisions are recorded and cited in at least one subsequent
discussion each; generated references have caught at least one real drift
before a human noticed; and zero merged PRs in the quarter after rollout
break a docs link or ship a hand-written table of code facts.
