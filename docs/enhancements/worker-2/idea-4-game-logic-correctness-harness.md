# Game-Logic Correctness Harness: Extraction, Property Tests, and Fuzzing

**TL;DR:** The most user-visible bugs in the d5 shell live in game logic
that is currently untestable by construction: scoring, collision, merging,
and quiz-grading code is embedded directly inside Solid component bodies
(`Games.jsx` is a 53KB file where rendering, animation loops, input
handling, and game rules are interleaved), so no test can execute a rule
without mounting a canvas and pumping animation frames. This document
proposes a correctness harness in three layers: (1) extract the pure rules
of each game into importable modules (`games/shoot-rules.js`,
`games/scoring.js`, `games/merge2048.js`, quiz grading helpers) without
changing behavior; (2) pin each rule with table-driven unit tests plus
property-based tests (fast-check) asserting invariants that hold across
thousands of randomized inputs (score conservation, merge associativity
spot checks, quiz grading monotonicity); (3) fix the known bugs the harness
exposes — the Action Shooter double-score, the 50px hitbox on a 10px
bullet, the unguarded CCNA review indexing — as separate, reviewable,
one-bug-per-PR changes proven by previously-failing tests. The views keep
their look and feel; only the rules move, and every move is proven safe.

## 1. The idea

### 1.1 One-paragraph statement

Create `app/src/games/` — a dependency-free (no Solid, no DOM, no
`localStorage`) home for the pure rules currently trapped inside view
components — and migrate game logic there one game at a time behind the
extract-then-test-then-fix discipline: first move the code verbatim and
prove the move with characterization tests plus a Playwright
before/after behavioral comparison; then add property-based tests with
fast-check that hammer invariants over randomized inputs; then fix the
known bugs, each fix flipping a red test green. Seed the harness with
the four highest-value targets (Action Shooter scoring + collision,
CCNA/OS-quiz grading, 2048 row merging, quiz-data invariants), and leave
a documented extraction recipe so every subsequent game (Snake, Pong,
Tank, Tamagotchi economies, BedWars/BuildFFA/ClanWars sim rules) follows
the same path incrementally.

### 1.2 What "done" looks like

A contributor asking "is the shooter scoring right?" can open
`app/src/games/shoot-rules.js`, read 60 lines of pure functions with no
framework in sight, read the adjacent `shoot-rules.test.js` with its
tables ("destroyed enemy yields exactly 1 point; escaped enemy yields
exactly 0") and its property tests ("total score equals kills under any
event interleaving"), run `npm test -- shoot-rules` in under two seconds,
and trust the answer. Playing the game in the browser feels identical to
before — same speeds, same sprites, same German info strings — except
that letting enemies escape no longer scores points and bullets hit what
they visibly touch. The same story holds for quiz grading (skipped
questions handled explicitly, review screen crash-proof), 2048 merging
(row merges proven against a reference table plus randomized boards),
and quiz data (every question in `ccna-data.js` validated on every test
run). The `Games.jsx` file shrinks as logic leaves it, the views become
thin shells (input → rules → render), and the harness README documents
the extraction recipe with a worked example.

Concretely, "done" means:

1. `app/src/games/` — new directory with strict layering rules (see
   Phase 0): pure rules in, framework/DOM/storage out.
2. `shoot-rules.js` (+ tests): enemy/bullet/player collision with
   explicit sizes, scoring events (`kill`/`escape`/`hit`), step
   function advancing one tick deterministically given `(state,
   inputs, dt, rng)`.
3. `quiz-grade.js` (+ tests): `grade(questions, answers)` returning
   `{ score, pct, band, perQuestion: [...] }`, explicit
   skipped-question handling, message-band thresholds pinned.
4. `merge2048.js` (+ tests): pure row/board merge with score delta,
   reference-table tests plus property tests (tile conservation,
   score-delta correctness, no phantom merges).
5. `quiz-data.test.js`: invariant sweep over the real
   `ccna-data.js` corpus (extends idea 1's contract test with
   deeper semantic checks: unique correct answers in range, no
   duplicate options, German-copy presence).
6. fast-check added as a devDependency; property tests run in the
   same `npm test` invocation with fixed seeds in CI (deterministic
   replay) and randomized seeds locally.
7. The three known bug fixes landed as separate PRs, each with its
   previously-red test: shooter escape-scoring removal, bullet
   hitbox sizing, CCNA review-screen guard (plus persistence of
   quiz progress if the UX workstream blesses the design — tracked,
   not assumed).
8. Extraction recipe documented with the shooter as the worked
   example; backlog issues filed for the remaining games in
   priority order.

### 1.3 What this idea explicitly does not do

This proposal covers rules, not rendering, input, or persistence. It does
not add touch controls, restyle canvases, or change game feel (speeds,
spawn rates, colors) — feel tuning is a product decision with its own
review, and the harness's job is to make feel changes safe, not to make
them. It does not build a game engine or a shared entity-component
framework: each game's rules stay game-shaped, sharing only tiny
primitives (AABB collision, seeded RNG) where genuinely identical. It does
not persist quiz progress to `localStorage` by itself (that's a UX-state
decision owned with the UX workstream; the harness only ensures grading
is correct once answers exist). And it does not replace idea 5's E2E
suite: property tests prove rules correct in isolation; Playwright proves
the assembled game plays correctly in a browser. Both are needed; neither
substitutes for the other.

### 1.4 The extract-then-test-then-fix discipline

The order of operations is the entire safety story, so it is stated as a
rule with no exceptions:

1. **Extract verbatim.** Move code from the view into the rules
   module without changing a single behavior — including the bugs.
   The view imports the module and delegates. Characterization tests
   assert today's behavior (bugs included, marked `KNOWN QUIRK` per
   idea 1's convention).
2. **Prove the move.** Run the full unit suite, `check.py`, the
   build, and a Playwright before/after capture (idea 5 harness or a
   minimal local script): same inputs → same pixels/state. The
   extraction PR changes structure only; reviewers verify zero
   behavioral delta.
3. **Add property tests.** Invariants over randomized inputs, run
   against the extracted (still buggy) code. Some properties will
   FAIL immediately — those failures are the machine-discovered bug
   reports. Record each as a tracked issue with its minimal
   counterexample (fast-check shrinks automatically).
4. **Fix one bug per PR.** Each fix flips its red tests green and
   changes nothing else. Reviewers see the failing test first (in
   the PR description's before/after), then the minimal fix.

No step is skipped, no fix rides along with an extraction, and no
property is "adjusted" to match buggy behavior without a tracked
product decision. This discipline is what lets a 53KB view file be
refactored without fear: at every commit, either behavior is proven
identical or the delta is exactly one named bug fix.

## 2. Justification

### 2.1 The problem: untestable-by-construction rules with known bugs

**Receipt 1: the shooter scores escapes and kills identically.**
`ViewShoot` in `app/src/tools/Games.jsx` (lines 1093–1176, read in
full) advances enemies in a `filter` callback (lines 1126–1133) that
calls `setScore((s) => s + 1)` when `e.y > H` — i.e., when an enemy
escapes past the bottom — and separately scores `+1` when a bullet
destroys an enemy (line 1139). Letting every enemy through yields the
same score as shooting every enemy. There is no test because there
can be no test: the scoring calls are interleaved with Solid signals,
canvas rendering, and `requestAnimationFrame` timing inside one
component closure. The bug is visible to anyone who reads the code —
and invisible to every automated gate in the repo.

**Receipt 2: the bullet collides with a 50px ghost.**
`boxHit(ax, ay, bx, by)` (lines 1100–1104) tests overlap using the
constant `SIZE = 50` for both boxes regardless of which entities
collide. Enemies are 50px squares (line 1152: `fillRect(e.x, e.y,
SIZE, SIZE)`) and the player is 50px (line 1149), so player↔enemy
uses the right size — but bullets are drawn 10px (line 1150:
`fillRect(bullet.x, bullet.y, 10, 10)`) while colliding as 50px.
Bullets hit enemies up to 40px away from visible contact, and the
generosity is asymmetric (it extends down-right from the bullet's
top-left corner). Whether the original game this was ported from had
the same quirk is unknown — the port has no reference tests, so
"faithful to the original" and "accidentally generous" are
indistinguishable. Only an extracted, tested collision function with
explicit size parameters can represent either intent deliberately.

**Receipt 3: quiz grading has an unguarded review path.**
`ViewCcna.result()` (lines 1194–1205) grades with
`answers()[i] === q.correctAnswer`, treating skipped (`null`) answers
as wrong — a defensible rule, but one that exists nowhere except
implicitly in a strict-equality comparison. The review screen (per the
prior review's inspection of the lines following 1208) indexes
`q.options[answers()[i()]]` without guarding `null`, so reviewing a
skipped question reads `options[null]` → `undefined` and renders
garbage or throws depending on the consumer. Grading rules that live
only inside a component closure cannot be reviewed, tested, or
documented as rules — and the crash-adjacent indexing proves the cost.

**Receipt 4: 2048 merge logic is inline and intricate.**
`Games.jsx` lines ~361–421 (verified via search hits for the score
flow) implement slide-and-merge with win/lose detection inline in the
view. Merge semantics (each tile merges at most once per move, merges
cascade toward the slide direction, score accrues exactly the merged
values) are the classic case where table tests plus property tests
(tile conservation: sum of board + score is invariant) catch real
bugs — and the classic case where eyeballing a canvas cannot. Today
there are zero tests; the merge code can only be validated by playing.

**Receipt 5: randomness and time are hard-wired.**
`Math.random() < 1.2 * dt` (line 1125) spawns enemies; `dt` comes
from wall-clock `requestAnimationFrame` timestamps (lines 1113–1115).
A rule that depends on wall time and unseeded randomness cannot be
replayed, cannot be deterministically tested, and cannot produce a
minimal bug reproduction. Extraction must inject both (`rng` and `dt`
as parameters) — not to change the game's feel, but to make the
game's logic a pure function of its inputs for the first time.

### 2.2 Repo evidence with file paths

| # | File | Lines | Finding |
|---|------|-------|---------|
| 1 | `app/src/tools/Games.jsx` | 1126–1140 | Escape scores +1 (line 1129), kill scores +1 (1139): identical rewards |
| 2 | `app/src/tools/Games.jsx` | 1100–1104 | `boxHit` uses SIZE=50 for all pairs; bullet drawn 10px (line 1150) |
| 3 | `app/src/tools/Games.jsx` | 1194–1205 | Grading treats null as wrong implicitly; review indexing unguarded |
| 4 | `app/src/tools/Games.jsx` | 361–421 | 2048 merge inline in view; win/lose/score untested |
| 5 | `app/src/tools/Games.jsx` | 1113–1125 | Wall-clock dt + Math.random hard-wired into rules |
| 6 | `app/src/tools/Games.jsx` | whole 53KB | 14 game views share one file; rules inseparable from rendering |
| 7 | `app/src/ccna-data.js` | 1–975 | 14 quizzes/~79 questions; semantic invariants untested |
| 8 | `app/src/tools/McGames.jsx` | 18KB | BedWars/BuildFFA/ClanWars sim rules inline (extraction backlog) |
| 9 | `app/src/tools/Stream.jsx` | 36.9KB | Points/predictions/polls economies inline (later backlog) |
| 10 | `app/src/tools/CalcTools.jsx` | 17 | Views already delegate to `logic.js` — the proven pattern to copy |

Finding 10 is the encouraging precedent: `CalcTools.jsx` views are
thin shells over the tested-in-idea-1 `logic.js`, and that separation
is exactly what this idea replicates for games. The pattern works in
this codebase; it just hasn't been applied where the bugs are.

### 2.3 Alternatives considered

**Alternative A: Test through the views with a component-testing
library.** Mount `ViewShoot` in jsdom, mock `requestAnimationFrame`,
dispatch synthetic key events, and assert on the rendered score.
Rejected as the primary approach: canvas 2D contexts don't exist in
jsdom (all drawing calls no-op or throw without `node-canvas`),
`requestAnimationFrame` mocking plus Solid reactivity timing makes
tests slow and ordering-sensitive, and assertions on pixels or DOM
strings test the rendering, not the rules — a scoring bug and a
rendering bug produce the same red test with no indication which
broke. Component tests have their place (idea 5's E2E covers real
rendering in a real browser); for rules, extraction beats mounting
on speed, precision, and debuggability simultaneously.

**Alternative B: Snapshot the games' state transitions.**
Record `(state, inputs) → state'` traces from live play and assert
future runs reproduce them. Rejected: snapshots pin behavior without
explaining it, so a trace containing the escape-scoring bug asserts
the bug as correct; updating traces after intentional changes is
all-or-nothing (no per-rule signal); and wall-clock/`Math.random`
dependence makes traces non-reproducible across runs. Snapshots are
a change detector, not a correctness argument. (Targeted golden
tests — one fixed 2048 board, one fixed quiz — are used within this
proposal, but as illustrations alongside semantic assertions, never
as the sole coverage.)

**Alternative C: Rewrite the games against a clean engine.**
Tempting to an engineer who has just read 53KB of interleaved view
logic — throw it away, build a tidy ECS, reimplement each game.
Rejected firmly: rewrites discard the ported behavior that players
(if any) and certainly reviewers have blessed, they couple test
adoption to a ground-up rebuild (the failure mode idea 1's §2.3
Alternative E already rejects for `logic.js`), and they cannot be
reviewed as behavior-preserving because they aren't. Extract
verbatim first; let the extracted rules' ugliness (if any) motivate
small, tested cleanups later.

**Alternative D: Fix the known bugs directly in the views, no
extraction.** One could delete line 1129's scoring, parameterize
`boxHit` with sizes, and guard the review indexing in a single
afternoon without moving any code. Rejected as incomplete but
adopted as the emergency alternative: if extraction stalls, the
direct fixes (with tests impossible, reviewed by eyeball + manual
play) are better than leaving known bugs. But they leave the
structural problem — untestable rules — untouched, guaranteeing the
next bug in the same code is equally untestable. The proposal's
order (extract → test → fix) costs days more and pays back on every
subsequent change to game code forever.

**Alternative E: Property tests without extraction (generate inputs
at the view level).** Generate random key-event sequences, feed them
to mounted views, assert high-level invariants ("score never
decreases"). Rejected: it combines Alternative A's mounting pain
with property testing's debugging cost (shrinking event sequences
through async rendering is miserable), and coarse invariants can't
pinpoint rule violations. Properties belong at the rules layer where
inputs are data and shrinking yields minimal counterexamples a human
can read.

### 2.4 Why now

The shooter and CCNA quiz are the newest ports in the tree (commits
`a3deb159`/`cdbe2cd5` era) — their authors' intent is freshest now,
making "is escape-scoring intentional?" answerable by asking rather
than by archaeology in six months. The extraction targets are also
the games the UX workstream will touch next (touch controls, quiz
persistence, i18n of info strings): extracting rules before those
changes means the UX diffs touch only views, reviewable without
fearing rule regressions, with the harness proving the rules didn't
move. And idea 1's Vitest setup plus fast-check gives the harness a
free runner — this idea's marginal infrastructure cost is one
dependency and one directory. Wait, and the same work happens later
against more entangled code with staler intent; do it now, while the
paint is wet.

## 3. Implementation plan

### Phase 0 — Directory, layering rules, and tooling (half a day)

1. Create `app/src/games/` with a `README.md` stating the layering
   contract (enforced by review, and later by an ESLint
   `no-restricted-imports` rule once idea 3's lint follow-up
   lands):
   - `games/*.js` (non-test) import NOTHING from `solid-js`,
     DOM APIs, `localStorage`, or view files. They may import
     from `../logic.js` (shared pure helpers) and from sibling
     `games/` modules.
   - Randomness and time enter ONLY as parameters (`rng`,
     `dt`, `nowMs`). No `Math.random`, `Date.now`, or
     `requestAnimationFrame` inside rules modules — grep-
     verifiable in CI (`check.py` addition: fail on
     `Math.random` under `games/`, a 10-line check).
   - Every rules module ships with a same-name `.test.js`
     using table tests at minimum; property tests where an
     invariant exists (they almost always do).
2. Add `fast-check` as a devDependency (pinned). Configure a
   shared property-test helper (`games/prop-helpers.js`) fixing
   `seed`/`numRuns` from env: CI sets `FC_SEED` to a constant
   (deterministic replay; the seed is logged), local runs omit
   it (fresh randomness each run). Document that a failing
   property's printed counterexample + seed must be pasted into
   the issue — shrink output IS the bug report.
3. Prove the pattern end to end on the smallest possible target
   first: extract `boxHit` (4 lines) into `games/collide.js`
   with explicit `(ax, ay, aw, ah, bx, by, bw, bh)` signature,
   keep a `SIZE`-defaulting adapter for the current callers,
   table-test edge/corner/overlap cases, property-test symmetry
   (`hit(a,b) === hit(b,a)`) and containment (a box always hits
   itself). Land this as the pilot PR to validate the recipe
   before the bigger extractions.

### Phase 1 — Shooter rules extraction + characterization (two days)

Extract from `ViewShoot` (lines 1093–1176) into
`app/src/games/shoot-rules.js`:

```js
// State is plain data; the view owns signals and renders from it.
export function createShootState(W = 800, H = 600) { ... }
export function stepShoot(state, { held, fire, dt, rng }) {
  // moves player, bullet, enemies; returns { state, events: [...] }
}
// events: { t: "kill", enemy } | { t: "escape", enemy } | { t: "hit" } | { t: "gameover", score }
export function scoreEvents(score, events) { ... } // today's rule: kill +1 AND escape +1 (pinned quirk)
```

Decisions: the view keeps canvas drawing, input listeners, and the
`requestAnimationFrame` loop; everything that mutates game state or
scores moves into `stepShoot`/`scoreEvents`. `Math.random` spawn
becomes `rng()` injected (view passes `Math.random`; tests pass a
seeded PRNG). `dt` is already computed in the view — pass it in.
Characterization tests pin TODAY's behavior exactly, including
escape-scores-+1 and 50px-bullet collision (via the adapter), each
marked `KNOWN QUIRK` with issue links. Then the proof-of-move:
full unit suite green, `check.py` green, build green, plus a
Playwright script (idea 5 harness or minimal local) that seeds the
RNG (expose a `?rngseed=` dev hook OR drive both versions with the
same recorded input script — spike and pick), plays 30 seconds of
scripted inputs against old and new builds, and diffs score + enemy
count trajectories. The extraction PR lands only with that
equivalence evidence attached.

### Phase 2 — Shooter property tests + bug fixes (two days)

Properties over `stepShoot`/`scoreEvents` (fast-check arbitraries
for states, input sequences, dts):

- **Score accounting:** for any event list, `scoreEvents(0,
  events)` equals `count(kill) + count(escape)` under today's rule
  — then, after the fix PR, equals `count(kill)`. The property is
  written in the FIXED form first, observed RED (it fails on any
  trace containing an escape), and the failure is the machine-
  generated bug report for the escape-scoring fix.
- **No double-count:** no single enemy id appears in both a `kill`
  and an `escape` event across a stepped simulation (guards the
  splice/filter interaction).
- **Collision sanity:** an enemy overlapping the bullet's 10px box
  (post-fix sizes) always produces `kill`; an enemy 60px away never
  does; symmetry and self-hit from Phase 0 carry over.
- **Bounds:** player position stays within `[-SIZE, W] × [-SIZE,
  H]` (today's code doesn't clamp — pin current unclamped
  behavior first; clamping becomes a product decision with its own
  issue, not a drive-by fix).
- **Determinism:** same `(state, inputs, dt, seed)` twice →
  identical resulting state and events (the replay property that
  makes every other property debuggable).

Fix PRs (one bug each, each flipping red to green): (a) escapes
score 0 — decide with the port author whether anything replaces the
point (e.g., survival tick) or pure removal; default is pure
removal, the smallest semantic change. (b) bullet collides as 10px
(use explicit sizes at the call site; keep 50px for player/enemy).
File the unclamped-player-movement finding as a product issue rather
than fixing silently — movement feel is the author's call.

### Phase 3 — Quiz grading extraction + review-screen fix (one to two days)

Extract from `ViewCcna`/`ViewOsquiz` into `app/src/games/quiz-grade.js`:

```js
export function grade(questions, answers) {
  // answers[i]: index | null (skipped)
  // returns { score, total, pct, band: "excellent"|"passed"|"near"|"failed",
  //           perQuestion: [{ status: "correct"|"wrong"|"skipped", picked, correct }] }
}
export function bandMessage(band, score, total, pct) { ... } // today's German strings, pinned
```

Table tests: all-correct, all-wrong, all-skipped (score 0, pct 0,
band failed — pinned explicitly), mixed, empty quiz (define: score
0/total 0/pct 0 — a decision, documented), band thresholds at 80/60/
40 boundaries (80 → excellent, 79 → passed, etc., pinning today's
`>=` edges). Property tests: score ∈ [0, total]; pct =
round(score/total*100); monotonicity (flipping a wrong answer to
correct never decreases score); skipped counts as wrong for score
but is DISTINGUISHED in `perQuestion` (the fix: review screen
renders "skipped" explicitly instead of indexing `options[null]`).
The view rewrite replaces inline grading with `grade()` and renders
`perQuestion` statuses; the review-screen guard fix lands as its own
PR with a regression test (`grade` + render test asserting skipped
questions show the skipped state, never `undefined`). `ViewOsquiz`
(4-question recommender with its scoring table) gets the same
treatment at smaller scale: extract the scoring table into data +
a pure `recommend(answers)` function, table-test every answer
combination (4 questions × few options = enumerable — exhaust it).

### Phase 4 — 2048 merge + quiz-data invariants (one to two days)

Extract the 2048 row-merge into `app/src/games/merge2048.js`:
`mergeRow([2,2,4,4]) → { row: [4,8,0,0], gained: 12 }`, board-level
`slide(board, dir) → { board, gained, moved, won }`. Reference-table
tests (the canonical merge cases: no-merge, simple, cascade
`[2,2,2,2] → [4,4]`, gap-slide `[2,0,2,4] → [4,4]`, no-double-merge
`[4,4,8,0] → [8,8]`), plus properties: tile-sum conservation
(`sum(before) + 0 === sum(after)`; score gained equals `sum(after) -
sum(before)`... precisely: gained = sum of merged values, assert via
independent computation), `moved` false iff board unchanged, output
row length always 4, no zeros between tiles after merge. Win/lose
detection (`won` on 2048 tile, `over` when full and no merges
possible) gets its own table tests including the full-board-with-
merge-available edge.

Quiz-data sweep (`quiz-data.test.js`, extending idea 1's contract
test): every question has ≥2 options, integer `correctAnswer` in
range, non-empty prompt; no duplicate options within a question
(case-insensitive, pinned — typos like duplicated answers are a
real past failure mode in quiz corpora); correct answer text unique
among options (else the question is ambiguous); stable question
counts per quiz asserted as an explicit table (so adding/removing
questions is a deliberate test update, not silent drift).

### Phase 5 — Recipe, backlog, and regression wiring (half a day)

- Write the extraction recipe in `games/README.md` using the
  shooter as the worked example: (1) identify the rules closure,
  (2) convert signals to data-in/data-out, (3) inject rng/dt,
  (4) characterization tests, (5) proof-of-move evidence, (6)
  properties, (7) one-bug-per-PR fixes. Include the anti-patterns
  (no view imports, no silent behavior changes, no property
  weakening without a product issue).
- File extraction backlog issues for Snake, Pong, Tank, Hangman,
  Guess, Tamagotchi (hunger/happiness economy), 2048-view
  completion, BedWars/BuildFFA/ClanWars sim rules, Stream
  points/predictions — each scoped as extract+test with a
  t-shirt size, prioritized by (bugs known) × (player traffic,
  as far as known) × (entanglement).
- Wire regression: add the `games/` import-layering grep to
  `check.py` (idea 3's registry makes this a 10-line check);
  ensure `npm test` covers `games/` in the coverage floor;
  add one Playwright determinism case (idea 5 harness): fixed
  seed + scripted inputs → exact final score, the end-to-end
  proof that rules stay deterministic through the view layer.

### Files to touch (summary)

| File | Change |
|------|--------|
| `app/src/games/README.md` | New: layering contract + extraction recipe |
| `app/src/games/collide.js` | New: sized AABB collision (+ tests) |
| `app/src/games/shoot-rules.js` | New: shooter step/score rules (+ tests) |
| `app/src/games/quiz-grade.js` | New: grading + bands (+ tests) |
| `app/src/games/merge2048.js` | New: row/board merge (+ tests) |
| `app/src/games/prop-helpers.js` | New: fast-check seed/run config |
| `app/src/games/quiz-data.test.js` | New: corpus invariant sweep |
| `app/src/tools/Games.jsx` | Delegate to rules modules (views shrink) |
| `app/package.json` | Add fast-check devDependency |
| `app/tools/check.py` | Layering grep check for `games/` |

### API and data shapes

- Shooter: `createShootState(W,H)`, `stepShoot(state, {held,
  fire, dt, rng}) → {state, events}`, `scoreEvents(score,
  events) → number`. Events are `{t, ...}` tagged unions; state
  is JSON-serializable (enables trajectory diffing and future
  replays).
- Quiz: `grade(questions, answers) → {score,total,pct,band,
  perQuestion[]}`; `bandMessage(band,score,total,pct) →
  string`. `perQuestion[].status ∈ {correct,wrong,skipped}`.
- 2048: `mergeRow(row) → {row,gained}`; `slide(board,dir) →
  {board,gained,moved,won}`. Boards are 4×4 number arrays.
- Collision: `aabbHit(ax,ay,aw,ah,bx,by,bw,bh) → bool`.
- All rules modules: no imports beyond siblings and `logic.js`;
  no side effects; JSON-safe inputs/outputs.

### Test plan

1. **Unit tables** per module (fast, deterministic, run on every
   save): collision edges, merge reference cases, grading bands,
   scoring events.
2. **Property suites** per module (fast-check, 100+ runs locally,
   fixed seed in CI): accounting, conservation, monotonicity,
   determinism, symmetry properties listed above.
3. **Proof-of-move equivalence** per extraction: unit suite +
   check + build green, plus Playwright scripted-input trajectory
   diff (old vs new) attached to the PR.
4. **Bug-fix verification:** each fix PR demonstrates its tests
   red-before (link to the failing run or paste the shrinking
   counterexample) and green-after, with no other behavior delta.
5. **Corpus sweep:** quiz-data invariants over the real 975-line
   dataset on every `npm test` run (fast: pure assertions, no IO
   beyond import).

## 4. Risks and mitigations

### Risk 1 — Extraction changes behavior despite the discipline

Moving code between a component closure and a module crosses a
semantic boundary: closure variables become parameters, signal reads
become data reads, execution order around the animation frame can
shift subtly. A "verbatim" move that isn't quite verbatim ships a
behavior change disguised as a refactor — the exact failure the
discipline exists to prevent.

Mitigation: defense in depth. Characterization tests pin behavior
before the move and run unchanged after. The Playwright trajectory
diff (Phase 1) compares old vs new builds on identical scripted
inputs — any behavioral delta shows up as a divergent score/enemy
trajectory. And reviewers get an explicit equivalence checklist in
each extraction PR: unit suite green, checker green, build green,
trajectory diff attached and empty. If the trajectory tooling proves
flaky (canvas timing, RAF variance), fall back to state-level
comparison: instrument both versions to log `(score, enemies,
player)` per tick to a JSONL trace and diff the traces — coarser
than pixels, immune to rendering variance.

### Risk 2 — Property tests are flaky or too slow for CI

Randomized tests can fail intermittently (a rare generated case the
developer never saw) and can take minutes if `numRuns` is generous
and arbitraries are heavy — both poison CI trust fast.

Mitigation: fixed `FC_SEED` in CI makes every run a deterministic
replay — a property that passes once with the CI seed passes always
with that seed, so flakes are impossible by construction (new
counterexamples surface only when someone changes the seed or the
code, both deliberate acts). Rotate the CI seed monthly via a
scheduled PR to harvest fresh coverage without surprise reds. Keep
local defaults at 100 runs (sub-second for these small rules) and CI
at 1000 for the merge/grade modules only; measure and record
durations in the landing PRs, with a budget of 30s total for all
property suites in CI.

### Risk 3 — Shrunk counterexamples still mystify reviewers

fast-check shrinks to minimal failing inputs, but "minimal" for a
50-tick shooter simulation is still a 50-element event list —
reviewers may rubber-stamp fixes they don't fully understand.

Mitigation: require each property-failure issue to include a
human-readable reduction: the author replays the shrunk case,
trims it to the smallest manual reproduction (usually 2–5 steps
for these rules), and pastes BOTH the raw shrink output and the
hand-reduced case. The hand-reduced case becomes a table-test row
in the module's unit tests (regression-locked forever); the
property stays as the general guard. This convention turns every
machine-found bug into a human-understood, permanently pinned
example.

### Risk 4 — The `?rngseed=` dev hook leaks into production

Deterministic replay needs seeded RNG in the running app, and the
easiest implementation (a query-param hook) is also easy to leave
enabled in production, where it becomes a cheat vector (share a
seed with a lucky spawn pattern) or a support hazard.

Mitigation: gate the hook behind `import.meta.env.DEV` so production
builds physically exclude it (Vite dead-code-eliminates the branch),
and add a `check.py` assertion (idea 3 registry) that the built
bundle contains no seed-hook strings. If even a DEV-only hook feels
risky, use the alternative from Phase 1: recorded-input trajectory
comparison without in-app seeding (drive both builds with scripted
inputs and compare score trajectories statistically over several
runs rather than exactly). Spike both, pick the least invasive that
still gives convincing equivalence evidence.

### Risk 5 — Fix PRs disagree with the original port authors

"Escape scores a point" might be deliberate (a survival reward the
original game had); the 50px bullet box might match the original's
generous arcade feel; changing them could be "fixing" intended
behavior based on a reviewer's aesthetic judgment.

Mitigation: every fix PR names the consulted source: the port
author (preferred — ask), the archived original's code (compare the
ported rule against `archive/` where it exists), or an explicit
product decision recorded in the issue when neither answers. The
default when intent is genuinely unknowable: keep the behavior,
document it as intentional in a test comment, and close the quirk
issue as "blessed". The harness's value doesn't depend on every
quirk being a bug — it depends on every quirk being a DECISION.
Blessed quirks get the same test-locking as fixed bugs.

### Risk 6 — Harness covers 4 games; the other 10+ rot relatively

Success on shooter/quiz/2048 could create a two-tier codebase where
extracted games are trusted and the rest are implicitly distrusted —
and contributors avoid touching unextracted games, letting them rot
faster.

Mitigation: the Phase 5 backlog makes the tiers explicit and
temporary: every game gets a scoped extraction issue with a size
estimate, and the recipe README makes each extraction a
well-understood afternoon's work rather than a research project.
Adopt the team rule that any bug fix in an unextracted game must
extract-then-fix (following the recipe) rather than patching inline
— each future bug organically grows the harness. Track progress on
a simple checklist in the games README (extracted vs pending per
game) so the migration's state is visible, not tribal.

## 5. Rollout and next steps

### Rollout sequence

1. **PR 1 (Phase 0 pilot):** `collide.js` extraction + tables +
   symmetry properties. Tiny, reviewable in minutes, validates the
   recipe, the fast-check setup, and the CI seed plumbing. If this
   PR is painful, the recipe is wrong — fix the recipe before
   scaling, not after.
2. **PR 2 (Phase 1):** shooter extraction + characterization +
   trajectory-diff evidence. Structure-only; reviewers verify
   zero behavioral delta.
3. **PRs 3–4 (Phase 2):** shooter properties (lands red-on-purpose
   for the known bugs, with issues filed from the shrink output)
   then the one-bug-per-PR fixes. Order within: properties first
   (they're the bug reports), fixes after (they're the cures).
4. **PRs 5–6 (Phase 3):** quiz-grade extraction, then review-screen
   fix + OS-quiz recommend extraction. Same discipline.
5. **PR 7 (Phase 4):** 2048 merge + quiz-data sweep.
6. **PR 8 (Phase 5):** recipe README, backlog issues, layering
   check, determinism E2E case. Closes the enhancement.

Expected elapsed: two weeks for PRs 1–4 (the pathfinder slice with
all learning), one week for PRs 5–8 (mechanical repetition). If the
pilot reveals the trajectory-diff tooling is disproportionately
expensive, descope it to state-trace diffing (Risk 1 fallback)
rather than letting tooling block the extractions.

### Success metrics

- **Bugs fixed with proof:** the three known bugs (escape score,
  bullet box, review indexing) each fixed in a PR showing
  red-before/green-after with the failing assertion quoted.
- **Coverage:** 100% line/branch on all `games/` rules modules;
  property suites green at CI seed; zero property flakes over the
  first month (guaranteed by fixed seed; any violation is a
  harness bug, P1).
- **Views shrink:** `Games.jsx` line count decreases with each
  extraction PR (track: pilot −4 lines … final target −40%+ for
  the four migrated games); no new game logic lands inline in
  views after the recipe publishes (reviewer checklist).
- **Recipe reuse:** at least one extraction from the backlog
  (Snake or Pong) completed by someone other than the harness
  author following only the README, within one month — the true
  test of documentation quality.
- **Feel preservation:** no player-perceptible change except the
  three named fixes (verified by the trajectory evidence + a
  manual play note in each extraction PR).

### Next steps after this enhancement

1. **Work the backlog:** Snake, Pong, Tank, Hangman, Guess,
   Tamagotchi, the MC sims, Stream economies — one extraction
   each, prioritized per Phase 5, each making its game safer to
   touch for the UX workstream's upcoming control/i18n/persistence
   passes.
2. **Deterministic replays as a feature:** JSON-serializable
   shooter state plus seeded RNG is 90% of a replay system — log
   inputs per tick, replay them through `stepShoot`, get identical
   games. Consider a (DEV-only first) replay viewer for debugging
   player-reported bugs: "paste your replay string" beats "describe
   what happened" every time.
3. **AI playtesting (optional, fun):** random-input agents playing
   thousands of seeded shooter/2048 games overnight, asserting
   no-throw + invariant properties at scale — the fuzzing layer
   above fast-check, catching what 1000-run properties miss.
   Nightly job, not a PR gate.
4. **Difficulty/feel tuning with guardrails:** once rules are
   extracted and propertied, product can tune spawn rates, speeds,
   and merge tables freely — the properties distinguish "changed
   the feel" (allowed, tests updated deliberately) from "broke an
   invariant" (blocked). The harness turns feel work from scary
   to routine.
5. **Cross-game primitives audit:** after 3+ extractions, harvest
   genuinely-shared helpers (AABB, seeded RNG, grid utils) into
   `games/primitives.js` with their own tests — deduplication
   driven by evidence of sameness, not premature abstraction.

### Relationship to the other worker-2 ideas

- **Idea 1 (Vitest suite):** provides the runner, the table-test
  conventions, and the `KNOWN QUIRK` marking this harness uses
  throughout; the harness adds `games/*.test.js` plus the
  fast-check dependency to that suite. Idea 1 must land (or at
  least the runner half) before PR 1 here.
- **Idea 2 (resilience):** the review-screen crash is contained
  by idea 2's boundary and CURED by this idea's grading fix —
  containment first (so users stop seeing breakage), cure second
  (so the boundary never trips for this cause again). The two
  ideas compose as defense in depth, explicitly.
- **Idea 3 (check hardening):** hosts the layering grep
  (`Math.random`-free `games/`) and the brace/export coverage of
  new modules; the harness's new files are routine inputs to the
  hardened checker. Either may land first.
- **Idea 5 (Playwright + telemetry):** executes the trajectory-
  diff and determinism E2E cases specified here; telemetry's
  crash reports for game views should drop after the fixes land,
  giving an independent post-hoc measure of this idea's impact.

### Closing

Games are the cruelest code to leave untested: their bugs hide
behind animation frames and randomness, their rules entangle with
their rendering, and their failures surface as vibes ("scoring feels
generous") rather than stack traces. The d5 shell's games have all
of these properties today — and three concrete, named, user-visible
bugs to show for it. This enhancement doesn't just fix those three
bugs; it builds the machine that finds the next thirty: extract the
rules into the light, pin them with tables, hammer them with
properties, fix what's wrong one bug at a time, and write down the
recipe so every game gets the same treatment. The views keep their
soul — same pixels, same feel, same German info strings — while the
rules gain something they've never had: proof.
