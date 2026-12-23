# Resilient Catalog Loading, Error Boundaries, and Graceful Degraded Mode

**TL;DR:** Today a single failed `fetch` of `catalog.json` — a 404 when the
file is missing (as it is right now), a dropped network, a malformed payload
— reduces the entire d5 shell to one gray error string, and a single
throwing tool view can blank the whole page because no error boundary exists
anywhere in the component tree. This document proposes a resilience layer for
the shell: retry-with-backoff plus a last-known-good cached catalog in
`localStorage`, a per-route error boundary that isolates a crashing tool
without killing navigation, a global "something broke" fallback with a
one-click reset, structured user-facing error states (loading / empty /
error / stale) for every async surface, and input validation at the view
layer so `NaN` and empty strings produce helpful inline messages instead of
accidental error strings from deep inside `logic.js`. Nothing about the
happy path changes; every failure path becomes explicit, recoverable, and
tested.

## 1. The idea

### 1.1 One-paragraph statement

Build a small, dependency-free resilience module for the SolidJS shell
(`app/src/resilience.js` plus a handful of components) that standardizes how
the app fetches, caches, retries, and renders failure: the catalog loader
gains retries with exponential backoff, a stale-while-revalidate cache, and
a schema sanity check before it ever touches application state; every tool
route renders inside an error boundary that catches render-time exceptions
and offers retry/navigation instead of a blank page; storage access goes
through a hardened wrapper that distinguishes "empty" from "corrupt" from
"unavailable"; and all six `CalcTools` views (then the rest, view by view)
validate inputs before calling into `logic.js`, showing inline field errors
for empty or non-numeric input rather than leaking `NaN` into pure functions
that were never designed to receive it.

### 1.2 What "done" looks like

Open the app with the network cable unplugged (or with `catalog.json`
deleted, the tree's current state) and you should see: the shell chrome
(navigation, search box, sections) rendering normally; the catalog-driven
areas showing a clear, calm "Segments unavailable — showing cached copy
from Tuesday" (or "…couldn't load; retry") state with a working Retry
button; every native tool still fully usable because native tools never
needed the catalog in the first place. Break a single tool deliberately
(throw in its render) and you should see that tool's panel replaced by a
contained error card — "TankBlaster hit a bug. [Retry] [Back to home]" —
while the rest of the shell keeps working. Type nothing into the BMI view
and press Run, and you should see "Please enter your weight" next to the
empty field, not a German logic-layer error string that happens to trigger
on `NaN`. Each of these behaviors should be covered by a Vitest test (for
the pure parts: retry timing, cache envelope, validators) and by a
Playwright smoke case (for the rendered states), per ideas 1 and 5.

Concretely, "done" means:

1. `app/src/resilience.js` — new module: `fetchWithRetry`,
   `loadCatalog` (fetch → validate → cache → serve stale on failure),
   `readCachedCatalog`, input validators (`requireNumber`,
   `requireInt`, `requireNonEmpty`), and a tiny `Result`-style
   `{ ok, value, error }` convention for fallible operations.
2. `app/src/components/ErrorBoundary.jsx` — new Solid error boundary
   (using Solid's `ErrorBoundary` primitive) plus a styled fallback
   card with Retry / Home actions and a collapsible technical-details
   block.
3. `app/src/App.jsx` — catalog loading rewritten on top of
   `loadCatalog` with four explicit UI states (loading / ready /
   stale-cached / failed); the tool-route outlet wrapped in the error
   boundary; a top-level boundary around the whole app as a last net.
4. `app/src/store.js` — extended (backward-compatibly) with a
   `storeGetDetailed` (or equivalent) that reports why a read failed,
   so views can distinguish corrupt data (offer reset) from missing
   data (use defaults silently).
5. `app/src/tools/CalcTools.jsx` — all six views validate inputs
   inline before calling `logic.js`; `NaN` can no longer reach `calc`,
   `bmi`, `tokyo`, or `verbrauch` from these views.
6. A resilience test file (`app/src/resilience.test.js`) and updated
   contributor docs describing the error-state pattern every new tool
   view should follow.

### 1.3 What this idea explicitly does not do

This proposal covers client-side failure handling in the shell. It does
not change the production server (`app/server.py`) or the dev server
(`app/vite.config.js`) beyond documenting the error shapes they already
return — server hardening (anchored paths, security headers, caching
policy) belongs to worker-1's server-consolidation proposal and the
security workstream. It does not add server-side error telemetry or a
back-end logging pipeline (idea 5 covers client error reporting and
telemetry). It does not redesign the visual language — the error cards
reuse existing CSS classes plus a small, documented addition to
`app/src/styles.css` (compatible with `check.py`'s used-is-subset-of-
defined rule). And it does not fix the underlying logic quirks it
surfaces (BMI gap, shooter scoring): those are owned by ideas 1 and 4,
which pin and then fix them. This idea makes failures visible and
recoverable; the sibling ideas make the underlying computations right.

### 1.4 Design principles

Four principles govern every decision below:

1. **The shell must never blank.** Any exception in any tool view is
   contained by a boundary. Any fetch failure degrades to cache or to
   an explicit empty state. There is no code path where the user sees
   a white page and a console error.
2. **Native tools work offline.** The 60+ ported tools are pure client
   code; they have zero legitimate dependency on `catalog.json` or the
   network. After this change, that independence is structural: with
   the catalog fetch stubbed to fail, every native tool test still
   passes and every native view still renders.
3. **Failures are explicit states, not strings.** Today `catErr` is a
   string that is either empty or an English sentence, and logic errors
   are German/English strings mixed into value channels. The new code
   models loading/ready/stale/failed and ok/err explicitly, and renders
   each state deliberately.
4. **Recovery is one click.** Every error surface offers the next
   action inline: Retry for transient failures, Reset for corrupt
   state, Home for a broken tool. No error message ends without
   telling the user what to do next.

## 2. Justification

### 2.1 The problem, with receipts

**Receipt 1: the catalog fetch is a single point of total failure.**
`app/src/App.jsx` lines 13–23 (read in full) show the entire catalog
story: module-level signals, a `catLoaded` latch, one `fetch` with no
timeout, no retry, and no cache. The failure branch sets `catErr` to
`"Segments failed to load (" + e.message + ") — serve via the dev
server."` and that is the whole UX. Worse, the latch means a transient
failure is permanent for the session: if the first fetch fails, no
later navigation retries, and there is no Retry button anywhere. And
right now this is not hypothetical — the prior review verified
`app/public/catalog.json` is deleted on disk (one of the 262 unstaged
deletions), so every catalog-driven surface in the live tree shows the
error string today. A user opening the app sees a broken-looking shell
even though all 60 native tools would work fine.

**Receipt 2: no error boundary exists.** A search of the shell sources
for boundary-like constructs (`ErrorBoundary`, `catch`, `onError`)
finds error handling only in `store.js`'s try/catch and the catalog
`.catch`. `App.jsx` renders tool views through `<Dynamic>` with no
wrapping boundary (verified in the router section of the file), which
means an exception thrown during any tool's render — a `null` deref in
a quiz review screen, a malformed `localStorage` payload crashing a
view that reads it without a fallback — propagates to the Solid root
and unmounts the application. In a 60-tool app where every tool is
authored somewhat independently, "one tool's bug kills all 60 tools
plus navigation" is the worst possible failure topology, and it is the
one we have.

**Receipt 3: `NaN` flows unvalidated from inputs into logic.**
`app/src/tools/CalcTools.jsx` was read end to end (96 lines): all six
views call `parseFloat`/`parseInt` on raw input strings and pass the
results straight into `logic.js`. Empty input yields `NaN` (or `0`/`1`
via `||` coercion in `ViewBruch`). The logic functions were ported
"verbatim" from archive originals (per the file header comment) that
ran in contexts with their own validation; several handle `NaN` only
by accident. `verbrauch`'s `!(dist > 0)` check catches `NaN` but
reports "Der Kilometerstand muss steigen", which is baffling when the
real problem is an empty field. `calc("4", 1, NaN)` returns `NaN`,
which `ViewCalc` renders as the string "NaN" in the result box with no
explanation. `tokyo(NaN)` reports "Bitte eine positive Strecke
eingeben" — correct advice by luck, since `!(NaN > 0)` is true, but
indistinguishable from a genuinely negative entry. The user experience
of every validation failure today is either a confusing message or a
bare "NaN".

**Receipt 4: storage failures are silent and undifferentiated.**
`app/src/store.js` (21 lines, read in full) catches everything and
returns the fallback: corrupt JSON, private-mode denial, and quota
exceeded all look identical to "no saved value". For favorites and
recents that is acceptable; for the encrypted notes vault
(`ViewNotes`, AES-GCM) and the guestbook drafts, silently discarding a
present-but-unreadable value can destroy user data perception — the
user believes their notes are gone when the real situation is "stored
bytes failed to parse". The three localStorage key conventions
(`d5:`-prefixed in `store.js`, raw `d5_fav`/`d5_recent` in `App.jsx`
lines 168–184, `d5stream_` in `Stream.jsx`) compound the problem: a
migration bug that reads the wrong key presents as empty state rather
than as an error, and nothing can tell the difference.

**Receipt 5: the servers' error shapes are undocumented and divergent.**
`app/server.py` returns bare 404s with empty bodies for missing
segments (`send_missing`, lines 24–26); the dev middleware in
`app/vite.config.js` (lines 19–33) calls `next()` on missing files,
which eventually yields Vite's HTML 404 page. A `fetch` caller that
wants to distinguish "segment missing" from "server down" from "wrong
URL" must sniff status codes and content types that no document
specifies and no test pins. The catalog loader is the first client of
a documented error-shape contract; this proposal writes that contract
down from the client side and validates it.

### 2.2 Repo evidence with file paths

| # | File | Lines | Finding |
|---|------|-------|---------|
| 1 | `app/src/App.jsx` | 13–23 | Single-shot catalog fetch; latched failure; no retry/cache/timeout |
| 2 | `app/src/App.jsx` | 168–184 | Raw-key `storeGet`/`storeSet` duplicates; favorites/recents have no corrupt-state handling |
| 3 | `app/src/App.jsx` | router/`Dynamic` | No `ErrorBoundary` around tool views or app root (verified by search) |
| 4 | `app/src/store.js` | 1–21 | All storage failures collapse to fallback; silent by design, undifferentiated |
| 5 | `app/src/tools/CalcTools.jsx` | 5–96 | Six views pass `parseFloat`/`parseInt` output unvalidated into logic |
| 6 | `app/src/logic.js` | 32–89 | `NaN` behavior accidental per-op; error strings mixed into value channel |
| 7 | `app/src/tools/Games.jsx` | 1194–1208+ | CCNA review indexing unguarded — a render-time throw candidate |
| 8 | `app/server.py` | 24–26 | Bare 404, empty body, no error envelope |
| 9 | `app/vite.config.js` | 19–33 | Missing files fall through to Vite default 404 (HTML), unlike server.py |
| 10 | `app/public/` | — | `catalog.json` absent on disk today: degraded mode is the live state, not a drill |
| 11 | `app/src/tools/Stream.jsx` | header/`d5stream_` | Third storage convention; own load/save with unknown failure semantics |

### 2.3 Alternatives considered

**Alternative A: Service worker + full offline-first PWA.** A service
worker caching the shell, the catalog, and segment assets would give
genuine offline support far beyond stale-catalog display. Rejected for
this iteration as over-scoped: service workers add update-lifecycle
complexity (stale-worker bugs are notoriously hard to diagnose), HTTPS
requirements complicate local development, and cache invalidation for
140 segments needs the content pipeline worker-1 is designing. The
`localStorage` last-known-good cache proposed here captures 80% of the
user value (survive transient failures and missing catalog) at 10% of
the complexity, and it composes with a future service worker rather
than conflicting with it. Revisit when the content pipeline lands.

**Alternative B: Global `window.onerror` handler as the only net.**
A one-line `window.addEventListener("error")` that shows a toast would
catch render throws without touching the component tree. Rejected as
insufficient: by the time `window.onerror` fires, Solid has already
torn down the failed subtree (or the whole root), so the handler can
report the crash but cannot preserve navigation or offer in-place
retry. It also cannot render per-tool fallback UI. (Idea 5 does add a
global handler — but as a telemetry reporter, layered on top of the
boundaries built here, not instead of them.)

**Alternative C: Validate inside `logic.js` instead of the views.**
Rejected per the layering this batch establishes: `logic.js` functions
are pure computations with documented input domains, and idea 1 pins
their behavior including the `NaN` quirks. Pushing view-specific
concerns (empty-field messages, per-field error display) into the pure
layer would couple it to form UX and complicate every future caller
(CLI, tests, other views). Validation belongs at the boundary where
untrusted strings enter — the views — with small shared validators so
the rules stay consistent.

**Alternative D: Toast/notification system for all errors.** Tempting —
one toast component, every failure becomes a toast. Rejected as the
primary pattern because toasts are transient and easily missed, they
stack badly when several things fail at once (catalog + storage + a
tool), and they don't hold recovery actions well on small screens.
Inline states (this panel failed, here's Retry) keep cause, context,
and cure together. Toasts remain a fine later addition for background
events (autosave failed, reconnect happened) once inline states exist.

**Alternative E: Do nothing until the tree is repaired.** One could
argue degraded mode is pointless while `catalog.json` is simply
deleted — just restore the file. But the deletion is exactly the
demonstration: any single missing file or failed request today breaks
the shell's first impression, and restore-the-file fixes this instance
while leaving the fragility. Moreover the fix order composes well:
this enhancement makes the app survive the current broken state
gracefully, and the tree repair then upgrades "graceful + cached" to
"fully live" with no code changes needed here.

## 3. Implementation plan

### Phase 0 — Resilience module skeleton (half a day)

Create `app/src/resilience.js` with the pure, testable core and no UI:

```js
// Result convention: { ok: true, value } | { ok: false, error: { code, message, cause? } }
export function ok(value) { return { ok: true, value }; }
export function err(code, message, cause) { return { ok: false, error: { code, message, cause } }; }

export async function fetchWithRetry(url, { tries = 3, baseMs = 300, timeoutMs = 8000, fetchFn = fetch } = {}) {
  let lastError;
  for (let attempt = 0; attempt < tries; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, baseMs * 2 ** (attempt - 1)));
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const res = await fetchFn(url, { signal: ctrl.signal });
        if (res.ok) return ok(res);
        lastError = err("HTTP_" + res.status, "Request failed with status " + res.status);
        if (res.status >= 400 && res.status < 500 && res.status !== 429) break; // don't retry client errors
      } finally { clearTimeout(timer); }
    } catch (e) {
      lastError = err(e?.name === "AbortError" ? "TIMEOUT" : "NETWORK", String(e?.message || e), e);
    }
  }
  return lastError;
}
```

Key decisions encoded above: injectable `fetchFn` and timer-free logic
(where feasible) so tests don't need fake timers for the happy path;
no retry on 4xx (except 429) since a missing `catalog.json` won't
appear three seconds later; `AbortController` timeout so a hung
connection can't wedge the shell forever. Add validators in the same
file:

```js
export function requireNumber(raw, label) {
  if (raw == null || String(raw).trim() === "") return err("EMPTY", label + " is required.");
  const v = Number(raw);
  if (!Number.isFinite(v)) return err("NOT_A_NUMBER", label + " must be a number.");
  return ok(v);
}
```

plus `requireInt` (with truncation documented to match `logic.js`'s
`Math.trunc` behavior) and `requireNonEmpty`. Write
`app/src/resilience.test.js` alongside (idea 1's runner): retry counts,
backoff timing with mocked timers, 4xx-no-retry, timeout abort,
validator tables. This phase is pure logic and lands without touching
any view — reviewable in isolation.

### Phase 1 — Catalog loader with cache (one day)

Build `loadCatalog` on top of Phase 0:

```js
const CACHE_KEY = "d5:catalog-cache-v1"; // versioned envelope, see below
export async function loadCatalog({ baseUrl, fetchFn = fetch, storage = localStorage, now = Date.now } = {}) {
  const cached = readCachedCatalog(storage);
  const fresh = await fetchWithRetry(baseUrl + "catalog.json", { fetchFn });
  if (fresh.ok) {
    const parsed = await safeJson(fresh.value);
    const checked = checkCatalogShape(parsed); // minimal shape gate, mirrors contracts test
    if (checked.ok) {
      writeCachedCatalog(storage, checked.value, now());
      return { state: "ready", catalog: checked.value, cachedAt: null };
    }
    // Malformed fresh payload: fall through to cache rather than poisoning state.
  }
  if (cached.ok) return { state: "stale", catalog: cached.value.entries, cachedAt: cached.value.cachedAt, error: fresh.error };
  return { state: "failed", catalog: [], cachedAt: null, error: fresh.error };
}
```

The cache envelope is `{ v: 1, cachedAt: <ms>, entries: [...] }`,
stored under a `d5:`-prefixed key per the convention worker-1
standardizes. `checkCatalogShape` is intentionally shallow (array?
non-empty? every entry has slug/path?) — deep validation stays in
`check.py` and idea 1's contract tests; the loader only refuses to
cache obvious garbage. Rewrite `App.jsx`'s `ensureCatalog` to use
`loadCatalog`, replacing the `(catalog, catErr)` pair with a single
`catState` signal holding `{ state, catalog, cachedAt, error }`, and
render four states: `loading` (skeleton), `ready`, `stale` (banner +
data), `failed` (error card + Retry that re-invokes the loader,
clearing the old latch semantics so retry actually retries).

### Phase 2 — Error boundaries (one day)

Create `app/src/components/ErrorBoundary.jsx`:

```jsx
import { ErrorBoundary as SolidBoundary } from "solid-js";
export function ToolErrorCard(props) { /* card with tool name, Retry, Home, <details> for stack */ }
export function ToolBoundary(props) {
  return <SolidBoundary fallback={(e, reset) => <ToolErrorCard error={e} onRetry={reset} tool={props.tool} />}>
    {props.children}
  </SolidBoundary>;
}
```

Wire two levels in `App.jsx`: a `ToolBoundary` (keyed by tool id so
navigation resets it) around the `<Dynamic>` tool outlet, and one
app-root boundary rendering a full-page fallback with a "Reset saved
state and reload" button (clears `d5:*` keys — the escape hatch for
corrupt-state boot loops). Solid's `ErrorBoundary` resets via its
`reset` callback; verify the exact API against the installed
`solid-js` version during implementation and record it in the PR, since
misusing the reset function is the classic bug in this pattern. Add the
minimal CSS (`.err-card`, `.err-actions`) to `app/src/styles.css` so
`check.py`'s class-coverage rule stays green.

### Phase 3 — Storage failure differentiation (half a day)

Extend `app/src/store.js` backward-compatibly:

```js
export function storeGetDetailed(key) {
  // returns { state: "hit", value } | { state: "miss" } |
  //         { state: "corrupt", raw } | { state: "unavailable", error }
}
```

Keep `storeGet`/`storeSet` signatures unchanged (they delegate to the
detailed core), so no existing caller breaks. Migrate the two
highest-value readers to the detailed API: the notes vault (corrupt →
"saved data couldn't be read; your last export may help; [Discard and
start fresh]") and the catalog cache reader (corrupt → ignore cache,
treat as miss, overwrite on next success). Leave favorites/recents on
the forgiving API — their silent fallback is correct UX. Add tests to
`app/src/store.test.js` (idea 1's file) for all four states.

### Phase 4 — View input validation (one to two days)

Rewrite the six `CalcTools.jsx` views on the validators: each field
gets a local error signal, Run validates all fields first and shows
inline messages (`<p class="field-error">…</p>`) without calling
`logic.js` when any field fails. Preserve the exact German logic-layer
strings for in-domain failures (division by zero still says what it
says) — validation only intercepts empty/non-numeric input, which the
logic layer was never specified to handle. Pattern per view:

```jsx
const [aErr, setAErr] = createSignal("");
function run() {
  const a = requireNumber(aRaw(), "a");
  setAErr(a.ok ? "" : a.error.message);
  if (!a.ok) { setResult(""); return; }
  setResult(String(calc(op(), a.value, b.value)));
}
```

After `CalcTools`, apply the same pattern opportunistically to two
more high-traffic forms (shortener URL field, todo input) to prove the
pattern generalizes, and document it as the standard for all future
tool views. This phase visibly changes UX strings for empty input
(from accidental logic errors to clear field messages) — call that out
in the PR and screenshots so reviewers bless the new copy deliberately.

### Phase 5 — States, docs, and cross-suite tests (one day)

- Audit every remaining `fetch` in `app/src` (catalog, speedtest,
  direct-connect ping) and route transient ones through
  `fetchWithRetry` with per-call budgets (speedtest keeps its own
  timing logic; it only gains timeouts).
- Add the Playwright cases (executed under idea 5's harness):
  catalog-404 shows stale/failed state with working Retry; tool
  throw shows the error card and Home recovers; empty BMI input
  shows the field error. If idea 5 hasn't landed, write the cases
  against a minimal local Playwright config that idea 5 later
  absorbs.
- Document the pattern: a "Failure states" contributor section
  (states diagram, when to use boundary vs inline vs toast, the
  `Result` convention, cache-envelope versioning rule: bump `v`
  and keep one-version-backward read compat).

### Files to touch (summary)

| File | Change |
|------|--------|
| `app/src/resilience.js` | New: retry, loader, cache, validators, Result helpers |
| `app/src/resilience.test.js` | New: unit tests for the above (idea 1 runner) |
| `app/src/components/ErrorBoundary.jsx` | New: tool + app boundaries and fallback cards |
| `app/src/App.jsx` | Catalog states, boundary wiring, retry action |
| `app/src/store.js` | Add `storeGetDetailed`; delegate existing API |
| `app/src/store.test.js` | Extend: four-state storage tests |
| `app/src/tools/CalcTools.jsx` | Inline validation in all six views |
| `app/src/styles.css` | `.err-card`, `.field-error`, stale banner classes |
| Contributor docs | "Failure states" section + state diagram |

### API and data shapes

- `Result`: `{ ok: true, value } | { ok: false, error: { code,
  message, cause? } }`. Error `code` is a stable machine string
  (`TIMEOUT`, `NETWORK`, `HTTP_404`, `EMPTY`, `NOT_A_NUMBER`,
  `CORRUPT`, `UNAVAILABLE`); `message` is user-facing copy.
- Catalog state: `{ state: "loading"|"ready"|"stale"|"failed",
  catalog: [...], cachedAt: ms|null, error: {...}|null }`.
- Cache envelope: `{ v: 1, cachedAt: ms, entries: [...] }` under
  `d5:catalog-cache-v1`. Readers ignore unknown `v` (treat as miss);
  writers always write current `v`.
- Storage detail: `{ state: "hit"|"miss"|"corrupt"|"unavailable",
  value?, raw?, error? }`.

### Test plan

1. **Unit (Vitest, idea 1 runner):** retry attempts/timing/4xx
   short-circuit/timeout; cache read/write/corrupt/old-version;
   validator tables; shape-gate accept/reject matrix. All hermetic
   with injected `fetchFn`/`storage`/`now` — no timers, no network.
2. **Boundary behavior:** jsdom-level test that a throwing child
   renders the fallback and that Retry re-mounts (Solid testing
   library or a minimal manual mount; spike first, keep what works).
3. **E2E (idea 5 harness):** the three user-visible scenarios above
   plus a corrupt-`localStorage` boot test (seed garbage under the
   notes key, assert the vault offers reset instead of blanking).
4. **Fault injection rehearsal:** with the dev server running, delete
   `catalog.json`, throttle to offline in DevTools, and click through
   shell + three native tools; record a video for the PR. Repeat
   after tree repair with a 500-injecting proxy to exercise
   retry-then-stale.
5. **Regression:** full `npm test`, `python tools/check.py` (new CSS
   classes must be defined; no shadowed names), `npm run build`.

## 4. Risks and mitigations

### Risk 1 — Stale cache masks a broken deploy

Once a last-known-good cache exists, a user whose fresh fetch fails
silently keeps seeing Tuesday's catalog with only a small banner as
notice. If the fetch is failing because the deploy is broken (wrong
`BASE_URL`, missing file in `dist`), the cache converts a loud outage
into a quiet one, delaying detection.

Mitigation: make staleness loud enough to notice but calm enough not
to alarm — a persistent banner with the cache date and a Retry button,
not a toast. Cap cache age: entries older than 7 days render the
`failed` state instead of `stale`, forcing the failure into the open.
And crucially, idea 5's telemetry reports every stale-serve event with
the underlying error code, so broken deploys still page through
telemetry even when users see cached data. The cache buys user
continuity, not operator ignorance.

### Risk 2 — Boundaries hide bugs from developers

An error boundary that renders a pretty card can make a crashing tool
look "handled" — the bug ships, users click Retry in a loop, and no
stack trace ever reaches the team because the crash no longer blanks
the page during manual QA either.

Mitigation: every boundary logs the caught error to the console with
a distinctive prefix and forwards it to the telemetry reporter (idea 5)
with the tool id attached. The fallback card's `<details>` block shows
the stack in dev builds. And the Playwright suite (idea 5) asserts the
error card appears for an injected throw — then a separate assertion
fails the run if any *unintentional* boundary trip occurs during the
happy-path suite, so tests treat boundary trips as failures unless the
test asked for one.

### Risk 3 — Retry storms against a struggling server

Three tries with backoff per page load is polite; three tries from
every open tab of every user against a server that is already
returning 500s is a self-inflicted DDoS.

Mitigation: cap total retry budget (3 tries, ~2s total backoff) and
jitter the delays; never retry 4xx (except 429, which honors
`Retry-After` if present in a later iteration); share one in-flight
catalog request across the session (the loader memoizes its promise,
so ten components mounting at once produce one request, not ten).
Document the budgets in the module header so future callers pick
sane values instead of inventing their own.

### Risk 4 — Validation copy in two languages

The shell mixes German logic strings with English chrome (prior review
finding). New field-validation messages must pick a language, and
whichever is picked will be inconsistent with something nearby until
the i18n workstream lands.

Mitigation: write new validation copy in English (matching the shell
chrome and the new error cards) and tag every new string with a
`/* I18N: extract me */` marker so the i18n pass can find them
mechanically. Keep logic-layer German strings untouched — validation
intercepts before they trigger, so users see the new English field
errors for empty input and the old German strings only for genuine
in-domain failures, which is strictly clearer than today either way.

### Risk 5 — Solid version API drift for ErrorBoundary

Solid's `ErrorBoundary` fallback signature and reset semantics have
evolved across versions; code written against docs for one version may
misbehave on the pinned version (notably around whether `reset`
re-runs the children or just clears the error).

Mitigation: spike the boundary in isolation during Phase 2 against the
actually installed `solid-js` version, with a test that throws,
asserts the fallback, clicks Retry, and asserts recovery. Record the
verified version and API shape in the PR and in a code comment. If the
API proves awkward, fall back to a hand-rolled boundary using
`catchError` + a keyed remount — same UX, no framework primitive
dependency.

### Risk 6 — Scope creep into redesigning every tool's errors

Sixty tools, each with its own ad-hoc failure UX, is a strong
temptation to "fix them all while we're here" — which turns a one-week
resilience patch into a multi-month rewrite.

Mitigation: hard scope fence. This enhancement touches the catalog
loader, the two boundary levels, the storage core, and `CalcTools`
plus two opportunistic forms. Every other tool gets the boundary net
for free (containment without custom copy) and a documented pattern to
adopt incrementally. File per-tool validation follow-ups as a batch
of small issues; do not expand this PR to cover them.

## 5. Rollout and next steps

### Rollout sequence

1. **PR 1 (Phase 0):** `resilience.js` + unit tests. Zero UI change;
   safe to land the moment idea 1's runner exists (or with a minimal
   local Vitest config if idea 1 is delayed — coordinate, don't
   duplicate).
2. **PR 2 (Phases 1–2):** catalog loader/cache/states + boundaries.
   The visible behavior change: review with screenshots/video of all
   four catalog states and the error card. Land behind no flag — the
   new states only render where failures already occur today.
3. **PR 3 (Phases 3–4):** storage detail + view validation. Call out
   the new field-error copy explicitly for review; this is the only
   PR that changes what users see on the happy path's doorstep
   (empty-form submissions).
4. **PR 4 (Phase 5):** remaining fetch audit, docs, E2E cases. Closes
   the enhancement.

Because the tree currently has no `catalog.json`, PR 2's degraded
states are immediately verifiable in the live tree — the author can
screenshot the `failed` state without any fault injection, then seed
a cache fixture to screenshot `stale`. After the tree repair restores
the catalog, the same PR's `ready` state is verified by normal use.
This is a rare case where the broken tree makes verification easier,
not harder: exploit it.

### Success metrics

- **No blank pages:** zero reported "white screen" incidents after
  rollout; Playwright happy-path suite records zero unintentional
  boundary trips.
- **Offline usability:** with network disabled and a warm cache, all
  native tools load and run; catalog areas show the stale banner
  with the correct cached date.
- **Clear failures:** every error surface ships its recovery action;
  a UX audit one month out finds no error string without a next
  step (Retry/Reset/Home) anywhere in the touched surfaces.
- **NaN elimination:** after Phase 4, no `CalcTools` view can pass
  `NaN` into `logic.js` — verified by a test that drives each view's
  validation with empty/garbage input (jsdom or E2E level).
- **Performance:** catalog load p50 unchanged on the happy path (one
  fetch, no added round trips); retry path bounded under ~11s worst
  case (3 tries + timeouts) before showing `failed`.

### Next steps after this enhancement

1. **Per-tool validation rollout:** work through the follow-up batch
   tool by tool (shortener, todo, guestbook composer, quiz runners),
   each a tiny PR following the documented pattern.
2. **Service worker (revisit):** once worker-1's content pipeline
   defines cacheable units, layer a service worker under this
   resilience API — `loadCatalog` keeps its signature and gains a
   cache-first transport, an upgrade invisible to callers.
3. **Server error envelopes:** align `server.py` and the dev
   middleware on a documented JSON error shape for API-ish routes
   (keeping bare 404s for truly static assets), and teach
   `fetchWithRetry` to surface the envelope's message. Owned
   jointly with worker-1's server consolidation.
4. **Autosave-failure toasts:** the one legitimate toast use case —
   background persistence failures (guestbook drafts, notes) that
   have no focused form to anchor an inline error to. Build on the
   detailed storage API from Phase 3.
5. **Chaos drills:** quarterly fault-injection rehearsal (kill the
   catalog, corrupt storage keys, throw from a random tool) run
   against staging per the Phase 5 test plan, keeping the recovery
   paths exercised as the app evolves.

### Relationship to the other worker-2 ideas

- **Idea 1 (Vitest suite):** provides the runner and the contract
  tests this idea's shape-gate mirrors; this idea adds
  `resilience.test.js` and storage-state tests to that suite.
- **Idea 3 (check hardening + CI):** owns the CSS class-coverage
  rule the new error styles must satisfy and the E2E/CI job matrix
  the resilience Playwright cases plug into.
- **Idea 4 (game-logic harness):** fixes the underlying game bugs
  whose render-time symptoms this idea's boundaries contain; once
  fixed, the boundaries stay as defense in depth.
- **Idea 5 (Playwright + telemetry):** executes this idea's E2E
  scenarios and consumes its error reports — boundaries catch,
  telemetry reports, tests verify. The two ideas are designed to
  land in either order via the minimal-config bridge described in
  Phase 5.

### Closing

Reliability is not the absence of failure; it is the presence of a
plan for every failure. Today's shell has exactly one plan — show a
string, or worse, show nothing — for an unbounded set of things that
can go wrong: missing files, dropped networks, corrupt storage,
crashing views, empty form fields. This enhancement replaces that
single plan with a small vocabulary of explicit states and recovery
actions, implemented once in shared code and applied everywhere it
matters. The catalog can vanish and the tools keep working. A tool can
crash and navigation survives. A field can be empty and the user learns
which one. None of this makes the app do anything new on a perfect day
— it makes the app trustworthy on every other kind of day, which is
nearly all of them.
