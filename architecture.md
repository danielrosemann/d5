# d5 — Architecture

d5 is one super-app: a single dependency-free shell whose surfaces are the 140
segments. Status, identity, and data flow through that shell: the catalog is
the shared registry, the native tools are the built-in features, and
`localStorage` keys (`d5:*`) are the currently-shared state layer.

## Layout

| Path | Role |
| --- | --- |
| `d5stack/src/` | The super-app shell source — dependency-free vanilla JS, Twitter-like 3-column layout, hash routing (`#/`, `#/explore`, `#/segments`, `#/segment/<slug>`, `#/tools`, `#/tool/<id>`, `#/play`, `#/minecraft`, `#/profile`, `#/more`, `#/following`, `#/go/<code>`). `python server.py` (from `d5stack/`) serves it on :3000, same as Docker; there is no build step. Shell guide: `docs/SHELL.md`. |
| `d5stack/public/catalog.json` | The single ecosystem registry (140 entries: slug, name, category, stack, status, path, hasReadme, hasLicense). Fetched once at startup; also the speedtest probe target and the file `d5stack/tools/check.py` validates. |
| `d5stack/public/launch/` | The 1:1 launch film, linked from the More page. |
| `d5stack/server.py` | Dependency-free server: shell (`d5stack/index.html` + `d5stack/src/`) and `d5stack/public/` at `/`, `d5stack/segments/` at `/segments`. Same server local dev and the Dockerfile use. |
| `d5stack/index.html` | Single-app root: loads `/src/index.js` + `/src/styles.css`; no bundler, no manifest. |
| `d5stack/segments/<category>/<slug>/` | Source of truth for all 140 segments in 12 categories (`ai`, `archive`, `games`, `cloud`, `github`, `learning`, `minecraft-concepts`, `minecraft-plugins`, `websites`, `productivity`, `business`, `utilities`). Static web segments are embedded surfaces via iframe (entries listed as `RUNNABLE` in `d5stack/src/App.js`); ported desktop/server segments run as native in-browser features under `#/tools`; everything else is source-only with an in-app source view and a stated reason (`sourceWhy()` in `d5stack/src/App.js`). Per-segment status in `docs/INTEGRATION.md`. |
| `d5stack/d5lang/` | The D5 language — a small C99 interpreter/compiler (`d5lang.c`, built with plain `gcc`: `python d5stack/tools/d5lang.py`, or `make -C d5stack/d5lang build` where make exists). Spec in `d5stack/d5lang/spec/`; examples in `d5stack/d5lang/examples/`. |
| `d5stack/tools/` | Repo tooling: `check.py` (consistency gate, runs in CI), `d5lang.py` (d5lang build+test without make), `rename-projects.py` + `slug-map.json` (record of the regroup). |
| `docs/` | Shell guide (`SHELL.md`), integration status (`INTEGRATION.md`), unification decision log (`UNIFICATION.md`), historical port reports (`D5-PORT-REPORT.md`, `GOOSE-PORT-REPORT.md`, `ZIMBU-PORT-REPORT.md`). |
| `meta-trip/` | Trip content source for the Trip tool (EN + `de/`). |
| `generated_images/` | Loose image assets, currently unreferenced by the app. |
| `archive/` | Retired but preserved: `app-static/` (the old framework-free shell), `d5lang-port/` (D5-language port tree), `mirrors/` (all 6,949 `*.goose`/`*.zimbu` mechanical mirrors), `repo-tools/` (one-shot merge/port scripts). Nothing here is loaded by the app, build, or CI. See `archive/README.md`. |
| `.github/workflows/` | CI (`.github/workflows/ci.yml`): build the shell, build+test `d5stack/d5lang/`, `check.py` consistency, plus the full infra-pilot service lanes. |

## Runtime data flow (super-app shell)

`d5stack/index.html` → `d5stack/src/index.js` → `d5stack/src/App.js` (router) → `d5stack/public/catalog.json` (segment registry) + per-area components (`d5stack/src/tools/*.js`, `d5stack/src/logic.js`, `d5stack/src/store.js`, `d5stack/src/trip-data.js`). Embedded surfaces load from `/segments/<category>/<slug>/…` URLs, which `d5stack/server.py` maps to the repo's `d5stack/segments/`. Native features persist via `localStorage` under the shared `d5:` prefix (`storeGet`/`storeSet` helpers) — that prefix is the ecosystem's current connective tissue: one state namespace every feature reads/writes. Ports replace server backends (MySQL/SQLite/PHP/Flask) with `localStorage` + WebCrypto where noted in `docs/INTEGRATION.md`. A server-backed shared state (profiles, feed, graph) is the natural next step beyond this single-device layer.

## History model

One branch per effort off `main`, full Git history preserved (original project commits came in via `git subtree`; side branches/tags survive under `refs/projects/<project>/`). Restructures keep every file: retired code moved to `archive/`, never deleted.

## Run

```powershell
cd d5stack
python server.py         # shell on :3000 (same as Docker, no build step)
python tools/d5lang.py   # d5lang build+test
python tools/check.py    # consistency gate
```
