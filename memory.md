# d5 — Memory / Maintainer notes

Durable context for contributors and future sessions. Keep this file factual and short — it is the “how d5 works” complement to `README.MD` (merge history, contributor credits, full project README dump) and `docs/INTEGRATION.md` (per-segment status).

## What d5 is

- One super-app in one repo combining all of Daniel Rosemann’s projects (in the Twitter/WeChat sense: one connected app whose surfaces are the segments) — code, full Git histories, READMEs, and licenses.
- Single dependency-free vanilla-JS shell in `d5stack/src/` (catalog = registry, `#/tools` = built-in features, `localStorage` `d5:*` keys = shared state; no framework, no build step, served by `d5stack/server.py`); see `architecture.md` for the layout.
- Rebranded from ShadowCore → d5. Author also committed as DaaanielTV / danielatschool / Daniel. `Dev Coder` is the same person (temporary git config). Full contributor clarification in `README.MD` § “Contributors”.

## How to run / verify

```powershell
cd d5stack
python server.py            # shell on :3000 (same as Docker, no build step)
python tools/d5lang.py      # d5lang build+test
python tools/check.py       # consistency gate
```

CI (`.github/workflows/ci.yml`) runs the shell serve smoke test, the d5lang build+test, and `check.py` on push/PR to `main`, plus the infra-pilot service lanes. If you touch `d5stack/src/`, reload the page served by `server.py`; if you touch segments or the catalog, run `python d5stack/tools/check.py`.

## Conventions

- **Catalog:** adding a segment means: code under `d5stack/segments/<category>/<slug>/`, entry in `d5stack/public/catalog.json` (the only registry — same schema as before: slug, name, category, stack, status, path, hasReadme, hasLicense), then README entry (the root `README.MD` concatenates all project READMEs). Slugs are lowercase ASCII with hyphens; categories are the 12 top-level folders. Run `d5stack/tools/check.py` afterwards — it fails on orphans, dead embed entries, and stale references.
- **Status honesty:** a segment is “embedded” only if its entry file exists (`RUNNABLE` in `d5stack/src/App.js`, verified by `check.py`); otherwise it is a native port under `#/tools` (`PORTED`) or source-only with `sourceWhy()`. Never claim integrated when it is not — update `docs/INTEGRATION.md` alongside the code.
- **Ports:** server backends (MySQL/SQLite/PHP/Flask) become `localStorage` under the shared `d5:` prefix + WebCrypto in the in-browser port. That shared prefix is the ecosystem glue — reuse its key shape for new features rather than inventing a parallel store. Keep faithful-port quirks documented (e.g. Calculator dead ops 22/23, BMI 24.9–25 gap) so future edits don’t “fix” them silently.
- **History:** preserve everything via moves, never deletes; retired code goes to `archive/` with a note in `archive/README.md`.
- **Docs:** per-segment status → `docs/INTEGRATION.md`; shell guide → `docs/SHELL.md`; decisions → `docs/UNIFICATION.md`; licenses → `ALL-LICENSES.md` (root collection; each project keeps its own).

## Gotchas

- Root `.gitignore` intentionally ignores only local tooling and build output — `d5stack/segments/` content is tracked on purpose, including old `.env` files with stale keys. Do not bulk-delete history or `d5stack/segments/` to shrink the repo.
- `archive/` is frozen: nothing there is loaded by the app, build, or CI. Don’t hand-edit it; don’t import from it.
- `.gitattributes` marks most files `-diff` (see `docs/UNIFICATION.md` § follow-ups); only the files listed at the bottom of `.gitattributes` produce readable diffs. New repo docs and scripts should be added there.
