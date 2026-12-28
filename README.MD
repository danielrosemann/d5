# d5

Daniel's super-app in one repository: years of experiments, tools and ideas merged into one connected app — one shell, one shared data and identity layer, and every project as a segment inside it, not a launcher that points elsewhere. d + 5 letters = daniel.

**What you need:** Node.js 18+.

**Run it (one command):**

```bash
git clone https://github.com/danielrosemann/d5.git && cd d5/app && npm install && npm run dev
# open http://localhost:5173
```

**What actually runs today:** one app shell (`app/src/`) cataloguing every segment in a shared registry, with shared state between services. Segments that cannot run inside the app yet stay as standalone modules under `app/segments/`; `docs/INTEGRATION.md` lists the per-segment status and planned rewrites, `docs/SHELL.md` explains the shell, `docs/UNIFICATION.md` records how the merge was done. The social core (posts, follows, profiles) is the first slice; chats, groups and mini-apps follow once that usage works.

**New here?** Run the app, click through the segments, then read `docs/SHELL.md`. Every merged project's own README is kept in full below — nothing was deleted, only merged or archived.

---

DO NOT DELETE ANY FEATURES JUST MERGE THEM (or archive) 

alles in klare microservices


Eine gemeinsame Daten- und Identitätsschicht.


Eine übersichtliche Haupt-App


Die große README durch eine kurze Produktbeschreibung und separate Projekt-Dokumentation ersetzen.

Bau zuerst „Twitter für d5“ mit Beiträgen, Folgen und Profilen. Wenn diese Nutzung funktioniert, ergänze Chats und Gruppen. Erst danach wird aus dem sozialen Netzwerk eine Super-App mit Mini-Apps. So entsteht Schritt für Schritt ein zusammenhängendes Produkt, statt viele unfertige Funktionen in eine Oberfläche zu packen.



# d5

The result of merging years of experiments, tools, and ideas into one cohesive platform.

d5 is a super-app ecosystem in one repository: it merges all of Daniel Rosemann's projects — their code, their full Git histories, their READMEs and their licenses — into one connected app (in the Twitter/WeChat sense), not a launcher that merely points elsewhere. One app shell (`app/src/`) catalogs every segment as a shared registry; segments that cannot run inside the app yet stay as standalone modules under `app/segments/` - see `docs/INTEGRATION.md` for the per-segment status and the planned rewrites (Java plugins into the browser game, Python apps into the app, websites into the app). Shell guide: `docs/SHELL.md`.

## How the merge was done

Each project's history was merged into this repository's single `main` branch with `git subtree` (one merge per project, files under `app/segments/<category>/<slug>` since the unification — see `docs/UNIFICATION.md` and `app/tools/slug-map.json` for the old→new mapping), so the original commits, authors and dates are still in `git log`. In addition, every branch, tag and other ref from every source repo was mirrored under `refs/segments/<project>/` in this repository, so side branches and checkpoint refs are not lost; `git log --all` covers them. That is a combined history, not a rewritten cherry-pick timeline: project commits keep their original hashes. Four source repos had no readable commits (two empty, two with a broken `.git`): `ai assistant (flask)`, `chat`, `chat app` and `ClearCall`. Their current files were imported as labeled snapshot commits; no original history existed to merge for them.

## Run the super app

Requires Node.js 18+:

```powershell
cd app
npm run dev
```

Then open http://localhost:5173 in your browser. `npm run build` plus
`npm run preview` serve the production build the same way the Dockerfile does.
See `docs/UNIFICATION.md` for the layout and every unification decision.

## Contributors

d5 (formerly d5) is written and maintained by **Daniel Rosemann** (also committed as DaaanielTV, danielatschool and Daniel). Verified via `git log --all`: 1,394 of 1,598 author commits (87%) are under those four identities (740 + 381 + 233 + 35 + 5); with Dev Coder included, 1,405 (88%). Almost every repository merged here was authored by him alone. Git author metadata alone is not proof of copyright ownership — the notes below record what the history and current tree actually show.

Other names in the Git history, so there is no confusion:

- **Dev Coder** (`vicarious.catshark.aokd@hidingmail.com`, 11 commits, Mar–Apr 2026) is Daniel Rosemann himself — a temporary Git configuration, as he confirms in the [InfraPilot contributor records](C:/Users/danie/OneDrive/Documents/d5/app/segments/github/kranwerk (formerly infra-pilot)/README.md) ("Historical contributor records").
- **InfraPilot**: Server-Filter, Tonchain and coderabbitai[bot] appear in its history. None of their content remains in the current tree (not just "mostly" — entirely absent): Server-Filter (2 commits, 2025-03-15, `test` / `remove test`, each touching only `README.md`) cancels out — pre-test and post-remove blobs are identical (`45aeca9…`). Tonchain (1 commit, `887215e5`, 2026-05-21, added `docs/triage.md` + 2 lines in `CONTRIBUTING.md`) is absent from current `main`; the [InfraPilot README](C:/Users/danie/OneDrive/Documents/d5/app/segments/github/kranwerk (formerly infra-pilot)/README.md) records the guide was omitted from the MIT tree pending separate permission. coderabbitai[bot] (3 commits, PRs #29 / #34 / #242, added `tests/legacy/test_config_modules.py` and `tests/legacy/test_core_modules.py`): those paths and `tests/legacy/` are absent from current `main` — deleted, not rewritten. Their commits are not deleted or rewritten and may remain visible in GitHub's contributor graph.
- **ed-docs**: Greg Nietsky appears in its history (1 commit, `22635d83`, 2013, "Add Upstream ED", adding the GNU ed C sources plus `doc/ed.1` / `doc/ed.texinfo`). The project was later rewritten in React and the original code Greg's commit relates to is no longer there. The old documentation was removed, not left outdated: current [ed-docs](C:/Users/danie/OneDrive/Documents/d5/app/segments/github/ed-docs/README.md) contains only `web/` (React 18), `COPYING`, and `README.md` — no `.c` sources and no texinfo/man pages remain (see "Entstehung" in the ed-docs README: PR #3 removed everything except the React TUI).
- Bots and AI in the history: dependabot[bot] (165 author commits), github-actions[bot] (6), gpt-engineer-app[bot] (6), coderabbitai[bot] (3 author commits + 23 `Co-authored-by` trailers), Copilot (16 trailers) and Copilot Autofix / github-advanced-security[bot] (60 trailers) as co-authors only, Muse Spark (34 trailers, co-author only) and Muse Code (author + co-author: 6 author commits + 99 trailers, `muse-code@meta.com`), and T3 Code (3 checkpoint commits, 2026-05-11, `t3 checkpoint ref=…` turns 0–2 — tool checkpoint artifacts, not product features). GitHub (`noreply@github.com`) appears as committer on 616 web merges, never as author. Daniel's own co-author trailers (`Daniel Rosemann`, `d.rosemann`, `drosemann`) also occur alongside direct author commits.

## History in short

d5 merges years of Daniel's projects into one repository with their full Git histories (`git subtree`, original hashes kept, side refs mirrored under `refs/segments/`). The merged projects range from early chat experiments and games to hosting tools and the current flagship segments. Four source repos had no readable commits and were imported as labelled snapshots.

The complete original README of every merged project is preserved in the archive: [docs/ARCHIVE-SEGMENT-READMES.md](docs/ARCHIVE-SEGMENT-READMES.md). Note: the archive is largely in German, because the original project texts were written in German. Nothing was deleted; segments were merged or archived only.

## Licenses

All project licenses collected in one file: [ALL-LICENSES.md](ALL-LICENSES.md). Each project also keeps its own license file in its folder.
