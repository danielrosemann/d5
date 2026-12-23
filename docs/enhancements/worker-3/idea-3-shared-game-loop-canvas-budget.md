# Idea 3: A Shared Game Loop and Canvas Performance Budget

**TL;DR:** d5's fourteen game views each hand-roll their own frame loop:
`requestAnimationFrame` chains in `Games.jsx` (8 sites) and `McGames.jsx`
(4 sites) mixed with `setInterval` steppers (75 ms–5 s), per-frame
full-canvas repaints, frame-rate-dependent movement (no delta time), no
`devicePixelRatio` handling anywhere (canvases are CSS-stretched, so they
render blurry *and* waste fill rate), and canvas 2D contexts fetched
repeatedly instead of once. It runs today because the games are small —
but every new game copies the worst pattern of its predecessor, speeds
vary between 60 Hz and 120 Hz displays, and background tabs keep burning
CPU because no loop pauses on `visibilitychange`. This proposal introduces
one shared loop module (`app/src/fx/loop.js`: fixed-timestep update,
rAF-throttled render, delta-time, DPR-aware canvas setup with a capped
ratio, visibility auto-pause, per-game frame budgets) and migrates all
canvas games onto it, plus an FPS-meter overlay for development and a CI
frame-budget test. It is scoped strictly to loop mechanics and canvas
setup: worker-2 idea-4 owns game *correctness* (scoring, hitboxes, rules),
the UX workstream owns touch controls and art — this proposal changes how
frames are scheduled and how canvases are sized, never what any game does.
Estimated effect: identical gameplay at any refresh rate, ~30–50% less
main-thread time per frame across the game views, zero CPU burn in hidden
tabs, crisp rendering on high-DPR phones, and a budget that fails CI when
a future game blows its frame allowance.

---

## 1. The idea

### 1.1 One-paragraph statement

Replace fourteen bespoke frame loops with one tested scheduler and one
tested canvas-setup helper: `createLoop({ update, render, tickHz })` runs a
fixed-timestep simulation (default 60 Hz, accumulator with spiral-of-death
clamp) decoupled from a rAF-driven render pass that interpolates or
extrapolates by alpha, auto-pauses when the tab hides or the view
unmounts, and reports per-frame update/render milliseconds to a dev-only
overlay and to a `performance.measure` trail the CI budget test reads;
`fitCanvas(canvas, { maxDpr })` sizes the backing store to CSS pixels ×
capped DPR (default cap 2), re-fits on resize via `ResizeObserver`, and
returns a context configured once (no per-frame state churn). Games keep
100% of their rules, input, and drawing code — the migration swaps loop
plumbing only, game by game, with a before/after frame-time table per game
recorded in the final report.

### 1.2 What we build

**A. `createLoop` (`app/src/fx/loop.js`, ~180 lines, zero dependencies).**

```js
import { createLoop } from "../fx/loop.js";

const loop = createLoop({
  tickHz: 60,                 // fixed simulation step
  maxSteps: 4,                // spiral-of-death clamp per frame
  update(step, state) { … },  // fixed-dt game logic (mutates state)
  render(alpha, state) { … }, // draws; alpha interpolates between ticks
  onHidden: "pause",          // pause | keep-rendering (default pause)
  budget: { updateMs: 4, renderMs: 8 },  // CI-enforced ceilings (§3.4)
});
loop.start();                 // idempotent; no-op if already running
onCleanup(() => loop.dispose());  // cancels rAF, removes listeners
loop.stats();                 // { fps, updateP95, renderP95, dropped }
```

Semantics worth pinning down for review. The accumulator pattern is the
textbook fixed timestep: `acc += dt; while (acc >= step && n < maxSteps)
{ update(step); acc -= step; n++ }`, with leftover `acc` dropped (and
counted in `stats().dropped`) when the clamp trips, so a 5-second tab
freeze resumes gracefully instead of simulating 300 catch-up ticks.
`render(alpha)` receives `acc / step` for interpolation; games whose art
is coarse (Snake, 2048) may ignore alpha, games with smooth motion
(Shooter, Orb, Tank) lerp positions — the loop supports both without
forcing either. Visibility handling listens to `visibilitychange` and
`pagehide`: on hide the loop stops scheduling (rAF would throttle anyway,
but `setInterval`-based games today do *not* throttle — the Tama 5 s tick
and Tamagotchi steppers keep firing); on show it resets the clock so no
giant `dt` leaks through.Crucially, `start()` is idempotent and
`dispose()` is total: today's ViewShoot double-schedules rAF (once inside
`frame`, once in `createEffect` — `Games.jsx` lines 1153 and 1166), and
the shared loop makes that class of bug unrepresentable.

**B. `fitCanvas` (`app/src/fx/canvas.js`, ~120 lines).** Every game canvas
today declares fixed `width`/`height` attributes and CSS-stretches to
`width: 100%` (e.g., ViewShoot line 1171: `max-width: 640px`), which means
a phone with DPR 3 renders a 640-px backing store stretched over ~1200
physical pixels — blurry output that still costs a full-canvas fill per
frame. `fitCanvas` does the standard correct thing:

```js
import { fitCanvas } from "../fx/canvas.js";
const ctx = fitCanvas(cv, { maxDpr: 2, observe: true });
// backing store = cssSize × min(devicePixelRatio, maxDpr); ctx pre-scaled
// via setTransform so game code keeps drawing in CSS pixels.
```

The DPR cap of 2 is deliberate: beyond 2× the visual gain on game art
(solid `fillRect` sprites) is nil while fill cost quadruples. `observe:
true` attaches a `ResizeObserver` that re-fits on layout change
(orientation rotation, devtools docking) and reports through the same
stats channel. The helper also centralizes context acquisition — one
`getContext("2d", { alpha: false })` per canvas (`alpha: false` where the
game fully paints the background, which all current games do via their
`fillRect` clears, saving a compositing pass) — replacing today's
per-view ad-hoc `getContext` calls (`Games.jsx` has 6, spread across
views).

**C. Input batching helper (`sampleKeys`, part of `loop.js`).** Today's
`useKeys` handlers mutate `held[]` synchronously per event; the loop adds
an optional edge queue so `update()` consumes "pressed/released since last
tick" rather than racing event timing — this fixes the 120 Hz double-step
class of bugs where two ticks see one press, and it costs games nothing
(they read the same `held` shape). Keyboard-only today; the touch-controls
workstream plugs the same queue later without touching the loop.

**D. Dev FPS overlay (`app/src/fx/overlay.jsx`, dev-only, tree-shaken in
prod).** A small fixed-position readout toggled by `?fps=1`: current FPS,
update/render p95 over the last 120 frames, DPR and backing-store size,
dropped-tick count, and a red flash when any frame exceeds the game's
budget. It reads `loop.stats()` — no instrumentation code inside games.
The overlay is explicitly excluded from production chunks via
`import.meta.env.DEV` gating plus a `check-bundle` assertion that the
string `fx/overlay` appears in no production chunk.

**E. Per-game frame budgets.** `app/budgets.json` (owned by idea-1, extended
here) gains an `fx` section: per game id, `updateP95Ms` and `renderP95Ms`
ceilings seeded from post-migration measurements +25% headroom. The CI
test (§3.4) runs each game headless for 10 simulated seconds, drives
scripted input, and fails on budget breach — the first gate in the repo
that watches runtime cost instead of static bytes.

### 1.3 What we explicitly do NOT build (boundary contracts)

1. **Worker-2 idea-4 (game correctness)** owns rules: ViewShoot scoring,
   hitboxes, spawn tables, quiz grading. Migration diffs must not alter
   any rule constant or predicate; the differential test (§3.4) replays
   scripted inputs against pre/post builds and requires identical score
   trajectories (modulo the deliberate frame-rate fix, documented per
   game).
2. **UX/i18n workstream** owns touch controls, strings, and art. The loop
   exposes the input queue they will feed; it does not add buttons,
   translate "Neustart", or redraw sprites.
3. **Idea-1 (lazy delivery)** owns chunk boundaries; the `fx/` modules are
   small enough (~300 lines total) to live in the shared shell chunk, and
   the overlay's prod-exclusion assertion plugs into `check-bundle`.
4. **No engine, no ECS, no WebGL.** The proposal stops at loop + canvas
   setup + input queue. A entity system, sprite batching, or a GL
   renderer would be lovely and is out of scope — canvas 2D at these
   sprite counts is fill-bound, and the DPR cap + `alpha: false` + pause
   fixes address the measured costs.

## 2. Justification

### 2.1 The problem, in one screen

Play the Action Shooter on a 60 Hz laptop, then on a 120 Hz phone: the
enemies fall twice as fast on the phone — not because the game has a
difficulty setting, but because `frame()` advances the simulation once per
rAF callback with no delta time, and rAF fires per display refresh. That
single fact (frame-rate-coupled simulation) plus four siblings — N bespoke
loops with N bug surfaces, full-canvas repaints with no DPR awareness,
interval steppers that ignore tab visibility, and zero measurement of any
of it — is the whole case. Each issue is small in isolation; together they
mean gameplay correctness depends on the player's hardware, batteries
drain in background tabs, phones render blurred canvases at full fill
cost, and every new game re-invents (and re-breaks) the same machinery.
A shared loop fixes the class, not the instance — and gives the repo its
first runtime-perf gate as a side effect.

### 2.2 Repository evidence

**Frame-rate-coupled simulation.** ViewShoot's `frame()` (`Games.jsx`
lines ~1100–1153, verified) reads inputs, moves enemies by constant
per-frame pixel amounts, checks collisions, repaints, and re-schedules via
`requestAnimationFrame(frame)` — with no timestamp parameter consumed and
no `dt` anywhere in the view. The same pattern holds at every other rAF
site found by search: `Games.jsx` lines 221, 242 (ViewSnake-adjacent),
522, 526, 623, 968, 991, and `McGames.jsx` lines 174, 178, 297, 301.
None of the callbacks use the rAF timestamp argument. Consequence: all
canvas motion in the repo runs at display refresh rate — 2× speed on 120 Hz
phones, 0.5× under load when frames drop. The differential test in §3.4
exists precisely to pin post-migration behavior to 60 Hz-equivalent ticks
regardless of display.

**Double-scheduled rAF in ViewShoot.** Line 1153 re-schedules unconditionally
at the end of `frame`, while lines 1165–1168 *also* schedule in
`createEffect` — and `createEffect` re-runs whenever its dependencies
change, each run adding another chain while only the latest `raf` handle
is retained for cleanup. Two chains → 2× updates per refresh → enemies at
2× speed *even on 60 Hz* after the first effect re-run, plus double render
cost. This is the sharpest instance of "N bespoke loops, N bug surfaces":
the bug is invisible in code review (both lines look reasonable alone) and
only the shared loop's idempotent `start()` makes it structurally
impossible.

**Mixed `setInterval` steppers that ignore visibility.** `Games.jsx` line
76 (`setInterval(step, 100)`, Reset re-arms without clearing the old timer
on line 84 — a second leak of the same family), line 571 (5 s Tama tick),
line 746 (1 s stepper). Intervals are not throttled the way rAF is, so
hidden tabs keep stepping game logic and — worse — the line-84 pattern
stacks duplicate timers on every manual reset. The loop's
`visibilitychange` auto-pause and idempotent start fix both.

**No DPR handling; CSS-stretched canvases.** A repo-wide search for
`devicePixelRatio` returns zero hits. ViewShoot's canvas (line 1171)
declares fixed backing-store dimensions and stretches via
`style={{ width: "100%", "max-width": "640px" }}` — on a DPR-3 phone the
browser upscales a ~640-px image to ~1900 physical pixels every frame:
maximum blur at maximum composite cost. All other game canvases follow the
same fixed-attribute + CSS-width pattern. `fitCanvas` with `maxDpr: 2`
converts this to crisp output at bounded cost.

**Per-frame full repaints + repeated context/config.** Every rAF view
begins its draw with a full-canvas `fillRect` clear (e.g., lines
1147–1152: `getContext`, black fill, red player, red bullet, blue
enemies) — correct and simple, but combined with un-capped backing stores
and `alpha`-default contexts it is the most expensive possible way to draw
a dozen rectangles. `getContext("2d")` is called per view setup today (6
sites in `Games.jsx`) rather than per frame — not a hot cost, but each
site configures nothing, so the `alpha: false` fast path and
`desynchronized: true` low-latency hint are left on the table everywhere.
Centralizing acquisition in `fitCanvas` captures both with one code path.

**No measurement, no budgets.** There is no FPS meter, no frame-time
logging, no `performance.measure` usage, and no test that runs a game loop
at all in the repo (worker-2 idea-4's correctness harness covers rules,
not frame cost). A game that takes 25 ms/frame on a mid-range phone would
ship silently. The `stats()` + overlay + CI budget test close this gap for
every game at once.

**Copy-paste trajectory.** The four newest ports (Orb, OS quiz, Shooter,
CCNA) each added their own loop wiring rather than extracting one — the
 prior review notes ViewShoot is "keyboard-only unlike ViewSnake/ViewOrb
patterns," i.e., even input handling diverges per view. Without a shared
module the next four ports will add four more loops. The proposal's
leverage is stopping that curve: game N+1 imports the loop in three lines.

### 2.3 Alternatives considered

**A. Delta-time patch per game, no shared module.** Adding `dt` to each of
the 12 rAF sites fixes the refresh-rate bug with minimal churn. It fixes
nothing else (double-scheduling, visibility, DPR, measurement, copy-paste
trajectory) and leaves 12 slightly different `dt` implementations to
maintain — including the classic `dt`-spike-on-tab-return bug, which the
shared loop's clock reset handles once. Rejected as a patch where a
primitive is needed; the per-game diffs in the migration are barely larger
than a `dt` patch anyway (move body into `update`/`render`).

**B. Variable-timestep loop (pass raw `dt`, no accumulator).** Simpler
than fixed-step and common in casual games. Rejected for two reasons:
determinism (fixed ticks make the differential replay test exact — same
inputs, same tick count, same scores — while variable `dt` makes pre/post
comparison statistical), and robustness (variable `dt` tunnels fast
bullets through thin enemies at low frame rates; fixed 60 Hz ticks bound
per-tick travel to designed values). Interpolation (`alpha`) keeps
rendering smooth without giving up either property.

**C. `setInterval`-only loops at 60 Hz.** Would unify scheduling trivially,
but intervals drift, clamp to 1 Hz in background tabs only (still burning
wakeups), and desynchronize from vsync causing judder. rAF-driven render +
fixed-step update is strictly better on every axis that matters here.
Rejected.

**D. OffscreenCanvas + Web Worker rendering.** Moves rasterization off the
main thread — the heavy artillery. Disproportionate today: the games draw
dozens of rects, not thousands of sprites; main-thread frame cost is
dominated by full-canvas fills at wrong DPR, which `fitCanvas` fixes for
free. Workers would also complicate input plumbing and break the
synchronous test harness. Rejected with a revisit trigger: if any game's
`renderP95Ms` exceeds 8 ms after migration, that game alone graduates to
an offscreen worker behind the same `createLoop` API (the interface
already separates `update` from `render`, so the swap is contained).

**E. requestVideoFrameCallback / vsync-aligned custom scheduler.**
Exotic APIs with spotty Safari support for zero benefit over rAF at these
frame costs. Rejected.

## 3. Implementation plan

### 3.1 Phases

**Phase 1 — Modules + harness (3–4 days).** Author `app/src/fx/loop.js`,
`app/src/fx/canvas.js`, and `app/src/fx/overlay.jsx` with unit tests that
drive the loop against a fake clock (no browser needed for accumulator
math, clamp behavior, idempotent start/dispose, visibility transitions —
inject `now()` and the rAF/visibility shims). Include the scripted-input
replay driver (`app/src/fx/replay.js`): feeds a recorded
`[{ tick, key, type }]` tape into the input queue so any game can be driven
deterministically headless. Exit criteria: 100% branch coverage on
`loop.js` (it is 180 lines; no excuses), overlay gated to `DEV`, replay
driver validated against one pilot game.

**Phase 2 — Pilot migration: ViewShoot (2 days).** Migrate the worst loop
first. Move `frame()`'s simulation half into `update(step)` (enemy motion,
bullet motion, collisions, score — untouched logic, see the §1.3(1)
contract) and its paint half into `render(alpha)` with lerped enemy/bullet
positions; replace canvas setup with `fitCanvas`; delete both rAF chains
and the `createEffect` scheduler; record the pre/post frame-time table and
the 60 Hz vs 120 Hz behavior proof (post-migration: identical tick counts
on both). The differential replay test (§3.4.3) is built here and reused
for every later game. Ship the pilot with the `?fps=1` overlay screenshots
in the PR so reviewers see the numbers, not just the code.

**Phase 3 — Fleet migration (4–6 days, one diff per game).** Migrate the
remaining rAF views (Snake, Pong, Orb, Tank, Viz, Park, McGames views) and
convert the three `setInterval` steppers to `createLoop({ tickHz: 10/1/0.2
})` equivalents — the loop supports sub-Hz ticks natively, which deletes
the interval/visibility/leak family in one move. Order by risk (simplest
loops first), one game per diff, each diff carrying its replay test and
its frame-time row. The Tamagotchi 5 s tick becomes the canonical
slow-tick example in `docs/perf/fx.md`. Exit criteria: zero raw
`requestAnimationFrame`/`setInterval` calls remain in `app/src/tools/`
(asserted by the check gate — the tripwire from idea-2's family, one more
rule in the same file).

**Phase 4 — Budgets + docs (1–2 days).** Seed the `fx` budget section from
measured post-migration p95s +25%, wire the 10-second headless budget run
into CI (all games, scripted input, fails on breach), write
`docs/perf/fx.md` (loop cookbook: "adding a game" in 20 lines, budget
policy, overlay manual), and publish `docs/perf/fx-report.md` with the
per-game before/after tables and the 120 Hz correctness proof.

### 3.2 Files to touch

| File | Change |
|---|---|
| `app/src/fx/loop.js` (new) | `createLoop`, input queue, stats, visibility handling |
| `app/src/fx/canvas.js` (new) | `fitCanvas`, DPR cap, ResizeObserver re-fit |
| `app/src/fx/overlay.jsx` (new) | DEV-only FPS/budget overlay (`?fps=1`) |
| `app/src/fx/replay.js` (new) | Scripted-input tape driver for tests |
| `app/src/tools/Games.jsx` | Migrate 8 rAF sites + 3 interval steppers; adopt `fitCanvas` |
| `app/src/tools/McGames.jsx` | Migrate 4 rAF sites; adopt `fitCanvas` |
| Other `app/src/tools/*.jsx` | Audit pass: any ad-hoc timers → loop (expected: none, verified) |
| `app/budgets.json` | Add `fx` per-game frame-budget section (extends idea-1's file) |
| `app/tools/check.py` (+ successor) | Tripwire: no raw rAF/`setInterval` in tools; overlay absent from prod chunks |
| `docs/perf/fx.md` (new) | Loop cookbook + budget policy |
| `docs/perf/fx-report.md` (new) | Per-game before/after evidence |
| `docs/SHELL.md` | "Adding a game" recipe points at the loop |

### 3.3 API and data shapes

Loop state shape (owned by the game, opaque to the loop):

```js
// Games keep their existing locals; the loop only requires:
const state = { tick: 0 };   // loop increments per update; games add fields freely
```

Input tape shape (recorded once per game from a manual session, checked in
as JSON fixtures):

```json
{ "game": "shoot", "ticks": 3600, "events": [
  { "tick": 12, "key": "ArrowLeft", "type": "down" },
  { "tick": 40, "key": "ArrowLeft", "type": "up" },
  { "tick": 41, "key": " ", "type": "press" }
]}
```

Budget file extension:

```json
{ "fx": {
  "shoot": { "updateP95Ms": 2.0, "renderP95Ms": 6.0 },
  "snake": { "updateP95Ms": 1.0, "renderP95Ms": 4.0 }
}}
```

Stats shape: `{ fps, updateP95, renderP95, dropped, backingStore: { w, h,
dpr } }` — the overlay renders it, the CI test asserts on it, and
`performance.measure("fx:update", …)` marks mirror it for external
profilers.

### 3.4 Tests

1. **Loop unit tests** (fake clock, no browser): accumulator produces
   exactly N ticks for N steps of elapsed time; clamp drops (and counts)
   overflow; `start()` twice schedules one chain; `dispose()` cancels
   everything (assert zero pending rAF handles); hide → no ticks fire;
   show → clock resets (no catch-up burst); `alpha` in [0, 1).
2. **Canvas tests** (DOM harness): backing store equals CSS × min(DPR, 2)
   at DPR 1/2/3 (mocked); resize re-fits; context created once with
   `alpha: false`; game drawing in CSS pixels lands at the right physical
   pixel (draw a 1-px marker, read it back — the Dresden test for the
   `setTransform` math).
3. **Differential replay per game** (the keystone): run the pre-migration
   build and post-migration build headless against the same input tape at
   simulated 60 Hz and 120 Hz display rates; assert identical score
   trajectories and identical entity counts at end of tape, and assert
   post-migration tick counts equal at both display rates while
   pre-migration counts differ (this last assertion *proves* the
   frame-rate fix rather than assuming it).
4. **Frame-budget test** (CI): each game, 10 simulated seconds with its
   tape, assert `updateP95`/`renderP95` under the `fx` ceilings; plus a
   negative control (temporarily halve one ceiling, assert failure names
   the game and the side — update vs render).
5. **Visibility test** (DOM harness): hide the tab mid-game, advance the
   fake clock 60 s, assert zero ticks and zero rAF callbacks; show,
   assert clean resume with no score jump.
6. **Leak test**: mount/unmount each game view 10 times, assert zero
   pending rAF handles, timers, or ResizeObservers (the ViewShoot double
   chain and line-84 timer stacking both fail this test pre-migration —
   verified by running it against the current tree first).
7. **Overlay tests**: `?fps=1` shows the readout in dev; production build
   contains no overlay string (the `check-bundle` assertion); overlay
   itself costs <0.5 ms/frame (measured with the overlay on vs off).

## 4. Risks and mitigations

**R1. Migration subtly changes game feel.** Moving simulation into fixed
ticks changes the timing of everything that was implicitly "per frame" —
a game tuned by feel at 60 Hz rAF might play differently at 60 Hz ticks
with interpolated rendering. Mitigation: the pilot (ViewShoot) is played
by a human before/after with the tape as the objective backstop; tick
rates are per-game configurable (a game that feels right at 30 Hz ticks
gets `tickHz: 30` — the loop does not mandate 60); and the differential
replay test pins score trajectories exactly, so "different" is always a
choice recorded in the diff, never an accident.

**R2. Interpolation artifacts.** Lerping positions with `alpha` can smear
discrete events (a bullet that spawns and despawns within one tick may
never render; teleporting entities smear across the screen). Mitigation:
`render` receives both `alpha` and the previous/current states, and games
with discrete motion ignore alpha entirely (documented per game in
`fx.md`); spawn/despawn events set a `snap` flag the render pass respects
(draw at current state, no lerp). The replay test's entity-count assertion
catches swallowed frames.

**R3. DPR-2 cap looks soft on flagship phones.** DPR-3+ users with sharp
eyes might notice 2× rendering on text-heavy canvas UI. Mitigation: game
art is `fillRect` sprites, not text (all HUD text is DOM, e.g., the
`<p class="meta">` score lines), where 2× vs 3× is indistinguishable in
practice; the cap is one constant (`maxDpr`) adjustable per game if a
future canvas ever draws small text; and the overlay shows backing-store
size so any complaint is diagnosable in one screenshot.

**R4. ResizeObserver loops.** Re-fitting the backing store changes layout,
which can re-trigger the observer (the classic RO loop). Mitigation:
re-fit only when CSS size actually changed (guarded compare, 0.5 px
epsilon), disconnect during the write, and count re-fits in stats — the
canvas test asserts ≤2 re-fits per resize event. This is a solved problem
with a known pattern; the test pins the pattern.

**R5. Test-harness determinism.** Headless rAF timing varies across CI
machines, threatening the budget test with flakes. Mitigation: budget and
replay tests run against the *fake clock*, not wall time — frame costs are
measured with real `performance.now()` deltas around `update`/`render`
calls, but scheduling is virtual, so CI noise affects only the measured
milliseconds (hence the +25% headroom and p95 instead of max), never the
tick counts or score trajectories.

**R6. Boundary friction with worker-2 idea-4.** Both proposals touch the
same game functions (this one moves them, that one fixes their rules).
Mitigation: strict move-don't-touch discipline — migration diffs relocate
code into `update`/`render` verbatim (reviewers check with `git diff -w`
and the replay test), while rule fixes land as separate diffs on either
side; the replay tapes are shared fixtures both workstreams extend. If
idea-4 lands first, migration replays against the fixed rules — no rework,
just re-recorded tapes.

## 5. Rollout and next steps

**Rollout, in order.** (1) Land phase 1 modules + unit tests with no
callers. (2) Land the ViewShoot pilot with tape, screenshots, and the
frame-time table — this is the design review in executable form; do not
proceed to the fleet until the pilot's feel is human-approved. (3) Migrate
the fleet one game per diff, simplest first, each with replay + budget
row. (4) Enable the raw-timer tripwire (warn → enforcing) and publish
`docs/perf/fx-report.md`. No user-facing flag: tick-rate equivalence means
players see identical gameplay at correct speed on every display — the
only visible change is crisper canvases on phones and correct speed on
120 Hz screens, both strict improvements that need no opt-in.

**How we know it worked.** The final report must show per game:
post-migration tick counts identical at 60/120 Hz simulated displays;
update/render p95s with ≥20% headroom under budget on the reference
machine; zero ticks during 60 s hidden-tab soak; zero leaked handles after
10 mount cycles; and human sign-off on feel for the pilot plus spot checks
on two more games. Misses route cleanly: feel complaints → per-game
`tickHz` tuning; budget breach → the offscreen-worker graduation in
§2.3(D); replay mismatch → migration bug (the test names the diverging
tick).

**Next steps after this proposal.** (a) The input queue is the seam the
touch-controls workstream builds on — hand it over with the tape format
doc. (b) The `stats()` trail can feed a future real-user perf dashboard
(sampled, no PII) once idea-1's measurement culture exists. (c) If any
game's render budget ever strains, §2.3(D)'s offscreen graduation is
pre-designed. (d) Non-game canvas views (Audio Visualizer today) adopt the
loop for its visibility/DPR handling even though they need no fixed ticks
— `createLoop({ tickHz: 0 })` render-only mode covers them.

---

*Word-count note: this document is written to the ten-pager standard
(≥3000 words). Verify with
`(Get-Content docs/enhancements/worker-3/idea-3-shared-game-loop-canvas-budget.md | Measure-Object -Word).Words`.*



