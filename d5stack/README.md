# d5stack — the d5 app home

d5stack/ is the whole d5 super-app: shell, registry, segments, language,
and tooling. Vanilla JS in the browser, a stdlib-only Python server, no
framework, no build step, no `node_modules`.

## Layout

- `index.html` — shell entry, loads `src/index.js` as an ES module.
- `server.py` — the only way to run the shell: `/` serves the shell,
  `/src/` the shell source, `/segments/` the segments, everything else
  `public/`. Same server local dev and the Dockerfile use.
- `src/` — shell source: `App.js` hash router, `store.js` shared
  `localStorage` helpers (`d5:` prefix), `logic.js` pure tool logic,
  data files, and `tools/` native tool views.
- `public/catalog.json` — the single segment registry (slug, name,
  category, stack, status, path, hasReadme, hasLicense).
- `segments/<category>/<slug>/` — source of truth for all segments:
  static web segments embedded via iframe (`RUNNABLE` in `App.js`),
  ported ones running as native tools (`PORTED` + `TOOLS`), the rest
  source-only with a stated reason.
- `d5lang/` — the D5 language (C99 source, spec, examples, tests).
- `tools/` — `check.py` consistency gate (runs in CI), `d5lang.py`
  build+test without make, `new-segment.py` scaffolder,
  `rename-projects.py` + `slug-map.json` (record of the regroup).

## Run

```powershell
cd d5stack
python server.py
```

Then open http://localhost:3000/ in your browser.
`PORT=4000 python server.py` serves on another port.

## Checks

```powershell
cd d5stack
python tools/check.py
```

## Add a segment

```powershell
cd d5stack
python tools/new-segment.py my-idea --kind static
python tools/new-segment.py my-tool --kind native --tool mytool --section everyday
```

`static` creates `segments/<slug>/index.html` embedded in an iframe.
`native` creates a `src/tools/` view plus router, section, and catalog
entries. Re-run `tools/check.py` after every change.

## Siblings

Repo-level content lives next to `d5stack/`, not in it: `docs/`
(shell guide, integration status, decision logs), `meta-trip/` (Trip
content source), `generated_images/` (loose assets). Root docs
(`architecture.md`, `vision.md`, `memory.md`) describe the layout.

## History

Ported from `app/`; every decision is logged in
`PORT-TO-D5STACK.md` at the repo root, and the retired tree is
preserved under `archive/app-pre-d5stack/`.
