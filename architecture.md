# d5 — Architecture

d5 is one super-app: a single SolidJS shell whose surfaces are the 152
segments. Status, identity, and data flow through that shell: the catalog is
the shared registry, the native tools are the built-in features, and
`localStorage` keys (`d5:*`) are the currently-shared state layer.

## Layout

| Path | Role |
| --- | --- |
| `src/` | The super-app shell source — SolidJS + Vite, Twitter-like 3-column layout, hash routing (`#/`, `#/explore`, `#/segments`, `#/segment/<slug>`, `#/tools`, `#/tool/<id>`, `#/play`, `#/minecraft`, `#/profile`, `#/more`, `#/following`, `#/go/<code>`). `npm run dev` serves it on :5173; `npm run build` + `npm run preview` serve the production build via `server.py`. Shell guide: `docs/SHELL.md`. |
| `public/catalog.json` | The single ecosystem registry (152 entries: slug, name, category, stack, status, path, hasReadme, hasLicense). Fetched once at startup; also the speedtest probe target and the file `tools/check.py` validates. |
| `public/launch/` | The 1:1 launch film, linked from the More page. |
| `server.py` | Dependency-free production server: `dist/` at `/`, `segments/` at `/segments`. Same server the Dockerfile uses. |
| `index.html`, `vite.config.js`, `package.json` | Single-app roots: Vite entry, dev server (+ `/segments` mapping), the only Node manifest. |
| `segments/<category>/<slug>/` | Source of truth for all 152 segments in 12 categories (`ai`, `archive`, `games`, `cloud`, `github`, `learning`, `minecraft-concepts`, `minecraft-plugins`, `websites`, `productivity`, `business`, `utilities`). Static web segments are embedded surfaces via iframe (entries listed as `RUNNABLE` in `src/App.jsx`); ported desktop/server segments run as native in-browser features under `#/tools`; everything else is source-only with an in-app source view and a stated reason (`sourceWhy()` in `src/App.jsx`). Per-segment status in `docs/INTEGRATION.md`. |
| `d5lang/` | The D5 language — a small C99 interpreter/compiler (`d5lang.c`, built with plain `gcc`: `python tools/d5lang.py`, or `make -C d5lang build` where make exists). Spec in `d5lang/spec/`; examples in `d5lang/examples/`. |
| `tools/` | Repo tooling: `check.py` (consistency gate, runs in CI), `d5lang.py` (d5lang build+test without make), `rename-projects.py` + `slug-map.json` (record of the regroup). |
| `docs/` | Shell guide (`SHELL.md`), integration status (`INTEGRATION.md`), unification decision log (`UNIFICATION.md`), historical port reports (`D5-PORT-REPORT.md`, `GOOSE-PORT-REPORT.md`, `ZIMBU-PORT-REPORT.md`). |
| `meta-trip/` | Trip content source for the Trip tool (EN + `de/`). |
| `generated_images/` | Loose image assets, currently unreferenced by the app. |
| `archive/` | Retired but preserved: `app-static/` (the old framework-free shell), `d5lang-port/` (D5-language port tree), `mirrors/` (all 6,949 `*.goose`/`*.zimbu` mechanical mirrors), `repo-tools/` (one-shot merge/port scripts). Nothing here is loaded by the app, build, or CI. See `archive/README.md`. |
| `.github/workflows/` | CI (`.github/workflows/ci.yml`): build the shell, build+test `d5lang/`, `check.py` consistency, plus the full infra-pilot service lanes. |

## Runtime data flow (super-app shell)

`index.html` → `src/index.jsx` → `src/App.jsx` (router) → `public/catalog.json` (segment registry) + per-area components (`src/tools/*.jsx`, `src/logic.js`, `src/store.js`, `src/trip-data.js`). Embedded surfaces load from `/segments/<category>/<slug>/…` URLs, which both the Vite dev middleware and `server.py` map to the repo's `segments/`. Native features persist via `localStorage` under the shared `d5:` prefix (`storeGet`/`storeSet` helpers) — that prefix is the ecosystem's current connective tissue: one state namespace every feature reads/writes. Ports replace server backends (MySQL/SQLite/PHP/Flask) with `localStorage` + WebCrypto where noted in `docs/INTEGRATION.md`. A server-backed shared state (profiles, feed, graph) is the natural next step beyond this single-device layer.

## History model

One branch per effort off `main`, full Git history preserved (original project commits came in via `git subtree`; side branches/tags survive under `refs/projects/<project>/`). Restructures keep every file: retired code moved to `archive/`, never deleted.

## Run

```powershell
npm run dev        # shell on :5173 (Vite)
npm run build      # production build to dist/
npm run preview    # serve the production build on :3000
npm test           # d5lang build+test + check.py consistency gate
```
