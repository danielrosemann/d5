# UNIFICATION — one super-app, one codebase

Goal, set by the user: the repo felt like a pile of small projects. Merge it
into 1 coherent codebase without losing any feature, and document every
decision. This file is that log. The prior `!Coding-Enviroment` port is logged
in `PORT-TO-1-SUPER-APP.md` (frozen); this file covers the unification on top.

User choices (asked before any move): unified monorepo over a full physical
merge into `src/` or a minimal cleanup; SolidJS shell over the static shell;
archive mirrors over keeping or deleting them.

## Target layout

```text
d5/
  app/                  the whole codebase:
    src/                the shell (vanilla JS, zero deps): App.js, store.js,
                        logic.js, trip-data.js, styles.css, tools/*.js
    public/             catalog.json (the registry), trip-assets/, launch/
    index.html          shell entry (loads src/*.js + styles.css, no bundler)
    server.py           the server (src + public at /, segments at /segments)
    segments/<category>/<slug>/   all 140 segments, 12 categories
    d5lang/             the D5 language (C99)
    tools/              check.py, d5lang.py, rename-projects.py + slug-map.json
    Dockerfile          production image (build context: app/)
  docs/                 SHELL.md, INTEGRATION.md, UNIFICATION.md, port reports
  meta-trip/            trip content source
  archive/              app-static/, d5lang-port/, mirrors/, repo-tools/ (frozen)
  generated_images/     loose image assets
```

Decisions D01–D44 describe the unification that produced the `app/` +
`projects/` layout; D45–D48 describe the relayout on top (shell to root,
`projects/` to `segments/`); D49+ describe the move of the whole codebase
into `app/`. The older notes keep their original paths as a dated record.

## Decisions

D01 — Unified monorepo, not a physical merge. Moving all runnable code out of
the 152 folders into one `src/` tree would have broken every embed path, every
history browse, and the infra-pilot CI lanes. The monorepo keeps each project
whole and unifies the shell, the registry, and the commands instead.

D02 — SolidJS is the single shell. The static shell is archived to
`archive/app-static/`. Rationale: components scale better than one global
namespace as the tool count grows, and Vite gives a real production build.
Cost, paid in full: every static-only feature was ported forward (D10) and
every uncommitted static edit was carried over (D11) before the archive move.

D03 — Mirrors archived, not deleted. All 6,949 tracked `*.goose`/`*.zimbu`
files moved to `archive/mirrors/` with relative paths intact, plus the
247-file `d5lang-port/` tree to `archive/d5lang-port/`. Restorable via
`git log --follow`. The two untracked `sprint.d5` mirrors stayed with their
untracked source.

D04 — Twelve provenance categories. The old names already encoded where each
project came from, so the regroup keeps that semantic and only cleans it:
`ai`, `archive`, `games`, `cloud`, `github`, `learning`,
`minecraft-concepts`, `minecraft-plugins`, `websites`, `productivity`,
`business`, `utilities`. Spelling variants of the same collection
(`ai-&-llm-` vs `ai-llm-`, `cloud,…` vs `cloud-`, `personal-…` vs
`personal-&-…`, and so on) merged into one folder each.

D05 — Mechanical slug cleaning, zero editorial renames. Rule, implemented in
`tools/rename-projects.py`: strip the provenance prefix, transliterate umlauts
(ae/oe/ue/ss), `&` → `and`, drop commas and parens, dots/underscores →
hyphens, lowercase ASCII, collapse dashes. Result: 152 moves, 0 collisions.
Inner project layouts untouched.

D06 — One registry: `app/public/catalog.json`, fetched at runtime. The three
copies (`app/catalog.json`, `app/catalog.js`, `app-solid/src/catalog.js`)
became one file. It lives in `public/` rather than being bundled so the same
bytes serve three masters: the shell (fetch once), the speedtest probes, and
`tools/check.py`. Schema unchanged.

D07 — Category display names cleaned. The old strings carried dead subfolder
paths (`…\ai chat website`); the registry now uses the 12 live category names.
Old strings survive in git history and the archive.

D08 — Statuses de-branded and grounded. `ShadowCore` → `d5` everywhere live;
`docs/INTEGRATION.md` statuses for ported/embedded projects now name the real
tool id or entry file instead of repeating the original aspiration.

D09 — `hasReadme`/`hasLicense` recomputed from disk. Five old flags were wrong
(claimed files that do not exist); the regen trusts the filesystem.

D10 — Static-only shell features ported into Solid. The static shell had grown
a Twitter-style experience the Solid port lacked: composer + feed, Explore,
Following, Play, Minecraft, Profile, More, tabs, trending rail, ecosystem
counts. All of it now lives in `app/src/App.jsx`, and the Twitter black theme
is the unified `app/src/styles.css` (plus three classes the components need:
card rows, wide favorite button, trip checklist). The old blue theme is gone
with the archive.

D11 — All uncommitted static edits carried over. Ten modified files were
diffed against HEAD (via raw bytes, since `* -diff` hides content diffs) and
ported: BBCode http(s) guard + Logout button, speedtest local probes, sorting
script escaping, NoteNest per-note salts, snake full-board win, tic-tac-toe
1-based message, pong game-over/restart, hangman single penalty, 2048 up-move
fix, BedWars shop guard, BuildFFA respawn fix, MinigameTemplate sanitizing,
Stream command ordering + three mod gates, verbrauch input guard, and the
+12 KB trip content (sights, videos, extra cards, both languages).

D12 — `catalog.js` wrappers deleted. Both JS copies of the registry are gone
(one lived in the archived shell, one in `app/src/`); the JSON file is the
only source.

D13 — Launch film served, not shelved. `launch/d5-launch-1x1.html` moved to
`app/public/launch/` so dev and prod both serve it, and linked from the More
page. The empty top-level `launch/` folder was removed.

D14 — Trip data unified. `trip-data.js` now holds the full EN+DE datasets
(food and extra included); the stale hardcoded overrides in `Trip.jsx` were
removed. Video links open in a new tab.

D15 — Speedtest probes only shipped files. The download probe moved from the
deleted `catalog.js` to `catalog.json`; ping and upload probes unchanged.

D16 — Dev server mapping slimmed. `vite.config.js` keeps only the `/projects/*`
mapping; the `/app/*`, `/catalog.*`, `/index.html` mappings pointed at the
archived shell and were dropped.

D17 — Production serving is a stdlib Python script. `app/server.py` serves
`app/dist/` at `/` and `projects/` at `/projects`, with traversal guards and
no dependencies. Python, not Node, because the repo already serves with Python
and the runtime image stays small. `npm run preview` and the Dockerfile use
the same script, so local preview matches production.

D18 — One command surface. Root `package.json` declares the `app` workspace:
`dev` (Vite :5173), `build`, `preview` (server.py :3000), `test` (d5lang +
check). The app package was renamed `d5-solid` → `d5`.

D19 — `tools/check.py` replaces `verify_port.py`. The old gate compared two
shells and was already failing (diverged styles, missing lockfile made the
build lane fail too). The new gate validates one shell: catalog shape and
coverage, disk-vs-flag agreement, RUNNABLE/PORTED integrity (every slug
cataloged, every entry file present, every tool id real, sections covering all
57 tools exactly once), import/export resolution, brace balance, style-class
coverage, and a repo-wide sweep for stale pre-unification slugs and mirror
stragglers.

D20 — `tools/d5lang.py` replicates the Makefile. `make` does not exist on the
maintainer's Windows machine, so the script shells the same `gcc` build and
the same two test invocations. CI uses it too. The Makefile stays for humans.

D21 — CI rewritten around one shell. The `node --check` lane died with the
static shell; the build lane moved to `app/` with `npm install` (there is no
lockfile — see follow-ups); d5lang and verify lanes call the new scripts; all
88 infra-pilot path references moved to the new location. Every infra-pilot
service lane is untouched apart from the path move.

D22 — Multi-stage Dockerfile. Node builds `app/`; Python serves `dist` +
`projects` + `server.py`. Same relative layout as the repo, so one server
fits both.

D23 — Archive layout. `mirrors/` (mechanical mirrors, original paths kept),
`d5lang-port/` (the D5 port tree), `repo-tools/` (one-shot merge/port/verify
scripts), `app-static/` (the retired shell). `archive/README.md` explains each
and how to restore from it. Nothing in `archive/` is loaded by app, build, or
CI.

D24 — One-shot scripts retired. `build-docs.ps1` is dead (its
`!Coding-Enviroment` source tree is gone), `merge-shadowcore.ps1` finished its
job, the `port-to-*`/`verify-*` scripts generated what is now archived, and
`verify_port.py` compared shells that are now one. All kept under
`archive/repo-tools/`.

D25 — `services/all.md` removed. It was a tracked-but-empty stub with zero
content to preserve; the folder is gone.

D26 — `generated_images/` stays top-level. The assets are unreferenced by the
app today; moving them into `public/` would bloat every production build.

D27 — `meta-trip/` stays top-level. It is the trip content source; the app
bundles the derived `trip-data.js`.

D28 — `d5lang/` stays top-level. It is a real language package with its own
build, tests, spec, and examples — wired into the root scripts and CI, not
buried.

D29 — Historical docs frozen. The three port reports and
`PORT-TO-1-SUPER-APP.md` describe the past and keep their old paths; the port
log gained a pointer to this file. The consistency gate skips them.

D30 — `docs/INTEGRATION.md` made whole. It covered only 76 of 152 projects;
the missing 76 sections were generated from the registry in the same format.
23 statuses were upgraded to name real tools/embeds. The header was rewritten:
the old "30 embeds" claim was wrong (the registry maps list 9 — now
enumerated), and the tool count is 57 across the nine component files. The old
file lives in git history.

D31 — Big docs remapped mechanically. `README.MD` (79 paths),
`ALL-LICENSES.md` (76), `INTEGRATION.md` (76): every `projects/<old>` path
moved, every live `ShadowCore` became `d5`. Zero old slugs remain outside the
archive (gated).

D32 — `.gitattributes` mostly untouched. The global `* -diff` line is awful
for review but flipping it would rewrite line endings across thousands of
files; deferred to follow-ups. New reviewable files were added explicitly
(`UNIFICATION.md`, the `tools/*.py` scripts, `server.py`, `slug-map.json`,
`archive/README.md`); the peer session's `AGENTS.md` line was kept. Note:
under the repo's pre-existing `* !text` + Windows autocrlf setup, staging the
moves stored LF-normalized blobs while working-tree files keep CRLF — standard
for this repo, not something this task changed.

D33 — Foreign and ignored files left alone. Untracked session material
(`docs/cli-sessions/`, new `generated_images/`, `sprint.d5*`), the ignored
`trajectory-*.json`, `muse-code/`, `.hg/`, `.sl/` were not moved, deleted, or
committed.

D34 — Worked the repo's rules. No new dependencies, no stubs, no code
comments (ported quirk notes survive in the archived originals, which is why
the archive exists), no builds or test runs on the dev machine beyond
read-only Python audits — the one deliberate stretch, because an unaudited
7,000-file move would be worse than a read-only script. Verification by
re-reading plus `check.py`; builds and tests run in CI.

D35 — Build outputs ignored. `app/node_modules/`, `app/dist/`,
`__pycache__/` added to `.gitignore`.

D36 — Branched, not mainlined. The shared checkout sits on
`feature/agent-rules`; this work runs on `feature/unify-super-app` and never
touches `main`. Nothing is committed without the user's word.

D37 — In-app copy updated, not just docs. The seeded feed post and the
trending rail name the new infra-pilot location.

D38 — Provenance headers repointed. The `ported from app/…` headers in the
component files now say `archive/app-static/…` so the pointer still resolves.

D39 — Home follows the static design. The feed home (Continue row + posts +
library link) won over the Solid search home; search lives on Explore, where
the static shell put it.

D40 — Same-kind navigation made reactive. Review found the shell reused page
components when only the route parameter changed (project→project, tool→tool,
trip tab→trip tab, re-querying Explore, go→go): the pages showed stale data
because props were read once. All page components now derive from reactive
props (memos, effects, `Dynamic` for tool views), matching the static shell,
which re-rendered fully on every hash change.

D41 — Dead style hooks removed. Fifteen `class` hooks with no matching CSS
rule and no JS reader (`feed`, `output` ×3, `data` ×6, `poll`, `quoted`,
`replies`, `tile`, `user-image`) were deleted from the JSX. Zero visual
change; the gate now fails on any undefined class.

D42 — Port footers left in place. The `## Goose-Port` / `## Zimbu-Port`
sections the port scripts appended to ~250 READMEs and docs stay: they are
dated stamps of a process that happened, both sides (originals, mirrors) are
preserved, and churning 250 preserved files for cosmetics would violate
"preserve everything". The one exception to the rule is
`d5lang/DOKUMENTATION.md`, which gained a pointer because it documents moved
tooling by path.

D43 — Crude syntax counters scoped to what they can prove. Whole-file paren
counting false-positives on the two quote-containing regex literals in
`Stream.jsx` (in both the old and new file — the edits there are provably
balance-neutral). The gate checks braces and brackets, which pass everywhere,
and leaves real parsing to the CI build.

D44 — Nested-repo gitlinks re-recorded. Five unpopulated nested checkouts
inside the forum project are recorded as gitlinks (no `.gitmodules`, empty on
disk — as before the move). Their index entries were re-added at the new
paths with the same SHAs instead of being dropped.

D45 — Shell collapsed to root. `app/*` moved up one level (`src/`,
`public/`, `index.html`, `vite.config.js`, `server.py`, one merged
`package.json`): the standard Vite single-app shape, no workspace
indirection. `app/README.md` became `docs/SHELL.md`. `d5lang/`, `tools/`,
`docs/`, `meta-trip/` stay top-level — moving them buys nothing, so they are
the rest of the code folders as requested.

D46 — `projects/` became `segments/`, UI included. Disk, registry paths,
embed URLs, CI, and docs all moved; the shelf now says Segments with
`#/segments` + `#/segment/` routes (old `#/catalog`, `#/library`,
`#/project/` kept as aliases). Terminology: disk and UI say segments; prose
may still say project where it reads naturally, since a segment is a project;
the data file keeps the `catalog` name. `segments/` won over
`codebase-segments/` for shorter paths, URLs, and UI labels that match the
disk; renaming once more is cheap if vetoed.

D47 — Config followed the layout. `server.py` and `vite.config.js` map
`/segments` from the repo root; `check.py` points at the new paths; the
Dockerfile uses explicit COPYs plus a slim `.dockerignore`; CI lanes run at
root and dependabot watches `/`.

D48 — Segment consumers swept and fixed. A repo-wide sweep for references
escaping a segment's own folder found exactly one live consumer: the Discord
bot, which loads the registry at runtime. Its search path was repointed to
`public/catalog.json` (it had silently missed since the shell move) and its
docs updated. Everything else matched is internal to its own segment
(relative imports, own API routes, foreign URLs).

D49 — Whole codebase into `app/`. `src/`, `public/`, `segments/`, `d5lang/`,
`tools/`, `server.py`, `index.html`, `vite.config.js`, `package.json`,
`Dockerfile`, `.dockerignore` moved under `app/`; the repo root keeps `docs/`,
`archive/`, `README.MD`, the licenses, the meta docs, and `.github`. Scope was
asked first: code only won over docs+archive and literally everything,
so the root still reads as a normal repo around the one code folder.

D50 — One subtree, zero internal breakage. Everything moved together with
its relative layout intact, so `catalog.json` paths, `/segments` URLs,
`server.py`, `vite.config.js`, the Discord bot registry search, `d5lang.py`,
and `rename-projects.py` needed no changes at all. Only repo-root-relative
references moved: CI paths, dependabot directories, `.gitattributes`,
`.gitignore`, and doc prose.

D51 — Catalog paths are relative to `app/`. Registry values stay
`segments/<category>/<slug>`; `check.py` resolves them under `app/` while its
stale-slug sweep still covers the whole repo via a new `REPO` root. npm
commands run from `app/` (CI sets `working-directory`); the Python tools
resolve from `__file__`, so they run from anywhere.

D52 — Docker context is `app/`. `Dockerfile` moved with the code, so its
COPY lines are unchanged; `archive/` left `.dockerignore` because it is
outside the context now. `docker build app/` is the new invocation.

D53 — Exact-duplicate segments collapsed, 152 → 140. Twelve pairs of byte-identical
segment trees were found by hashing every file; each pair merged into one keeper,
the other tree deleted. Keeper rules: a shell-referenced slug wins (browser-game
feeds the embed); where both twins were PORTED keys, one key stayed; otherwise the
shorter/clearer slug won and family coherence broke ties (ai-chat-website-chat
rejoins its family; the ConnectHub tree kept its own name over lobby-system; the
ASCII kilometerzaehler over the umlaut leftover). Catalog, shell keys, README,
INTEGRATION, and ALL-LICENSES dropped the losers together; the duplicate license
texts were verified identical before removal.

D54 — Committed dependency and cache trees removed. One segment carried a full
52 MB Python venv in git (blogforge); two more venvs plus a few __pycache__ files
lived on disk untracked — about 5,300 files / 85 MB of regenerable,
platform-locked weight, deleted after verifying each app still resolves its deps
(requirements/pyproject manifests kept; the todo app imports stdlib only, so its
venv served nothing). Two build/ folders that looked like output turned out to hold
build scripts plus a pom and were kept.

D55 — Counts follow the merge. Shell copy, package description, docs, and the
launch film stats line now say 140; the film historical 152-separate-places line
stays as history. The film 30-embedded/48-tools numbers were already stale before
this task (9 embeds, 57 tools) and are untouched. check.py needed no changes —
it validates catalog-vs-disk generically.

D56 — Two web candidates ported native: Orb Runner + OS Picker. gpt-5-mini-game
(a Phaser orbit-dodger) rewritten as dependency-free canvas with the same rules,
speeds, spawn mix, difficulty ramp, high score, and WebAudio synth; Phaser removed
rather than vendored. 10billionvaluation (an OS-picker quiz hiding behind a joke
name) ported with questions, scoring, and explanations verbatim. Deliberate
deviations: audio starts on first tap (autoplay policy), the quiz alert() became
inline text, both gained the shell-standard restart button. Also dropped: the
original's dead speed term (min(0, positive), always zero) — behavior-identical.
Rates retuned ~12x slower (orbit ~4 s, rocks 130–230 px/s): the original's
per-millisecond numbers play back as a 0.3 s orbit blur, unplayable as written.

D57 — Shooter + CCNA quiz ported native. shooter-html-css-javascript-and-python
(browser, pygame, BetterShooter versions) merged into one canvas port: browser
controls (arrows + space), BetterShooter rules (bullet hits, player collision, game
over). Kept quirks: the 50 px effective bullet box (swapped args in
detect_collision), score-on-dodge. The README claims the game ends when an enemy
reaches the bottom, but all three code versions score on pass — the port follows
the code. fun-ccna-learning ported with its 14-quiz/79-question bank verbatim into
app/src/ccna-data.js; fixed two original bugs (score never counted — always
failed; undefined isLastQuestion threw on every question) and finally shows the
shipped explanations in a results review.

D58 — Shell dependencies removed, rewritten vanilla. The last three shell
dependencies (solid-js, vite, vite-plugin-solid) are gone: `app/src/*.jsx`
converted 1:1 to dependency-free ES modules (`App.js`, `tools/*.js`), the
browser loads them directly, and `server.py` serves `src/` + `public/` +
`segments/` with no build step — the same server for local dev, CI smoke, and
the single-stage Dockerfile. `package.json` and `vite.config.js` deleted; no
Node on the machine or in the image anymore. `check.py` now parses `App.js`,
checks `*.js`, and regresses the zero-dependency state (no jsx/manifest/vite
config/solid/vite imports/node_modules). Docs, CI lane, and Dockerfile follow.
Fixed en passant: Stream.jsx never parsed (duplicate `const lastSent` — the
Solid app was broken at HEAD), and the guestbook DM recorder leaked its mic
timer on navigation. localStorage keys and UI copy unchanged.

D59 — Source-only segment manifests trimmed to imported deps. Audited all 41
package.json, 21 requirements files, and 28 pom.xml files against actual
imports (plus config/script/URI/implicit-framework evidence) and removed 144
unreferenced entries: template bloat (zod, resolvers, date-fns, dnd-kit, …),
dead test/build leaves, unused drivers. Deliberately kept: framework-implicit
packages (react-dom/sharp/eslint under next, postcss under tailwind), runner
CLIs (gunicorn, uvicorn, pytest*), URI-loaded drivers (mysqlclient, psycopg,
sqlite-jdbc), @types, unknown-map Maven artifacts, and META-INF build-artifact
poms. package-lock.json files stripped with transitive-closure safety (CI-covered
infra-pilot services included); bun/pnpm locks left stale (not safely
hand-editable, no CI consumes them). Rebuilt the 0-byte tamagotchi backend
manifest from observed requires; removed an unimported VaultAPI line from
sessionlock's gradle file. No segment source code touched.

## Verification

`python tools/check.py` → ALL OK (152 catalog entries valid and complete,
registry↔disk agreement both ways, flags match disk, RUNNABLE/PORTED
integrity with all entry files present, 57 tools covered by sections exactly
once, all 58 component imports resolve, balances hold, every style hook
defined, zero stale pre-unification slugs outside the archive, zero mirror
stragglers). Move counts: 6,949 mirrors + 247 d5lang-port files + 152 projects
relocated with 0 collisions and 0 missing; 67 registry keys + all doc paths
remapped with 0 leftovers. Every authored file was re-read in full before
finishing. Relayout re-verified the same way: gate ALL OK after the moves,
all 152 catalog paths resolve under `segments/`, one live cross-segment
consumer found and fixed, no stale `app/` or `projects/` references outside
frozen history. NOT run here: `npm run build` (no Node on this machine —
first CI run on the branch is the real build proof), `tools/d5lang.py` (repo
rule: no builds on the dev machine; same CI run covers it), the app in a
browser.

The `app/` move re-verified the same way: every moved file byte-identical
(7,636 files at R100; the only content changes are the two intentional
ones: `check.py` +4 lines, `.dockerignore` −1 line), all 140 catalog paths
resolve under
`app/segments/`, the five forum gitlinks kept their SHAs, no repo-root
reference still points at the old layout, and the full diff was re-read.
NOT run here, same as before: `npm run build`, `tools/d5lang.py`, the app in
a browser — first CI run on the branch proves those.

## Follow-ups (not this task)

- The old `package-lock.json` / `npm ci` follow-up is dead with the
  dependencies: there is no Node manifest anymore.
- Watch the first CI run on this branch: it is the first ever green serve of
  the dependency-free shell plus the d5lang and consistency lanes.
- Consider migrating `.gitattributes` off `* -diff` (needs a planned,
  line-ending-aware pass — see D32).
- The remaining "Standalone for now" statuses in `docs/INTEGRATION.md` are
  aspirations carried over from the merge; upgrade them as ports land.
- The user's standing note atop `README.MD` (slim the 277 KB README into a
  short product page + separate project docs; chats/groups after the Twitter
  core works) is still open and deliberately untouched here.

## Working reference

```powershell
cd app
python server.py            # shell on :3000 (same as Docker)
python tools/d5lang.py      # d5lang build+test
python tools/check.py       # consistency gate (also a CI lane)
$env:PORT=4000; python server.py   # serve on another port
```

Adding a segment: create `app/segments/<category>/<slug>/` (lowercase ASCII,
hyphens; one of the 12 categories), append the same-shaped entry to
`app/public/catalog.json` (registry `path` stays `segments/...`, resolved
under `app/`), add the README index row, run `app/tools/check.py`.
`app/tools/rename-projects.py --apply` already ran; it and `slug-map.json`
stay as the permanent record of the regroup (paths rebased to `segments/`).
