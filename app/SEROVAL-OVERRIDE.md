# seroval override — temporary npm workaround (2026-12-31)

`app/package.json` pins via `overrides`:

- `seroval`: 1.8.10
- `seroval-plugins`: 1.8.1

Reason: solid-js 2.0.6 depends on seroval 1.8.11, whose npm tarball
returned 404 on 2026-12-31 although the version was listed. A real
`npm install` on Daniel's PC found it; no model or code problem.

This is a patch on an npm registry problem, not a deliberate version
decision. Remove the overrides once seroval 1.8.11 (or newer) installs
cleanly, then re-run `npm install` and `npm run build` in `app/`.
