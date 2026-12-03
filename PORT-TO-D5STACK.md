# PORT-TO-D5STACK — decision log

Goal: the whole d5 app lives in `d5stack/` as its single home. The old
`app/` tree is archived, every reference is updated, and every decision
taken along the way is recorded below. Nothing is deleted to make room.

Pre-state (read from the working tree before the move): 140 segment
directories under `app/segments/`, 140 entries in `app/public/catalog.json`,
5665 files under `app/`. Branch `feature/woodland-house-images`.

## Target layout

```text
d5stack/
  index.html        shell entry (was app/index.html)
  server.py         stdlib-only server (was app/server.py)
  Dockerfile        container build (was app/Dockerfile)
  .dockerignore     (was app/.dockerignore)
  src/              shell source incl. App.js + tools/ (was app/src/)
  public/           catalog.json + trip-assets + launch (was app/public/)
  segments/         all 140 segments (was app/segments/)
  d5lang/           the D5 language (was app/d5lang/)
  tools/            check.py, d5lang.py, new-segment.py,
                    rename-projects.py + slug-map.json
  README.md         guide to the new home
```

## Decisions

D1. Scope is the runnable app (the entire `app/` tree). Repo-level
content stays at root: `docs/`, `meta-trip/`, `generated_images/`,
`.github/`, and the root files. Rationale: the repo root must keep
`.git`, `.github`, and the licenses; `docs/` holds frozen history and
session logs; `meta-trip/` and `generated_images/` are referenced by
root-relative paths in user-visible strings (`app/src/trip-data.js`)
and prose. `d5stack/` is the app home, not a second repo root.

D2. Direction is `app/` into `d5stack/`, per the request. The starter
template already in `d5stack/` is absorbed, not the other way round.

D3. The starter placeholders are dropped, not archived: the minimal
`src/app.js`, `src/tools/hello.js`, `segments/hello-static/`,
`segments/hello-native/`, the 2-entry catalog, and the template
`tools/check.py`. Rationale: uncommitted scaffolding from the previous
session, superseded by the real shell; `new-segment.py` regenerates
equivalents on demand.

D4. Real files win over template copies verbatim: `index.html`,
`server.py`, `src/index.js`, `src/store.js`, `src/styles.css`,
`public/catalog.json`. Rationale: tested code wins over its mirror.

D5. `App.js` keeps its name. Rationale: minimal diff; `check.py` and
CI address `src/App.js` explicitly.

D6. `tools/check.py` is the real gate moved verbatim, except its
user-visible label `no node_modules in app`, which now reads
`no node_modules in d5stack`. Rationale: the gate encodes proven
contracts (RUNNABLE/PORTED parsing, SECTIONS coverage, slug-map scan);
only the stale label is touched.

D7. `tools/new-segment.py` is kept and adapted to the real registries.
The `RUNNABLE` / `PORTED` / `TOOLS` anchors and the
`import { esc } from "./store.js";` anchor were verified present in
the real `App.js`, so insertion points are unchanged. Two changes:
new native tools are appended to a `SECTIONS` list via
`--section` (default `everyday`), because the gate fails tools no
section covers; and the generator emits no comments and carries no
module docstring (usage lives in argparse help), per AGENTS.md rule 8.
Generated native tools are a minimal persisted counter plus note, so
the dropped hello example survives as a pattern.

D8. `server.py` stays byte-identical to the app's, including the `d5`
server version string. Rationale: the product is still d5; a cosmetic
rename buys nothing.

D9. `Dockerfile` and `.dockerignore` move unchanged. All their paths
are relative.

D10. `d5lang/` moves whole: source, spec, examples, tests, and the
built binary. `tools/d5lang.py` resolves it relatively and is
unchanged.

D11. `rename-projects.py` and `slug-map.json` move as a frozen record
of the regroup, unchanged.

D12. All 140 segment directories move whole, including the tracked
`.env` files the repo keeps on purpose. Catalog `path` values are
already `segments/`-relative, so the registry needs no content change.

D13. `docs/` stays at root. `SHELL.md` and `INTEGRATION.md` get
path-only updates (`app/` to `d5stack/`). `UNIFICATION.md`, the port
reports, `cli-sessions/`, and the two guide docs stay byte-identical:
frozen history and logs are not rewritten.

D14. The launch film stays byte-identical. It is a finished artifact;
its embedded counts are already historical, which confirms it is not
live documentation.

D15. `PORT-TO-1-SUPER-APP.md` stays byte-identical (frozen log), and
so do the `merged at` provenance lines in `ALL-LICENSES.md` (they
record where history placed the files). The single live pointer in
`ALL-LICENSES.md` (line 3, where license files `stay`) moves to
`d5stack/segments/`.

D16. Root live docs (`architecture.md`, `vision.md`, `memory.md`,
`README.MD`) get path-only updates. Stale non-path claims found
while editing are left alone as out of scope.

D17. CI paths move `app/` to `d5stack/` in `ci.yml`,
`screenshots.yml`, `pr-vote-merge.yml`, and `dependabot.yml`.
`release.yml` and `reusable-node-service.yml` have no `app/` references
and are untouched. The dependabot `/app` npm entry is updated
mechanically although its underlying staleness is out of scope.

D18. `.gitattributes`: the `app/` lines become `d5stack/` lines,
including the four LFS lines for the python-programming JSON files.
The over-broad `d5stack/** text diff` line from the starter session is
replaced with targeted lines; `d5stack/src/**`, `index.html`,
`Dockerfile`, and `catalog.json` become diffable, which the old
`app/src/` never was. Segments stay non-diff by default, as before.
Amendment: the archive copy needs the same four LFS lines, otherwise
GitHub rejects the 113 MB chat.json on push. Fixed by amending the
still-unpushed commit before the first push went through.

D19. `.gitignore`: `app/tools/__pycache__/` becomes
`d5stack/tools/__pycache__/`.

D20. The old tree moves to `archive/app-pre-d5stack/` only after its
content is verified in the new home, with a note appended to
`archive/README.md` per repo convention. `archive/` is in the gate's
skip list, so the retired copy trips no check.

D21. No builds, tests, or app runs on this machine, per AGENTS.md
rule 2. Verification is by reading: registry anchors traced, a
relative-path audit of the runtime (no `app/` string in shell, tools,
server, segments self-refs, or d5lang), and a full diff re-read.

D22. The port lands on a feature branch with only touched paths
committed. The commit necessarily snapshots in-flight working-tree
content as moved; unrelated dirt stays out of the commit.

## Execution record

Copy step: starter placeholders removed, then the whole `app/` tree
copied into `d5stack/`. Counts after the copy: 140 segment
directories, 140 catalog entries, 5667 files under `d5stack/` (5665
moved plus `README.md` and `tools/new-segment.py`). Spot-reads of
`src/App.js`, `tools/check.py`, `Dockerfile`, and `catalog.json`
confirmed intact copies.

Archive step: `app/` moved to `archive/app-pre-d5stack/` (5665 files),
`app/` no longer exists.

Reference step: mechanical `app/` to `d5stack/` replacements per file:
README.MD 76, INTEGRATION.md 163, SHELL.md 25, architecture.md 31 plus
one `make -C` path fixed by hand, vision.md 7, memory.md 11, ci.yml 99,
screenshots.yml 14, pr-vote-merge.yml 1, dependabot.yml 5. Byte-faithful
edits (ASCII patterns only, BOM and line endings preserved); the
mojibake on README.MD:1823 predates the edit (verified against a
pre-edit backup).

Leftover `app/` strings were each classified: two inside concatenated
project READMEs (their own internal paths, not repo paths), bare
`` `app` `` mentions in old project READMEs, the frozen launch-film
subtitle (D14), the CI job id `app:` (kept: stable key, display name
`serve (shell)` is accurate), and prose (`web app`, `the app`).

Lane: feature branch `port-to-d5stack`, only touched paths committed.
No build, test, or app run on this machine (D21).
