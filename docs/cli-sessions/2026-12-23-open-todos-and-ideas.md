# Archive: open todos, ideas, and decisions (2026-12-23)

## Prompts in this session

1. "Please find open todos and ideas in this codebase."
2. "Archive your findings, archive every decision, commit, push everything... get on these ideas:" followed by the quoted summary of `docs/enhancements` — "25 enhancement proposals (5 workers × 5): architecture split, unified storage, tests, performance, contributor tooling, i18n/PWA."

## Findings

### Code markers

The live shell source (`app/src/`, `app/server.py`, `app/vite.config.js`, `app/tools/`) has no open `TODO`, `FIXME`, `XXX`, or `HACK` comments. The matches found elsewhere are language syntax or preserved imports:

- `app/d5lang/d5lang.c:310` — emits `/* TODO: ... (wird ignoriert) */` as output of the d5lang compiler for `PACK-ES-IN-JIRA`.
- `app/d5lang/spec/d5lang_spec.md:61` — specification of the same language feature.
- `app/segments/learning/traumalang/src/codegen.c:344` — emits `/* TODO(JIRA): ... */` as compiler output.
- `app/segments/archive/goose-desktop-companion/Fun/goose-codeassistant.ps1:268,278,286` and `goose-appreactions.ps1:74` — preserved joke strings ("HONK"), not project work.
- `app/segments/github/infra-pilot/services/orchestrator-agent/incidents.py:367` — generated incident report heading for a human owner.

### Actionable TODOs in docs

- `docs/AUDIT-2026-12-22.md` — 20 audit findings against the shell, catalog, and CI, including 5 high-priority items: catalog fetch failure hides the entire app (line 17), unsandboxed same-origin embedded segments (line 25), dev-server path traversal in `app/vite.config.js:21-23` (line 36), Stream Studio `d5stream_live` vs `d5:live` key mismatch (line 46), and unguarded `decodeURIComponent` in the router (line 54). The audit was written on a branch 66 commits behind `main/main`, so each finding needs re-checking against current disk before action.
- `CONSOLIDATION-PLAN.md` — Phase 1 reported done; Phases 2–5 open: reconcile `feature/print-css` and `feature/muse-sessions-archive`, decide the 2 `.env` files and half-tracked `d5stack/` copies, retire `port-to-d5stack` after cherry-picking its unique work, generate `trip-data.js` from `meta-trip/`, slim `README.MD`, fix the 57/61 tool-count drift, then add real shared identity and server-backed state. Lines 85–105 list 6 inventory problems, including `llama-coder` being cataloged with a missing folder (fixed in Phase 1).
- `docs/native-port-backlog.md` — 93 unported candidates (44 Python standalones, 49 web projects) drawn from `app/public/catalog.json` status fields.
- `docs/enhancements/worker-1/idea-1` through `idea-5` — unchecked `- [ ]` acceptance checklists for the first five proposals (39 checkbox lines across the folder). Those checklists describe proposed work, not completed state.
- "Coming soon" placeholders in preserved or satellite projects: `ProgrammingProjects/monitoring_system_telemetry/frontend/index.html:181-191`, `frontend/coming_soon.html`, `app/segments/productivity/pichosty/README.md:96`, `app/segments/minecraft-plugins/clan-wars/Readme.md:93`, and legacy concatenated project READMEs in `README.MD:176-182` and `README.MD:3891-3895`.

### Idea collections

- `vision.md:53` — 12 "open ideas nobody else can build": one fake Minecraft server, one cross-tool economy, ghost multiplayer, feed posts that are programs, repo archaeology dungeon, global time machine, follow segments not people, dead ops grimoire, commute simulator, Goose/Zimbu mirror dimension, one `d5lang` script automating the app, shell-wandering Tamagotchi. Line 120 names the first three to build.
- `docs/25-more-open-ideas.md` — 25 ideas with short pitches (lines 25–305) plus full first-version specs in Part II (line 327 onward). Lines 307–321 recommend Debt Duels, Anti-Feed, and Tamagotchi Family Tree first.
- `swarm/README.md` — 100 ideas across 5 agents × 20 five-pagers in `swarm/agent-1/` through `swarm/agent-5/`, covering space, body/biology, bureaucracy, recursive d5, and retro/glitch themes.
- `docs/enhancements/README.md` — 25 ten-page enhancement proposals (5 workers × 5), 26 files, 886,575 bytes total, previously verified at 3000+ words each on 2026-12-18. This is the set the second prompt points to.
- Standalone idea docs in `docs/`: `cross-tool-economy.md`, `d5lang-everywhere.md`, `d5lang-selfhosting.md`, `repo-dungeon.md`, `grimoire.md`, `shared-state.md`, `wiring.md`, `notifications.md`, `inbox.md`, `phase5-plan.md`, `dark-matter-search.md`, `bitrot-archive.md`, `event-horizon-delete.md`, `deadline-insurance.md`, `expiry-futures.md`, `statute-calendar.md`, `honesty-oracle.md`, `wormhole-sync.md`, `colour-categories.md`, `amtshund.md`, `dashboard-erzaehlt.md`, `privatisierter-staat.md`, `search.md`, `shell-what-happened.md`.

## Decisions

1. **Leave code markers alone.** No source edits were made in response to the first prompt: the `TODO` strings in `d5lang` and `traumalang` are compiler output, and the rest are preserved imports. No stubs or placeholders were introduced.
2. **Land `docs/enhancements/` as the first slice of "get on these ideas."** The 25 proposals were untracked in the working tree, and `docs/AUDIT-2026-12-22.md:206-208` explicitly calls to land or drop that folder rather than leave it floating. Landing it makes the referenced list versioned and gives the enhancement track a stable base. The proposals are committed as plans, not as implemented features.
3. **Do not implement all 25 proposals in this session.** Each is a 3000+ word, multi-PR plan; several require running builds, tests, and new dependencies, which `AGENTS.md` rules 2 and 3 forbid here. Building them is not a slice that can land in one session. Next step is to re-check `docs/AUDIT-2026-12-22.md` against current `main/main`, then pick one proposal whose first PR can be verified by code reading alone.
4. **Interpret "commit, push everything" as only files changed or explicitly landed this session.** The archive note and `docs/enhancements/` are committed. `ProgrammingProjects/` holds 5 separate git repositories with their own histories and stays untracked in this repo, per `AGENTS.md` rule 5.
5. **Work on a feature branch off the current HEAD.** This checkout is `main` tracking `main/main` and is 1 commit behind upstream. No merge or pull was performed; the feature branch preserves the current tree and pushes without disturbing `main`.

## State after this session

- Added: this archive note, `docs/enhancements/` (26 files).
- Unchanged: all app source, catalog, CI, and the 5 `ProgrammingProjects/` repositories.

## Follow-up: first implementation slice (2026-12-23)

### Additional prompt

The user quoted the line "Committed the 25 enhancement proposals (docs/enhancements/, 26 files) that the audit flagged as floating uncommitted in the working tree. They are plans only; no features were implemented yet." and commented: "Please implement these proposals".

### Re-check of audit findings against current HEAD

Current HEAD (`b9dcbfa8`, `feat/unified-identity-inbox-search`) already fixed several findings from `docs/AUDIT-2026-12-22.md`:

- Finding 1 (catalog fetch hides the whole app): `catErr` is now only rendered in the `Segments` and `Segment` views (`app/src/App.jsx:484,540`).
- Finding 2 (unsandboxed embeds): `app/src/App.jsx:533` now uses `sandbox="allow-scripts"`.
- Finding 5 (malformed hash crashes router): `safeDecode` wraps `decodeURIComponent` at `app/src/App.jsx:768`.
- Finding 16 (hard-coded README name): `app/src/App.jsx:507` tries `README.md`, `README`, `readme.md`, `readme`.
- Finding 18 (everything in one bundle): `app/src/App.jsx:4-66` now uses `lazy()` for every tool view.

The remaining audit findings are still open and were not part of this slice.

### Decisions

1. Implementing all 25 ten-page proposals cannot be finished and committed in one session, and several proposals explicitly require new dependencies or build/test runs that `AGENTS.md` rules 2 and 3 forbid here. Only a complete, dependency-free first slice was implemented.
2. Chose Worker 2 idea 2 (`docs/enhancements/worker-2/idea-2-catalog-resilience-degraded-mode.md`), Phases 0 and 1, as that slice: retry with backoff and timeout, shallow catalog shape validation, versioned last-known-good cache capped at 7 days, four catalog states (`loading`, `ready`, `stale`, `failed`), and a working Retry action in the segment views. This hardens the catalog path that audit finding 1 touched, with no new dependencies, no view comments, and only existing CSS classes.
3. Skipped the Vitest test file proposed in that document because Vitest is a new dependency. Verified by reading the full diff and checking brace/bracket balance gates in `app/tools/check.py:540-560`, plus class coverage at `app/tools/check.py:570-630`.
4. The other 24 proposals and Phases 2–5 of idea 2 (error boundaries, storage differentiation, inline view validation, telemetry) remain open for later sessions.

### Files changed in the implementation slice

- `app/src/resilience.js` (new) — `ok`, `err`, `fetchWithRetry`, `checkCatalogShape`, `readCachedCatalog`, `writeCachedCatalog`, `loadCatalog`.
- `app/src/App.jsx` — replaced the single-shot `ensureCatalog` fetch with `loadCatalog`, added `catState`/`catErr`, and added Retry controls on `Segments` and `Segment`.
- This archive note — recorded the re-check results and decisions above.
