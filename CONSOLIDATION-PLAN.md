# d5 consolidation plan

Goal: one super app, one easy codebase, zero lost features. The shell already
exists and works. What is left is satellites: duplicate trees, empty residue,
branches pulling in two directions, and docs that drifted from disk. This file
lists every piece, where it fits, and the order to fold it in, smallest risk
first.

Rules for every phase: merge or archive, never delete. No new dependencies.
Commit and push after each phase with a short report of what moved and what is
still separate.

## Where things stand

`app/` is the app: a SolidJS shell, one segment registry, 140 segments, the
d5lang language, a consistency gate, and CI lanes. Around it orbit half-tracked
copies, an empty session skeleton, unreferenced images, a parallel session's
`feature/print-css` branch (print stylesheet, tracked residue, session notes),
and a second live line on the `port-to-d5stack` branch that renames `app/` to
`d5stack/` and rewrites the shell dependency-free. The plan below keeps the
main line (`app/`), reconciles with the parallel session, and cherry-picks the
other line's unique features before retiring it.

## Inventory

### The shell and its shared layers

| Piece | What it does | State | Fit into one shell |
|---|---|---|---|
| `app/src/` | SolidJS + Vite shell, 3-column Twitter layout, 61 tools in 4 sections | Live, on disk and in CI | Already the shell; keep |
| `app/public/catalog.json` | The one registry: 140 entries (slug, name, category, stack, status, path, flags) | Live, except one entry points at a missing folder (see problems) | Already shared; fix the gap |
| Routing | Hash routes: `#/`, `#/explore`, `#/segments`, `#/segment/<slug>`, `#/tools`, `#/tool/<id>`, `#/play`, `#/minecraft`, `#/profile`, `#/more`, `#/following`, `#/go/<code>`, plus `#/catalog`, `#/library`, `#/project/<slug>` aliases | Live in `app/src/App.jsx` | New surfaces arrive as routes plus a catalog entry |
| Shared UI | Tool cards, feed cards, rails, sections (Everyday, Play, Minecraft, Worlds) | Live | New ports reuse these; no per-tool chrome |
| Auth | Login Demo (`#/tool/signin`): local demo only, no accounts | Demo | Later phase: one real identity for profile, feed, guestbook |
| Shared data | `localStorage` under the `d5:` prefix via `app/src/store.js` (`storeGet`/`storeSet`); favorites, recents, feed, trip checklist | Live, single-device | Later phase: server-backed profiles, feed, sync |
| `app/server.py` | Dependency-free production server: `dist/` at `/`, `segments/` at `/segments` | Live, used by preview and Docker | Keep as the one server |
| `app/tools/check.py` | Consistency gate: catalog shape, disk agreement, RUNNABLE/PORTED integrity, section coverage, stale slugs, mirror stragglers | Live in CI, currently failing (see problems) | Keep as the merger's referee |
| CI (`.github/workflows/ci.yml`) | Shell build, d5lang build+test, check.py, plus the infra-pilot service lanes | Live | Keep; every phase must keep it green |

### The 140 segments in 12 categories

Native = runs in the browser as a tool (`#/tool/<id>`). Embed = static pages
shown in an iframe. Source = browsable source with a stated reason it cannot
run yet. Per-segment detail stays in `docs/INTEGRATION.md`.

| Category | Total | Native | Embed | Source-only | Fit |
|---|---|---|---|---|---|
| AI & LLM | 11 | 1 | 0 | 10 | Ports later; bots stay source (need tokens) |
| Archive | 20 | 10 | 1 | 9 | Small Python tools port cheaply |
| Browser Games | 13 | 10 | 2 | 1 | Nearly done; web games port 1:1 |
| Cloud & SaaS | 10 | 0 | 1 | 9 | Server-backed; ports need storage answers first |
| GitHub | 14 | 1 | 1 | 12 | infra-pilot keeps its own CI lanes, stays a module |
| Learning | 9 | 2 | 0 | 7 | Quiz content ports as data, like the CCNA bank |
| Minecraft Plugins | 23 | 23 | 0 | 0 | Done; all are native rewrites |
| Minecraft Concepts | 5 | 2 | 0 | 3 | Concepts become data for the MC pages |
| Websites | 9 | 0 | 1 | 8 | Static ones embed; built-app stubs do not |
| Productivity | 9 | 3 | 0 | 6 | Port with localStorage backends |
| Business | 8 | 1 | 2 | 5 | Same as productivity |
| Utilities | 9 | 4 | 1 | 4 | Same as productivity |

Totals: 57 native mappings (56 unique tools, one id shared), 9 embeds,
74 source-only. The shell's own extras (Trip, Theme Park, Stream Studio,
NoteNest, Edge decoder) bring the tool count to 61.

### Satellites

| Piece | What it does | State | Fit |
|---|---|---|---|
| `app/d5lang/` | The D5 language: C99 interpreter, spec, examples, tests (22 files) | Live, CI-covered | Stays in `app/`; nothing to merge |
| `meta-trip/` | Trip content source: 87 EN files plus German mirrors (106 tracked) | Live source; app bundles the derived `trip-data.js` | Later phase: generate `trip-data.js` from it instead of hand-syncing |
| `archive/` (tracked) | Retired shells, D5 port tree, 6,949 mirrors, one-shot scripts | Frozen, not loaded by app/build/CI | Keep frozen; future retirements land here |
| `d5stack/` (split) | Hollow skeleton: empty src/tools/public, segment scraps (IDE files, caches, 2 `.env`), a venv plus build artifacts under `d5lang/` | 49 files tracked on `feature/print-css` by a parallel session (Dec 17); the venv and leftovers still on disk untracked | Phase 1 merged the 3 goose build scripts into their segment; phase 2 reconciles the rest with that branch |
| `archive/app-pre-d5stack/` (split) | Same shape and file counts as `d5stack/` | Same split: 49 files tracked on `feature/print-css`, leftovers on disk | Same reconciliation as `d5stack/`; verify identical, then keep one |
| `port-to-d5stack` branch | Full `app/` to `d5stack/` rename plus vanilla-JS shell, dice roller, print stylesheet, lab C exercise, `new-segment.py` | Live second line (4,497 files), conflicts with main | Later phase: pick the main line, cherry-pick the unique features, retire the branch |
| `sessions/` | Date/session-id skeleton | Empty here (0 files); the real 8,824 files live on `feature/muse-sessions-archive` | Later phase: merge or drop that branch, remove the skeleton |
| `lab/` | Empty folder | Empty here; a C exercise lives on `port-to-d5stack` | Later phase: exercises become shell pages or segment data |
| `muse-code/` | Ignored local tool state (session index db, history) | Ignored, not repo content | Leave alone forever |
| `generated_images/` | Loose AI images and SVGs | 38 tracked here, 14 more committed on `feature/print-css`; all unreferenced by the app | Later phase: reference or archive; never bloat the build |
| `docs/cli-sessions/` | Session notes | Committed on `feature/print-css` (115 files, Dec 17) | Later phase: keep as log or archive |
| Root docs | `README.MD` (258 KB index), `ALL-LICENSES.md`, `architecture.md`, `vision.md`, `memory.md` | Live; README has a standing note to slim it into a product page | Later phase: slim the README per that note |
| `trajectory-*.json` | 35 MB tool export | Ignored | Leave ignored |
| `.hg/`, `.sl/`, `.eden/`, `.agents/`, `.muse/` | Other-VCS and tool dirs | All empty, all ignored | Leave alone |
| Discord bot segment | Loads the registry at runtime; the only consumer reaching outside its own folder | Live | Keep the registry path stable for it |

## Problems found while inventorying

1. `llama-coder` is cataloged but its folder is missing from `app/segments/ai/`
   (139 folders on disk, 140 entries). `check.py` fails its disk check and then
   crashes listing the missing folder, so the consistency lane cannot pass.
   The segment was imported empty years ago; nothing ever lived there.
2. Three goose build scripts (`build.bat`, `build.sh`, `build.spec`) exist only
   in the untracked `d5stack/` residue while the segment they build lives in
   `app/`. The segment's own folder has the `main.py` and requirements they
   reference.
3. Two `.env` files were committed on `feature/print-css` along with the
   residue. They need a stale-or-secret verdict before that branch merges.
4. The main line (`app/`, SolidJS) and `port-to-d5stack` (`d5stack/`, vanilla
   JS) disagree on the shell's home and stack. The vanilla-shell doc edits are
   committed on `feature/print-css` but still contradict this branch's disk.
   One line must win; the rest becomes cherry-picks.
5. Doc counts drifted: the shell has 61 tools, docs still say 57 (the last four
   ports never updated them).
6. Reviewers note: `git status` shows thousands of modified files, but the file
   hashes match HEAD exactly. That flag dirt comes from the checkout, not from
   edits; `git diff --name-only` shows the real changes.

## Phases

### Phase 1: restore what is missing, touch nothing live

Scope: this plan file, an honest README for the always-empty `llama-coder`
folder plus its catalog flag, and the three goose build scripts copied verbatim
from the residue. No shell code, no routes, no behavior change.

Done when: the catalog and disk agree again, the gate logic traces green, the
full diff is re-read, and the commit (only these files) is pushed.

### Phase 2: reconcile with the parallel session

Scope: sit down with `feature/print-css` (print stylesheet, tracked residue,
session notes, images) and agree what stays: keep, slim, or retire the two
half-tracked copies; stale-or-secret verdict on the 2 `.env` files; venv
leftovers stay out of git either way. Decide the empty `sessions/` skeleton
with `feature/muse-sessions-archive`. Reconcile the vanilla-shell doc edits
with the session that wrote them.

Done when: one agreed home per file, no unexplained weight, docs match disk.

### Phase 3: retire the second line

Scope: confirm the main line wins, then collect the unique work off
`port-to-d5stack` (dice roller, lab exercise, `new-segment.py`,
privatized-state plan; the print stylesheet already lives on app-line
`feature/print-css`, so merge it instead of cherry-picking) and off
`feature/muse-sessions-archive` (merge or drop). Retire the branches.

Done when: one live line, every unique feature kept, retired branches deleted.

### Phase 4: fold the content in

Scope: `generated_images/` (reference or archive), `meta-trip/` as the
generator for `trip-data.js`, slim `README.MD` per its standing note, fix the
57/61 count drift.

Done when: every satellite is referenced, generated, or archived.

### Phase 5: deepen the shared layers

Scope: real shared identity over the login demo, server-backed profiles and
feed over the `d5:` store, then the native-port backlog (44 Python standalones,
48 web candidates). Infra-pilot keeps its own lanes throughout.

Done when: a post, a link, a bill, a note, and a score can reference each
other, per the vision.

## Phase reports

### Phase 1 report

Moved: added `CONSOLIDATION-PLAN.md`; restored
`app/segments/ai/llama-coder/` with an honest README and set its catalog
`hasReadme` flag so the registry matches disk again; copied the three goose
`goose-ui-python/build/` scripts from the untracked residue into their segment.
Still separate: everything in phases 2 to 5, including the `d5stack/` copies
(now half-tracked on parallel branch `feature/print-css`) and the
`port-to-d5stack` branch.
