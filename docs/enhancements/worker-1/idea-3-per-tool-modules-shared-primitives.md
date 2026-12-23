# Idea 3: Per-Tool Modules, Shared Primitives, and Route-Level Code Splitting

**TL;DR:** The 60+ tool views live in 9 mega-modules (`Games.jsx` 53.6 KB,
`Apps.jsx` 51.7 KB, `Stream.jsx` 37.8 KB, …) that duplicate game-loop, keyboard,
canvas, quiz-runner, and form primitives in every file, force every visitor to
download every tool (no `lazy()` anywhere — `App.jsx` lines 3–11 statically import
everything), and make concurrent tool work conflict textually. This proposal
restructures `app/src/tools/` into one directory per tool (`snake/`, `ccna/`, …)
with a uniform shape (`view.jsx` + `engine.js` + `style.css` + `manifest.json` +
`*.test.js`), extracts the duplicated primitives into `app/src/primitives/`
(`useKeys`, `useCanvasLoop`, `useTimer`, `QuizRunner`, `ToolForm`, `StatRow`,
`text.js`), and wires the Idea 1 registry loaders to route-level `lazy()` imports so
each tool ships as its own Vite chunk. Estimated effect: initial-bundle JS drops by
roughly the sum of all unvisited tool code (expected 60–80% reduction in parsed JS on
first paint — measured, not guessed, via the bundle audit in Section 3), duplicated
primitives shrink from ~9 copies to 1 each, and two tool PRs never touch the same
file again.

---

## 1. The idea

### 1.1 What we build

**A. One directory per tool.** The flat `app/src/tools/*.jsx` layout becomes:

```
app/src/tools/
  _shared/                 # (temporary) re-exports during migration; deleted at the end
  calc/                    # example: simple form tool
    view.jsx               # ViewCalc (moved, imports primitives + logic.js)
    manifest.json          # { id, title, desc, section, portedFrom, chunk: "calc" }
    view.test.js           # renders, runs one op, asserts result text
  snake/                   # example: canvas game
    view.jsx               # ViewSnake (render + HUD + overlays)
    engine.js              # pure game step: { snake, dir, food, over } -> next state
    manifest.json
    engine.test.js         # deterministic step tests (no DOM, no timers)
    style.css              # tool-scoped styles (optional; see C below)
  ccna/                    # example: quiz tool
    view.jsx               # ViewCcna (thin: QuizRunner + CCNA config + review screen)
    questions.js           # (temporary re-export of ccna-data.js slice; Idea 4 moves to JSON)
    manifest.json
    view.test.js           # answer flow, skip handling, best-score write
  stream/                  # example: complex tool that stays multi-file internally
    view.jsx               # ViewStream composition root
    chat.js                # chat reducer (pure, tested)
    chat.test.js
    vod.js                 # VOD/chapter helpers (pure, tested)
    manifest.json
    style.css
  …                        # 60 directories total at completion
```

Uniform rules (enforced by `check.py`, see Section 3):

1. `view.jsx` exports exactly one component: `export default function ToolView(props)`.
   The `View*` named exports disappear; the registry maps tool id → loader, and the
   loader imports the directory (`() => import("./tools/snake/view.jsx")`). No
   human must remember whether Snake's view is called `ViewSnake` or `SnakeView`.
2. `engine.js` (games/sims only) is framework-free: no Solid imports, no DOM, no
   timers, no storage. It exports `initialState(config)` + `step(state, input, dt)`.
   Everything random takes an injectable RNG (`mulberry32` in tests, `Math.random`
   in production) so engine tests are deterministic.
3. `manifest.json` carries the registry row (id/title/desc/section/view/module) that
   Idea 1's generator consumes — the per-tool manifests Idea 1 bootstraps from
   App.jsx find their permanent home here, colocated with the code they describe.
4. `view.test.js` / `engine.test.js` colocate with the tool. No central `tests/`
   directory for tool tests — the test lives next to the code and moves with it.
5. `style.css` is optional per tool (see part C). Tools without one use only global
   classes + primitives' classes.

**B. Shared primitives in `app/src/primitives/`.** An audit of the 9 tool modules
shows the same ~7 helpers reimplemented with small variations in each file. We
extract each once:

```
app/src/primitives/
  index.js           # re-exports + version note
  useKeys.js         # keyboard subscriptions (replaces Games.jsx + McGames.jsx useKeys)
  useCanvasLoop.js   # rAF loop with cleanup + pause-on-hidden + fixed-timestep helper
  useTimer.js        # interval/timeout with onCleanup (McMisc fortune, McTools restart)
  QuizRunner.jsx     # generic quiz state machine (answers, nav, review, scoring, persistence hook)
  ToolForm.jsx       # labeled form layout (replaces ad-hoc .tool-form divs + inline styles)
  StatRow.jsx        # stats/HUD line (score, best, level — one visual language)
  text.js            # esc + bbcode + emoteify pipeline (Apps.jsx bbcode, store.js esc, Stream emoteify)
  rng.js             # mulberry32 + helpers (dice, shuffle, pick) for engines + tests
```

Primitive contracts (sketched; full JSDoc in implementation):

```js
// useKeys: subscribes handler(e, isDown) to keydown/keyup, cleans up on unmount.
// Returns an unsubscribe function. Options: preventDefault for game keys.
export function useKeys(handler, opts = { prevent: ["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "] });

// useCanvasLoop: runs tick(dt) via rAF while mounted; pauses when document.hidden;
// fixed-step accumulator available via opts.fixed(1/60).
export function useCanvasLoop(canvasRef, tick, opts = {});

// QuizRunner: props { quiz: { id, title, questions: [{ q, options, answer, explain }] },
//   slice: "quiz.ccna", onFinish(result) }. Owns answers/nav/review UI + persistence
//   via state/ (Idea 2) + skipped-question guards. ViewCcna becomes ~60 lines of config.
export function QuizRunner(props) { … }
```

**C. Scoped styles with a global escape hatch.** Today's styling is two extremes: one
98-line global `styles.css` + rampant inline `style={{…}}` props (Games.jsx canvases,
tool buttons, Stream layout). Neither scales: the global file cannot grow to cover
60 tools without collisions, and inline styles cannot be themed, audited, or reused.
The rule going forward:

- Primitives own their classes in `app/src/primitives/primitives.css`
  (`.tool-form`, `.stat-row`, `.quiz-*`, …) — one visual language for common UI.
- Tools may ship `style.css` with classes prefixed by the tool id
  (`.snake-board`, `.ccna-review`) — enforced by check.py (`^\.<toolid>-[a-z]`).
- Inline `style={{…}}` is allowed **only** for dynamic values (positions, widths,
  colors computed at runtime) — enforced by an ESLint rule or, until linting
  exists, a check.py heuristic counting static inline-style props per file with a
  ratcheting cap (no new violations; existing ones fixed opportunistically).
- `check.py`'s `used ⊆ defined` class check (lines 102–114) is extended to union
  global + primitives + the importing tool's `style.css`, so per-tool stylesheets
  do not trip the gate (the prior review flagged this exact blocker).

**D. Route-level code splitting.** Idea 1's registry `loader` becomes a real dynamic
import per tool directory:

```js
// GENERATED tools.manifest.js (after Idea 3):
export const TOOLS = [
  { id: "snake", title: "Snake", …, loader: () => import("../tools/snake/view.jsx") },
  { id: "ccna", title: "CCNA Quiz", …, loader: () => import("../tools/ccna/view.jsx") },
  …
];
```

Vite emits one chunk per tool directory (plus a shared `primitives` chunk and a
`state` chunk via `manualChunks`). `ToolPage`'s `<Suspense>` + `<ErrorBoundary>`
(Idea 1, Phase 2/4) covers loading and failure states. Prefetching: the `Tools`
grid and `Explore` results add `<link rel="prefetch">` for hovered tools (a
10-line `prefetchTool(id)` helper using the loader function without awaiting it —
Vite handles the rest).

### 1.2 What we explicitly do not do

- We do **not** redesign any tool's UI or gameplay. Moves are verbatim first;
  primitive adoption is behavior-preserving (characterization screenshots per tool
  guard the swap). Balance tweaks, new features, and visual polish are separate PRs.
- We do **not** split `Stream.jsx` (37.8 KB) or `Apps.jsx` guestbook into per-tool
  directories beyond their natural boundaries: Stream is *one* tool (`stream/`)
  with internal modules (`chat.js`, `vod.js`), not 15 tools. The directory count
  target is ~60 (one per TOOLS id), not hundreds.
- We do **not** adopt CSS modules, Tailwind, or CSS-in-JS. The prefixed-`style.css`
  convention gives 90% of the scoping benefit with zero toolchain changes (and
  `app/package.json` is already in flux — no new dependencies in this proposal).
- We do **not** change tool *ids*, *titles*, *descriptions*, or *section membership*
  — those are registry data owned by Idea 1's manifests, which move verbatim into
  the tool directories.

### 1.3 Dependency discipline

```
tools/<id>/view.jsx ──> primitives/ ──> solid-js (only framework import)
       │                      │
       ├──> state/ (Idea 2)    └──> logic.js (pure fns, no imports)
       ├──> registry/ (manifest types only, never tool code)
       └──> NEVER: sibling tools/, shell/, routes/, App.jsx
```

The critical invariant: **no tool imports another tool.** Today's mega-modules make
this violation structurally likely (ViewSnake and ViewCcna share `Games.jsx` module
scope — a helper added for one is accidentally available to the other). Per-tool
directories + the check.py import gate make it impossible. Shared code *must* live in
`primitives/` (UI/behavior), `state/` (persistence), or `logic.js` (pure domain fns) —
the review question for every new helper becomes "which of these three owns it?",
which is exactly the design pressure the codebase currently lacks.

---

## 2. Justification

### 2.1 Problem statement

**Mega-modules.** Nine files hold 60+ views. The three largest — `Games.jsx`
(53.6 KB, 14 views: snake through ccna), `Apps.jsx` (51.7 KB: guestbook, signin,
shortener, go), `Stream.jsx` (37.8 KB: the entire streaming studio) — are each
larger than the whole shell (`App.jsx` 34.8 KB). Consequences:

- *Merge conflicts:* two game ports in flight touch the same file (`Games.jsx`
  took both `a3deb159` and `cdbe2cd5` within days — each adding ~200 lines to the
  same import block and adjacent view functions).
- *Cognitive load:* opening `Games.jsx` to fix Snake means loading 14 games into
  your head (or your editor's outline) to find one. New contributors cannot
  "own" a tool because no file corresponds to a tool.
- *Accidental coupling:* shared module scope means shared mutable state is one
  `let` away. `Games.jsx` already has module-level helpers (`useKeys`) used by
  some views but not others, with no declaration of which views depend on them.
  A change to `useKeys` (say, adding `preventDefault`) silently affects every
  keyboard game in the file — some of which may have relied on the old behavior.

**Duplicated primitives.** The same helpers are reimplemented per file with
drifting semantics:

- `useKeys` exists in **both** `Games.jsx` and `McGames.jsx` (verified in sampled
  heads — near-identical `keydown`/`keyup` + `onCleanup` bodies). Any divergence
  (one adds key-repeat filtering, the other does not) becomes a per-game input bug
  that presents as "Snake feels different from BedWars" with no obvious cause.
- Canvas games each hand-roll their loop: `setInterval`-vs-`requestAnimationFrame`,
  cleanup-vs-leak (a missing `onCleanup(clearInterval)` keeps the loop running
  after navigation — the McMisc `ViewFortune` timer and several Games.jsx loops
  were written at different times with different discipline), pause-on-hidden
  (nobody does it — background tabs burn CPU on games the user navigated away
  from).
- Quiz logic is copy-pasted between `ViewCcna` and `ViewOsquiz` (answers signal,
  index signal, next/prev, review screen, score computation) — and both copies
  contain the same skipped-question crash (`q.options[answers()[i()]]` with
  `undefined`), proving the copies drift in lockstep only when the bug is
  conspicuous. The next quiz tool will copy the same buggy shape a third time.
- Text pipelines: `esc` (store.js) → `bbcode` (Apps.jsx) → `emoteify` (Stream.jsx)
  form an accidental pipeline split across three files with no shared contract.
  Stream's `emoteify` splits on `/(<[^>]*>)/g` to avoid mangling tags — a subtle
  invariant that breaks if Apps.jsx's `bbcode` output shape changes, with no test
  covering the composition because the composition only exists at runtime.

**No code splitting.** `App.jsx` lines 3–11 statically import all 9 tool modules;
`Games.jsx` line 4 statically imports the 975-line `ccna-data.js`. The production
bundle therefore contains every tool + the entire CCNA question bank on first
paint — for a visitor who opens one calculator. Prior-review evidence confirms:
no `lazy()` anywhere. Beyond load time, this also poisons caching (any tool edit
invalidates the whole bundle) and dev-server iteration (any tool edit re-transforms
the shell graph).

**No per-tool test seam.** `engine.js`-shaped pure logic (snake stepping, 2048
merging, quiz scoring, splitwise balances) is currently inline in view components
entangled with signals, timers, and canvas calls. It cannot be unit-tested without
a DOM + timer mocks + Solid test harness. The result is the prior review's
finding: zero unit tests for shell-adjacent logic. The refactor creates the seam
(pure engines), and the engines arrive with tests — testing becomes a side effect
of the module shape rather than a separate campaign.

### 2.2 Repo evidence (inspected file bodies)

- `app/src/tools/Games.jsx` (53,644 bytes, head + prior-review full read of the
  four newest ports): 14 exported views (`ViewSnake` … `ViewCcna`); module-level
  `useKeys`; static `import { CCNADATA } from "../ccna-data.js"` (line 4) pulling
  53 KB of quiz data into every bundle; ViewShoot scoring/hitbox quirks and the
  CCNA/OS-Quiz skipped-answer crash live here. Canvas views use inline
  `style={{…}}` for sizes and observe heterogeneous loop discipline.
- `app/src/tools/Apps.jsx` (51,733 bytes, head read): guestbook (with `gbNorm`,
  `gbId`, `gbHandle`, `bbcode`), signin, shortener, go. `bbcode` composes over
  `esc` from store.js — the first two stages of the accidental text pipeline.
- `app/src/tools/Stream.jsx` (37,778 bytes, head read): `sload`/`ssave` storage
  duplicates (Idea 2), `EMOTES` + `emoteify` (third text-pipeline stage),
  channel/live/chat/predictions/polls/clips/VOD/scheduling — one tool with ~8
  internal domains that deserve internal modules but must stay one chunk.
- `app/src/tools/McGames.jsx` (18,528 bytes, head read): second `useKeys` copy;
  `dist2` helper; BedWars/BuildFFA/ClanWars sims with `storeGet("bw-lb")` stats.
- `app/src/tools/McTools.jsx` (15,972 bytes, head read): 21 small views (lock,
  tablist, autosave, …) — the highest view-count-per-KB file, ideal first
  migration batch (each view is nearly independent already).
- `app/src/tools/McMisc.jsx` (9,176 bytes, head read): fortune/apocalypse/hearth/
  realms/chall/streuland; `ViewFortune` timer (`setInterval` + `onCleanup`) is the
  canonical `useTimer` extraction candidate.
- `app/src/tools/Apps2.jsx` (17,429 bytes, head read): splitwise/speedtest/sorting/
  todo/notes/dataopt; splitwise `balance(u)` is pure and testable once extracted.
- `app/src/tools/CalcTools.jsx` (3,982 bytes, head read): the six `logic.js`-backed
  views — thinnest file, ideal pilot (low risk, proves the directory shape +
  manifest + test colocations in one small PR).
- `app/src/tools/Trip.jsx` (5,612 bytes, head read): ViewTrip composes
  `trip-data.js` (`TRIP`, `TRIP_DE`, `STR`, `TABS`, `LANG_KEY`, `initialLang`) —
  data + language + checklist concerns that Idea 4 disentangles; this proposal
  only wraps it as `trip/view.jsx` + `manifest.json` without changing the data flow.
- `app/src/App.jsx` lines 3–11 + 97–159: static view imports captured in the TOOLS
  literal — the exact lines this proposal (via Idea 1's loader seam) replaces with
  per-tool dynamic imports.
- `app/tools/check.py` lines 84–94 (import/export cross-check), 96–100 (brace
  balance over `SRC.rglob("*.jsx")`), 102–114 (used⊆defined CSS classes): all three
  checks must be extended for the new layout (per-tool default exports instead of
  named `View*` imports; `rglob` already covers subdirectories — no change needed;
  CSS union across global + primitives + tool stylesheets).

### 2.3 Alternatives considered

**Alternative A: Keep mega-modules, add `lazy()` per module (9 chunks).** One-line
change per TOOLS row: `loader: () => import("./tools/Games.jsx")`. This gets most
of the bundle win for ~1% of the effort (visitors who never play games skip 53 KB
of Games.jsx). Tempting — and explicitly the *Phase 1* of this proposal (see
Section 3: lazy-per-module first, split into directories second). As the end state,
though, it preserves every other problem: merge conflicts, accidental coupling,
untestable engines, duplicated primitives, no per-tool ownership. Verdict: do it
first as the cheap win, but do not stop there.

**Alternative B: Split by view count, not by tool (one file per current export).**
E.g. break `McTools.jsx` into 21 files but keep `Games.jsx`'s 14 views together
because "games share canvas helpers". This is splitting by size rather than by
domain boundary — it reduces file sizes without establishing the ownership rule
(one directory = one tool id = one manifest = one chunk). Shared canvas helpers
belong in `primitives/` regardless; keeping views together "because they share a
helper" is how the mega-modules formed in the first place. Verdict: reject; the
directory-per-tool-id rule is the whole point, and helpers move to primitives.

**Alternative C: Monorepo packages (`packages/snake`, …) with a workspace manager.**
Full npm-workspace/pnpm treatment with per-tool `package.json`, versioning, and
cross-package imports. Appropriate for independently releasable libraries; massive
overkill for 60 views in one statically served app with no independent release
train. It would also fight the Idea 1 generator (which assumes a flat predictable
layout) and complicate `vite build` (workspace resolution, chunk naming). Verdict:
reject. Revisit only if tools gain server components or independent deployables —
no such requirement exists.

**Alternative D: Extract primitives without moving views (codemod in place).**
Replace the 9 `useKeys` copies with one import, unify quiz logic via a shared
`QuizRunner`, etc., but leave views in their mega-modules. This fixes duplication
while avoiding 60 directory moves. Problem: without the module boundary, nothing
prevents re-duplication (the next contributor adds a local `useKeys2` because they
did not know the shared one exists — discoverability requires the import to be the
*only* way to get the behavior, and in a mega-module the local copy is always one
paste away). The directory split is the enforcement mechanism for the primitive
reuse, not just tidiness. Verdict: reject as end state; accept as the *order of
operations within each tool migration* (extract-then-move per tool, so each tool PR
is self-contained and reviewable).

### 2.4 Expected impact

- **Bundle:** initial JS (parsed) drops by the sum of unvisited tool code. Rough
  sizing from sampled file lengths: tools total ~200 KB source (~60–80 KB
  gzipped est.); shell + primitives + state + registry ≈ 60 KB source. A first-
  paint visitor opening `/` (no tool) goes from ~260 KB to ~60 KB source-equivalent
  — but these are estimates; Section 3's bundle audit makes them measurements with
  a ratchet (CI fails if the entry chunk grows beyond budget +10%).
- **Duplication:** `useKeys` 2→1, quiz runners 2→1 (+N future quizzes free), canvas
  loops ~8 ad-hoc → 1, text pipeline 3 files → 1 tested module, timers ~5 ad-hoc →
  1. check.py gains a duplication smoke test (no `addEventListener("keydown"` and
  no `setInterval(` outside `primitives/`).
- **Conflicts:** tool PRs touch disjoint directories by construction; the only
  shared files in a tool PR are the (generated) registry manifest (Idea 1) and
  possibly `primitives/` (review-visible, versioned, tested).
- **Tests:** every game engine + every quiz flow + splitwise balances + guestbook
  normalization gain unit tests as a side effect of extraction (target: ≥150 new
  cases across tool engines, all deterministic, no DOM).
- **Onboarding:** `docs/ADD-A-TOOL.md` (Idea 1) grows a second page: "copy
  `tools/_template/` (view + manifest + test stubs), implement, run gen + tests" —
  the template directory ships in this proposal.

---

## 3. Implementation plan

### Phase 0 — Bundle baseline + per-tool goldens (0.5 day)

1. Run `vite build` on the base commit; record `dist/assets` entry-chunk size
   (raw + gzip), total JS, and a per-module breakdown (Vite's `--mode analyze` or
   `rollup-plugin-visualizer`; if neither is available, a 30-line esbuild-metafile
   reader — no new dependencies required). Freeze as
   `docs/enhancements/worker-1/baseline-bundle.json` (reference) and set the entry
   budget: `baseline_entry_gzip * 0.5` after Phase 1, `* 0.35` after Phase 4.
2. Extend the Idea 1 route goldens with per-tool interaction goldens for the 6
   trickiest tools (snake, shoot, ccna, osquiz, stream, guestbook): scripted
   input sequences (key presses, quiz answers, chat posts) + canvas/screenshot
   capture. These guard the engine extractions (same inputs → same pixels/state).
3. Freeze the duplication inventory: grep counts for `addEventListener("keydown"`,
   `setInterval(`, `getContext("2d"`, `q.options[answers` across `tools/` — each
   count must drop to the Section 1 target (keydown: 2→0 outside primitives, etc.)
   by Phase 4.

### Phase 1 — Lazy per module (0.5 day, the cheap win)

1. Change Idea 1's generated loaders from static wrappers to 9 dynamic imports
   (one per current mega-module). If Idea 1 has not landed yet, hand-write the 9
   loaders in App.jsx's TOOLS literal directly (a 9-line diff) and let the
   generator adopt them later — this phase must not block on Idea 1's Phase 3.
2. Add `manualChunks` to `vite.config.js`:

```js
build: {
  rollupOptions: { output: { manualChunks: {
    solid: ["solid-js", "solid-js/web"],
    shell: ["./src/App.jsx"],   // post-Idea-1: registry+router+shell+routes
  } } },
}
```

   Tool modules become automatic async chunks (one per `import()`); `solid` and
   `shell` stay cached across tool edits.
3. Verify: entry chunk shrinks (no tool code — grep entry bundle for sentinels
   `ViewSnake`, `CCNADATA`, `EMOTES`, all absent); navigating to `#/tool/snake`
   fetches exactly one additional chunk; back-navigation uses the cached chunk
   (no refetch).
4. Tests: chunk-manifest assertion (build output contains `tools-Games-*.js` etc.);
   navigation smoke (each of the 9 module chunks loads on first visit to one of
   its tools, renders without error).

Acceptance: bundle audit shows entry ≤ 50% of baseline gzip; all goldens green.

### Phase 2 — Primitives extraction (2 days)

Build `app/src/primitives/` bottom-up, each primitive with tests *before* its first
consumer migrates:

1. `rng.js` (0.25 day): `mulberry32(seed)`, `dice(rng,n)`, `shuffle(rng,arr)`,
   `pick(rng,arr)`. Tests: determinism (same seed → same sequence), distribution
   smoke (chi-square-ish bucket check on dice(6) over 6000 rolls — loose bounds,
   no flakiness), no `Math.random` calls inside (grep gate).
2. `useKeys.js` + `useTimer.js` + `useCanvasLoop.js` (0.5 day): move the best of
   the existing copies (Games.jsx `useKeys` + prevent-default options; McMisc
   timer discipline + pause-on-hidden; new rAF loop with fixed-step accumulator).
   Tests: useKeys dispatches down/up + unsubscribes on cleanup (jsdom-less: Solid
   `render` with a test host is available once vitest lands; until then, test the
   framework-free core — `createKeyHandler` — with `node --test` and keep the
   Solid wrapper to 5 untested lines); useTimer fires/cancels; useCanvasLoop
   advances fixed steps deterministically with a fake rAF.
3. `text.js` (0.5 day): `esc` (moved from store.js/state), `bbcode` (moved from
   Apps.jsx), `emoteify` (moved from Stream.jsx) + `renderPost(source)` composing
   all three. Tests: XSS battery (`<script>`, `javascript:` URLs, `[img]` with
   non-http src, quote-breaking), bbcode nesting, emote-inside-tag preservation
   (the `/(<[^>]*>)/g` invariant gets 5 dedicated cases), idempotence
   (`renderPost(renderPost(x)) === renderPost(x)` for representative inputs).
4. `ToolForm.jsx` + `StatRow.jsx` + `primitives.css` (0.25 day): presentational only;
   snapshot tests (render → HTML string compare).
5. `QuizRunner.jsx` (0.5 day): the largest primitive. Props:

```jsx
<QuizRunner
  quizId="ccna-itn-1-3"
  title="ITN: Module 1-3"
  questions={[{ q, options, answer, explain }]}
  slice="quiz.ccna"          // Idea 2 persistence (falls back to memory pre-Idea-2)
  showExplanations={true}
  onFinish={({ score, total, answers }) => …}
/>
```

   Owns: current-index signal, answers map (with explicit `undefined` = skipped),
   prev/next/flag navigation, progress bar, review screen (per-question
   correct/skipped/wrong with explanations), score computation, best-score write,
   resume-vs-restart prompt. Ships with 25 tests covering the full flow including
   the skipped-question review that crashes today.

   Compatibility note: `QuizRunner` consumes `state/` (Idea 2) when available but
   **must not block on it** — it accepts a `storage` prop defaulting to an in-memory
   adapter with the same `{ load, save }` interface. Pre-Idea-2, quizzes get
   resume-within-session; post-Idea-2, the slice prop activates persistence with no
   view changes.

Acceptance: all primitives tested (≥80 cases); zero consumers yet (extraction only —
consumers migrate in Phase 3, keeping each PR reviewable); check.py duplication
smoke test added in warn mode (errors after Phase 3).

### Phase 3 — Tool migration (4 days, batched)

Migration order (easiest → hardest; each batch is 1–2 PRs):

| Batch | Tools | Why this order |
|---|---|---|
| 3a (0.5 day) | `calc,bmi,bruch,tokyo,verbrauch,wetter` (CalcTools) + `tools/_template/` | Thinnest views; proves directory+manifest+test shape; template ships here |
| 3b (1 day) | 21× McTools + 6× McMisc | Small independent views; bulk move with a script + spot review |
| 3c (1 day) | `snake,pong,tictactoe,hangman,guess,play2048,tank,tama,viz,park,orb` (Games minus quizzes/shooter) | Engine extractions (pure step fns + deterministic tests) |
| 3d (1 day) | `shoot,ccna,osquiz` | Shoot fixes (scoring/hitbox per prior review, now testable in engine); quizzes adopt QuizRunner |
| 3e (0.5 day) | `guestbook,signin,shortener,go,splitwise,speedtest,sorting,todo,notes,dataopt` | Apps/Apps2; guestbook adopts text.js; splitwise balance engine tested |

Per-tool migration recipe (mechanical; scripted where possible):

1. `mkdir tools/<id>/`; move the view function verbatim to `view.jsx` as default
   export; move its manifest row (Idea 1) to `manifest.json` (or write it if Idea 1
   has not landed — same shape, generator adopts later).
2. Replace local helpers with primitive imports (`useKeys`, `useTimer`,
   `useCanvasLoop`, `text.js`, `QuizRunner` as applicable). Delete the local copies.
3. Extract `engine.js` where applicable (games/sims/calculators): pure
   `initialState` + `step`; view keeps signals/canvas/render only. RNG flows from
   `rng.js` (production seed = `Date.now()`, tests use fixed seeds).
4. Move inline static styles to `style.css` with `.id-` prefix; keep dynamic inline
   styles with a `// dynamic:` comment (satisfies the linter heuristic).
5. Write `engine.test.js` (deterministic: fixed seeds, no timers) + extend the
   tool's golden interactions if behavior-adjacent (shoot scoring, quiz review).
6. Update the registry loader to the new path; delete the old named export from the
   mega-module; when a mega-module's last view migrates, delete the file.
7. Run: tool goldens + engine tests + `check.py` (import-direction, default-export,
   CSS-prefix, no-sibling-import gates).

Special cases:

- **Stream** (`stream/`): does *not* split into directories per feature. It becomes
  one directory with internal modules (`view.jsx`, `chat.js`, `vod.js`,
  `predictions.js`, `clips.js`, `style.css`, `manifest.json`). Internal modules may
  import each other (same tool) but nothing outside except primitives/state/logic.
  Chat and VOD helpers get pure-function tests (emote replacement, chapter
  boundaries, points arithmetic).
- **Trip** (`trip/`): thin wrap only (`view.jsx` + `manifest.json`); data-layer
  disentangling is Idea 4. Its `style.css` adopts the existing `.trip-*` classes
  (rename to `.trip-*` — they already carry the prefix by luck; codify it).
- **BedWars/BuildFFA/ClanWars** (`bedwars/`, `buildffa/`, `clanwars/`): sim cores
  (`damageBed`, economy ticks, rating updates) extract to `engine.js` with tests;
  the `dist2` helper moves to `primitives` only if 2+ tools use it after migration
  (else it stays in `bedwars/engine.js` — no speculative sharing).

### Phase 4 — Enforcement + cleanup + audit (1 day)

1. Flip check.py duplication smoke test from warn to error; add gates: one-
   `manifest.json`-per-directory, default-export-only in `tools/*/view.jsx`,
   no-sibling-tool-imports, CSS-prefix rule, `.tool-form`-without-ToolForm
   heuristic (warn-only, ratcheted).
2. Delete `app/src/tools/_shared/` compat re-exports and any remaining mega-module
   husks.
3. Final bundle audit: entry ≤ 35% of baseline gzip; per-tool chunks table
   published in the PR (tool → chunk KB, sorted desc — the 3 largest get follow-up
   issues if they exceed 30 KB gzip each, which would indicate a missed engine/data
   split or an Idea 4 candidate).
4. Add hover-prefetch (`prefetchTool`) to Tools grid + Explore results; verify via
   network log that hovering emits a prefetch and clicking uses the prefetched
   chunk (no duplicate fetch).
5. Publish `docs/ADD-A-TOOL.md` page 2 (template walkthrough) + `docs/PRIMITIVES.md`
   (catalog with props tables + do/don't examples).

### Files touched (summary)

| Action | Files |
|---|---|
| Create | `app/src/primitives/*` (9 modules + css + tests), `app/src/tools/<id>/*` (~60 dirs × 2–5 files), `app/src/tools/_template/*`, `docs/PRIMITIVES.md` |
| Rewrite | `app/tools/check.py` (5 new gates), `app/vite.config.js` (`manualChunks`), `docs/ADD-A-TOOL.md` (page 2) |
| Delete | 9 mega-modules (after last view migrates), `_shared/` compat |
| Update | Idea 1 generated loaders (path flip per batch), `app/src/styles.css` (slim as tools adopt `style.css` — classes move out, never duplicated) |
| Unchanged | `app/src/logic.js` (consumed, not changed), servers, `state/` (consumed via `useStore`), registry API |

### Test matrix (all phases)

| Suite | Scope | Cases | Gate |
|---|---|---|---|
| Bundle audit | entry + 9 module chunks → 60 tool chunks | size ratchets (50% → 35%) + sentinel grep | Phase 1 + Phase 4 merge |
| Per-tool interaction goldens | 6 tricky tools | scripted inputs → pixels/state | Green on every migration batch |
| Primitive unit tests | rng, keys, timer, loop, text, quiz, forms | ≥80 | Phase 2 merge |
| Engine tests | every game/sim/calc engine | ≥150 deterministic (fixed seeds) | Per-batch merge |
| check.py new gates | tree-wide | 5 gates (imports, exports, CSS, duplication, manifest) | Warn in Phase 2–3, error in Phase 4 |
| Prefetch check | Tools grid + Explore | hover→prefetch, click→no-refetch | Phase 4 merge |

---

## 4. Risks and mitigations

### R1 — Engine extraction changes game feel

**Risk:** Moving Snake's step logic from a `setInterval` closure into a pure
`step(state, input, dt)` + `useCanvasLoop` rAF driver can subtly alter timing:
interval drift vs rAF cadence, dt-scaling vs fixed-step, key-repeat handling in the
new `useKeys`. Players notice 10 ms of input-latency change even when screenshots
match. "Behavior-preserving" is harder to prove for feel than for pixels.

**Mitigation:** (1) Parametrize, do not redesign: the extracted engine takes the
*tick duration* as config, initialized to the exact interval the old code used
(Snake: whatever `setInterval(..., N)` passed — measured, not assumed). The rAF
driver uses a fixed-step accumulator with the same N, so the simulation advances in
identical quanta; rAF only changes *render* smoothness, not sim timing. (2) The
Phase 0 interaction goldens include *timed* sequences (e.g. "hold Right for 500 ms →
snake head at (x,y)"), which catch timing drift that static screenshots miss.
(3) Each game batch gets a human playtest checklist (5 minutes per game: move, die,
restart, best-score) — documented in the batch PR, not left to chance. (4) If any
game's feel proves irreproducible under the new loop (unlikely but possible for the
jankiest interval chains), that game keeps its legacy loop *inside its own
directory* with a `// legacy-loop: <reason>` comment and a follow-up issue —
per-tool isolation means one exception does not contaminate the pattern.

### R2 — QuizRunner over-generalizes (CCNA and OS Quiz are different shapes)

**Risk:** CCNA is 14 multi-question quizzes with explanations + review + bests;
OS Picker is 4 questions → scoring table → recommendation. A single `QuizRunner`
that covers both may end up with 15 props and 4 render modes — a mini-framework
worse than two copies.

**Mitigation:** Design `QuizRunner` around the *answered-questions* core both share
(index, answers map with skipped support, nav, review list, score fn) and push the
differences into props/slots: `scoring: "per-question" | "weighted-table"`,
`resultView: Component` (CCNA review table vs OS recommendation card), `questions`
as data. If the prop count exceeds ~8, split into `QuizRunner` (core) +
`ReviewList` + `ScoreTable` composables rather than growing one component — the
primitive is allowed to be three small pieces. The 25 QuizRunner tests include both
CCNA-shaped and OS-shaped fixtures, so over-fitting to one quiz fails the suite.
And crucially: the two quiz views are migrated in the *same* batch (3d) by the same
author, so the abstraction is validated against both consumers before it ships —
never "build the framework now, migrate the second consumer later."

### R3 — 60-directory migration stalls halfway (the eternal 50%)

**Risk:** Batches 3a–3b (easy) land quickly; 3c–3d (engines, quizzes) drag; the tree
sits for months with half the tools in directories and half in mega-modules, and
every new tool author asks "which pattern do I follow?" Meanwhile the `_shared/`
compat layer and dual loader paths accumulate cruft.

**Mitigation:** (1) Time-box: the plan budgets 4 days for Phase 3 across 5 batches —
small enough to run as one focused sprint, not a background campaign. (2) Ratchet,
not flag day: check.py's new gates apply to *migrated* directories from day one
(any new tool directory must satisfy them) while mega-modules carry a shrinking
allowlist (file names listed explicitly; removing a file from the allowlist is part
of its migration PR). New tools have exactly one blessed path (`_template/`) from
the 3a PR onward — no ambiguity. (3) The mega-module husks get uglier as views
leave (re-export stubs + deprecation headers), creating natural pressure to finish.
(4) If the sprint still stalls, the defined fallback is Alternative A (lazy per
module) as the resting state: Phases 1–2 alone (lazy chunks + tested primitives
with zero consumers... no — primitives *need* consumers to prove themselves).
Honest fallback: finish 3a+3b+primitives-consumers for CalcTools/McTools/McMisc
(33 tools, the bulk by count), and leave Games/Apps/Stream (the complex 27) on
per-module lazy with follow-up issues. The 80/20 split is explicit, not accidental.

### R4 — Chunk-count explosion hurts HTTP/1.1 or high-latency users

**Risk:** 60 tool chunks + primitives + state + shell + solid ≈ 65 requests on a
cold full traversal (vs ~3 today). On HTTP/1.1 (no multiplexing) or 3G, per-request
overhead could outweigh the byte savings for users who visit many tools per session.

**Mitigation:** (1) Both servers (`server.py` prod, Vite dev) serve over HTTP/1.1
today — but browsers open 6 parallel connections per origin, and tool visits are
*sequential* user navigations (one chunk per visit), not a 65-request burst. The
realistic comparison is first-paint bytes (65% smaller) + one chunk fetch per
subsequent tool visit (~2–15 KB gzip each, comparable to one image). (2) Hover-
prefetch (Phase 4) hides the per-visit latency for grid-driven navigation.
(3) `manualChunks` keeps the shared code (solid, shell, primitives, state) in 4
long-lived cached chunks, so repeat visits fetch only the tool chunk. (4) Measure:
the Phase 4 audit includes a WebPageTest-style multi-navigation trace (home → 5
tools) comparing total bytes + total time vs baseline. If per-chunk overhead
regresses the trace, the mitigation is chunk grouping (Vite `manualChunks` mapping
small same-section tools into section chunks: `play-games.js`, `mc-tools.js`) —
a config change, not an architecture change. The directory layout does not dictate
the chunk layout 1:1.

### R5 — CSS-prefix rule breaks shared tool patterns

**Risk:** Two tools legitimately share a visual pattern (e.g. BedWars and BuildFFA
shop tables) that today comes free via the global stylesheet or copy-pasted inline
styles. The `.id-` prefix rule forces the pattern into `primitives.css` (correct but
heavier-weight) or duplicated per-tool CSS (violates DRY).

**Mitigation:** The rule has a deliberate escape valve: genuinely shared patterns
graduate to `primitives/` as a component (`ShopTable.jsx` + `.shop-*` classes) —
which is the *desired* outcome (shared UI becomes a tested primitive instead of
copy-paste). For the transitional period, `style.css` files may `@import` a sibling
tool's stylesheet explicitly (`@import "../bedwars/shop.css"` with a
`/* shared-with: buildffa */` comment) — visible, greppable, and flagged by check.py
as a graduation candidate in warn mode. What the rule forbids is *silent* sharing
(global classes that two tools happen to use, where changing one breaks the other)
— the failure mode we have today.

### R6 — Test-runner chicken-and-egg (vitest not installed yet)

**Risk:** Engine tests are specified for vitest, but `app/package.json` is currently
deleted and no runner is configured. If the test-gate workstream (Idea 5 / sibling
proposals) slips, Phase 2–3 tests have nowhere to run.

**Mitigation:** Every pure-module test (`rng`, engines, text pipeline, quiz scoring
core, splitwise balances) is written in **dependency-free style**: plain `node --test`
with `node:assert`, zero framework imports. These run today (`node --test
app/src/tools/snake/engine.test.js`) with no `package.json`, no install step, no
config. Only the thin Solid-wrapper tests (`useKeys` binding, `QuizRunner` render,
snapshot tests) need vitest/jsdom — and each such test file is structured so the
framework-free core is tested under `node --test` while the wrapper stays ≤10
uncovered lines until vitest lands. No phase blocks on the runner.

---

## 5. Rollout and next steps

### 5.1 Sequencing

- **After Idea 1 Phase 2** (ToolPage lazy seam exists): Phase 1 here flips the seam
  to real dynamic imports. If Idea 1 is delayed, Phase 1 hand-writes 9 loaders in
  App.jsx (documented fallback, 9-line diff).
- **After Idea 2 Phase 1** (state/ exists) for quiz persistence props — but
  QuizRunner's storage-adapter prop means Phase 2 here does not block on it.
- **Before Idea 4** (data-layer extraction): `ccna/questions.js` and trip data are
  wrapped as tool-local modules first, giving Idea 4 clean move sources (one
  importer per dataset instead of mega-module transitives).
- **With Idea 5** (tooling): check.py gates land incrementally per batch; bundle
  audit tooling is shared.

### 5.2 PR plan

| PR | Content | Size | Risk |
|---|---|---|---|
| #C1 | Phase 0: bundle baseline + interaction goldens + duplication inventory | Small (tooling) | None |
| #C2 | Phase 1: lazy-per-module + manualChunks + chunk tests | Small (~40 lines) | Low — 9-line loader flip, goldens guard |
| #C3 | Phase 2a: rng/keys/timer/loop + tests | Medium (~400 lines) | Low — new code, no consumers |
| #C4 | Phase 2b: text.js + XSS battery + ToolForm/StatRow + css | Medium (~450 lines) | Low — new code, no consumers |
| #C5 | Phase 2c: QuizRunner + 25 tests + storage adapter | Medium (~500 lines) | Medium — largest primitive; dual-fixture tests mitigate |
| #C6–C10 | Phase 3 batches 3a–3e (one PR per batch) | 5× medium-large (moves + engines + tests) | Low-medium each — goldens + engine tests guard |
| #C11 | Stream internal modules + Trip wrap | Medium (~300 lines moved) | Low — single-tool scope |
| #C12 | Phase 4: gates to error + prefetch + docs + final audit | Medium (~200 lines) | Low — enforcement + docs |

#C5 and #C9 (batch 3d: shoot+quizzes) require two reviewers (primitives owner +
games owner). All others need one. Batches #C6–C10 can run in parallel by different
authors once #C3–C5 land (disjoint directories — the architecture pays for itself
during its own construction).

### 5.3 Post-merge follow-ups (not in scope)

- **Game-feel tuning pass.** The extracted engines make difficulty/feel constants
  (speeds, spawn rates, hitboxes) first-class config. A dedicated pass can expose
  them per game (and fix the ViewShoot double-score + hitbox issues precisely, with
  engine tests pinning the new behavior). Tracked as gameplay issues, not
  architecture.
- **Touch controls.** Keyboard-only games (`useKeys` consumers) need touch/pointer
  equivalents. With input centralized in one primitive, a `usePointer` companion +
  per-game touch mapping becomes tractable. (Prior-review UX finding; now
  architecturally enabled.)
- **Tool-level error telemetry (local).** `<ErrorBoundary>` per tool (Idea 1) +
  per-tool chunks means chunk-load failures are attributable. Log them to a
  `diagnostics` state slice (Idea 2) for the settings/debug view. No network
  telemetry — local-first.
- **Section-chunk grouping.** Only if the R4 multi-navigation trace regresses (see
  mitigation). Config change in `vite.config.js`, no code moves.
- **i18n string extraction.** Per-tool directories are the natural home for per-tool
  `strings.json` when the i18n workstream starts (prior-review finding: mixed
  DE/EN). The directory split does not solve i18n, but it gives every string an
  owner.

### 5.4 Definition of done

- [ ] `app/src/tools/` contains ~60 tool directories + `_template/` + zero
      mega-modules (grep `export function View` outside `tools/*/` returns nothing).
- [ ] `app/src/primitives/` ships 9 modules, each with tests (≥80 primitive cases,
      ≥150 engine cases total).
- [ ] Entry chunk ≤ 35% of baseline gzip; per-tool chunk table published; no tool
      code in entry (sentinel grep clean).
- [ ] Duplication inventory at target: 0 `keydown`/`setInterval`/`getContext("2d"`
      outside `primitives/` (+ `stream/` internal exception only if documented).
- [ ] All 5 check.py gates green in error mode; mega-module allowlist deleted.
- [ ] Interaction goldens green for all 6 tricky tools; route goldens green.
- [ ] `docs/ADD-A-TOOL.md` (p.2) + `docs/PRIMITIVES.md` published; a new tool built
      from the template by someone who did not write this proposal (validation).
- [ ] QuizRunner serves both CCNA + OS Picker with the skipped-question crash fixed
      and covered (regression test renders review with all-skipped answers).

---

*End of Idea 3. Word-count target: ≥3000. Verify with the shell before submitting.*
