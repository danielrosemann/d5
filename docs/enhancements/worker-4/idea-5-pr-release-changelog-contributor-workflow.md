# Idea 5: The Contribution Highway — PR Templates, Changeset Changelogs, Curated Releases, and a Contributor Ladder

**TL;DR:** d5's contribution workflow is entirely implicit: `.github/` holds
zero PR templates and zero issue templates (verified — only `dependabot.yml`
and `workflows/`), there is no `CHANGELOG.md` (verified absent), commit
`f5572f24` "requires session prompts in PR descriptions" yet no template
exists to remind authors of that rule, the weekly release workflow
(`release.yml`, 43 lines) mints a date tag with bare auto-generated notes
and no curation step, and nothing documents review expectations, merge
criteria, or how a drive-by contributor becomes a trusted maintainer. Every
PR is therefore a custom negotiation — authors guess what reviewers want,
reviewers re-derive criteria per PR, release notes read like commit confetti,
and contributor growth has no rungs. This proposal paves the highway:
kind-specific PR templates (tool, check/tooling, docs, refactor, release)
with checkboxes wired to this track's Ideas 1–4; a changeset-style changelog
process (one small file per change, compiled into `CHANGELOG.md` at release)
enforced by CI; a curated release flow (generated draft → human curation →
published notes with highlights); and a written contributor ladder (contributor
→ reviewer → maintainer) with explicit expectations and powers. Estimated
effect: PRs arrive complete (gates run, docs stubbed, changelogged) instead
of negotiated; releases tell the project's story instead of listing hashes;
and growing contributors see a path instead of a wall.

---

## 1. The idea

### 1.1 One-paragraph statement

Make contributing d5's best-documented process: replace the blank PR box
with five focused templates selected by a `Type:` line (each with the
checks, docs, and changelog steps that PR kind actually needs, referencing
the `doctor`/`new-tool`/hook/docs-check commands from Ideas 1–4 so the
whole track composes); adopt changesets (`.changeset/<name>.md` per
user-facing change: package, bump level, one-paragraph note) with a CI job
that fails user-facing PRs lacking one and a release-time compiler producing
`CHANGELOG.md`; upgrade the weekly release from fire-and-forget tagging to
a two-step flow (bot opens a "release PR" with compiled notes; a human
curates highlights, then merges to tag); and publish `docs/CONTRIBUTOR-
LADDER.md` defining contributor/reviewer/maintainer rungs with concrete
expectations, review powers, and promotion mechanics. The through-line:
every step of "idea → PR → review → release → recognition" is written down,
templated, and enforced by tooling where a machine can judge and by humans
where judgment is needed.

### 1.2 What "done" looks like

An author opening a tool PR sees the tool template: linked issue, `Type:
tool`, screenshots-or-why-not, checklists (generated via `new-tool`? hooks
green? `docs/tools/<id>.md` stub? changeset added? placeholder logic
replaced?), and the session-prompts section the project already requires
(`f5572f24`) but never reminds anyone about. They fill it in ten minutes
because every item names its command. CI's changeset job passes (a
`.changeset/witty-pandas-jump.md` exists with a patch/minor note); the
docs job passes (stub present); review focuses on tool behavior, not
mechanics. On Monday the release bot opens the weekly release PR: version
bump, compiled `CHANGELOG.md` entries grouped by kind, auto-drafted notes.
A maintainer spends twenty minutes curating (three highlights at top,
breaking changes called out, contributor thanks), merges, and the tag +
GitHub Release publish with notes a human would actually read. A repeat
contributor opens `docs/CONTRIBUTOR-LADDER.md` and sees exactly what
reviewership requires (N quality reviews, handbook familiarity, gate
fluency) and asks for promotion with evidence linked. Nothing in this flow
depends on remembering tribal rules — the templates remember, the bots
enforce, the ladder motivates.

Concretely, "done" means:

1. `.github/PULL_REQUEST_TEMPLATE/` holds five kind templates + a
   `config.yml` linking them; the default template routes via `Type:`.
2. `.github/ISSUE_TEMPLATE/` gains `bug_report.yml`, `feature_request.yml`
   (building on Idea 1's `good_first_issue.yml` — one template family,
   one review).
3. Changesets adopted: `.changeset/config.json`, `CHANGELOG.md` created
   from a curated backfill (recent highlights, not full archaeology),
   `npm run changeset` / `npm run changelog:check` scripts, CI job failing
   user-facing PRs without a changeset (with documented exemptions:
   `Type: docs-internal`, `Type: ci`, bot PRs).
4. `release.yml` upgraded to release-PR flow (bot opens PR → human curates
   → merge tags + publishes), with a curation checklist in the release PR
   body and a "release captain" rotation note.
5. `docs/CONTRIBUTOR-LADDER.md` published: three rungs + emeritus, each
   with expectations, powers, and promotion process; CODEOWNERS file
   mapping review domains to people (shell, tools, checks/tooling, docs,
   segments).
6. All templates and bots cross-link Ideas 1–4 commands (no duplicated
   instructions — templates link the handbook; the handbook links the
   commands).

### 1.3 Scope and non-goals

In scope: PR/issue templates, changeset process + CI enforcement + release
compiler, release-flow curation upgrade, contributor ladder + CODEOWNERS,
and the cross-linking that makes Ideas 1–5 one coherent contributor
experience.

Explicitly out of scope: changing the weekly release *cadence* (keep
Mondays; this idea changes curation, not schedule); semantic-release-style
fully automated versioning (rejected in Section 2.4 — d5 wants human
curation); commit-message linting (conventional commits as a *requirement*
is heavier process than the project needs now — changesets carry the
changelog load; commit style stays a recommendation); governance beyond the
ladder (no steering committee, no voting rules — the project is small
enough that maintainer judgment + written expectations suffice); and the
`CONTRIBUTING.md` itself (Idea 1 owns it — this idea contributes the
PR/review/release sections as linked pages, not as edits to that file).

### 1.4 The core insight

Process debt compounds like code debt: every PR that arrives without
context, every release with unreadable notes, every contributor who can't
see the next rung is interest on undocumented workflow. But heavyweight
process also taxes — the art is placing each rule at the cheapest
enforcement point. Templates enforce at authorship time (cheapest: the
author knows the context now). Changesets enforce in CI (cheap: a missing
file fails fast with a fix command). Curation happens in the release PR
(cheap: one focused session weekly, not archaeology at tag time). And the
ladder enforces nothing — it motivates, by making growth legible. d5 needs
all four because it currently has none: the blank PR box, the missing
changelog, the uncurated tags, and the invisible ladder are four faces of
the same gap — the project doesn't yet say how work becomes history.

---

## 2. Justification

### 2.1 The problem, concretely

**Problem 1 — the blank PR box.** `.github/` contains no
`PULL_REQUEST_TEMPLATE*` and no `ISSUE_TEMPLATE/` (verified by recursive
listing: `dependabot.yml` + five workflow files, nothing else). Every PR
description is freeform, which in practice means minimal: no linked issue,
no test plan, no screenshots for UI changes, no changelog consideration.
The project's own rule from `f5572f24` — session prompts required in PR
descriptions — has no template slot reminding authors, so compliance
depends on the author already knowing the rule (i.e., on being an insider).
Reviewers must then either approve blind or spend a round-trip extracting
context that a template would have collected upfront. Multiply by every PR:
the blank box taxes both sides, forever.

**Problem 2 — no changelog, no memory.** No `CHANGELOG.md` exists (verified
absent), and nothing in CI or the docs asks for one. Recent history shows
exactly what gets lost: `a3deb159` (Action Shooter + CCNA Quiz port),
`cdbe2cd5` (Orb Runner + OS Picker), `7478bd53` (super-app unification),
`8b2f26e9` (Twitter-style shell) — each a user-visible milestone currently
recorded only in commit messages and the prior review's notes. A user
asking "what changed this month?" gets `git log` or the auto-generated
release notes (commit titles, no narrative). Contributors get no durable
credit trail beyond authorship. And without a changelog discipline, the
coming refactors (worker-1 Ideas 1–3 change user-visible structure) will
land silently, confusing users who notice changed routes or storage
behavior with no explanation.

**Problem 3 — releases nobody reads.** `.github/workflows/release.yml`
(43 lines, read in full): every Monday 08:00 UTC it tags `v<year>.<week>`
and publishes a GitHub Release with `generate_release_notes: true` —
GitHub's automatic commit-title list. No curation, no highlights, no
breaking-change callouts, no screenshots, no contributor thanks. Auto-notes
are better than nothing but they optimize for completeness over
comprehension: renames, merges, and fixups share equal billing with the
week's actual features. The release cadence is admirable (weekly, automatic);
the release *content* undersells the work — and content is what users and
potential contributors read.

**Problem 4 — invisible review standards.** Nothing states what a reviewer
checks, who can approve, what "ready to merge" means, or how disagreements
resolve. No `CODEOWNERS` (verified absent — no such file at root or
`.github/`), so review requests are manual and expertise-matching is by
memory. Consequences: tool PRs get style comments but miss registry edge
cases (or vice versa, depending on who shows up); check/tooling PRs that
affect every contributor merge with one casual approval; docs PRs linger
because no one feels responsible. The handbook's `review-pr.md` (Idea 3)
will hold checklists — but checklists need authority (who enforces?) and
routing (who reviews?) to function, which is this idea's contribution.

**Problem 5 — no growth path.** A contributor who fixes three
`good-first-issue`s (Idea 1's ladder seed) sees… nothing next. No documented
reviewer role, no maintainer criteria, no powers to earn (triage? approve?
merge? cut releases?), no recognition mechanism beyond commit authorship.
Open-source research and plain experience agree: visible growth paths retain
contributors; invisible ones leak them right after onboarding succeeds —
the cruelest possible leak, converting Idea 1's investment into departures.

### 2.2 Who pays this cost

**Authors** pay in review round-trips extracting context templates would
have captured, and in rework when unstated standards surface late.
**Reviewers** pay in unscoped reviews (everything is potentially their job)
and in the social cost of enforcing invisible rules ("we always do X" —
says whom?). **Users** pay in unreadable releases and silent breaking
changes. **The project** pays in contributor churn (no ladder) and in lost
narrative (no changelog to show momentum, to onboard press/users, or to
anchor retrospectives). **Future historians** — including the author
writing the next grant/report/showcase — pay in archaeology, reconstructing
from `git log` what a changelog would have stated.

### 2.3 Repo evidence index

| # | File | Lines / fact | What it proves |
|---|------|--------------|----------------|
| E1 | `.github/` | no PR/issue templates | Blank-box PRs, unguided issues |
| E2 | `CHANGELOG.md` | absent at root | No change memory |
| E3 | `.github/workflows/release.yml` | 43 lines, `generate_release_notes: true`, tag `v<Y>.<W>` | Uncurated weekly tags |
| E4 | `CODEOWNERS` | absent (root + `.github/`) | Manual, memory-based review routing |
| E5 | commit `f5572f24` | session prompts required in PR descriptions | Rule exists with no template slot |
| E6 | `a3deb159`, `cdbe2cd5`, `7478bd53`, `8b2f26e9` | user-visible milestones | Changelog-worthy work with no changelog |
| E7 | `.github/workflows/ci.yml` | 28 KB, no changelog/docs-process job | Process unenforced in CI |
| E8 | `.github/workflows/pr-vote-merge.yml` | 1.6 KB vote-merge flow | Merge automation exists; template/checklist layer missing around it |
| E9 | `docs/` essays + reports | narrative exists as essays | Project can write narrative; releases don't |
| E10 | `CONTRIBUTING.md` | absent (Idea 1 adds) | No contribution contract to extend |

### 2.4 Alternatives considered

**A. "Conventional commits + auto-generated changelog (semantic-release)."**
Fully automated: commit titles become changelog entries, versions bump by
rule. Rejected for d5's stage: it front-loads discipline onto every commit
message (linted commits annoy drive-by contributors more than one
changeset file per PR), produces changelogs that read like commit lists
(the exact failure of current auto-notes, just better formatted), and
removes the human curation step where highlights and breaking changes get
judgment. Changesets keep the per-PR cost to one small file and preserve
curation — automation where machines excel (collecting, compiling),
humans where they do (narrating).

**B. "Maintainer writes the changelog by hand at release."** Zero contributor
burden, all burden on the release captain. Rejected: it makes releases depend
on one person's archaeology session (unscalable, error-prone, resented),
loses the author's voice (the person who knows *why* a change matters),
and fails open (busy week → empty release notes). Changesets distribute the
writing to authors (who know the why) at PR time (when they know it) and
leave the captain curation, not authorship.

**C. "Single generic PR template."** One template with every checkbox.
Rejected: generic templates train authors to ignore checkboxes (a docs PR
showing tool-PR items teaches skimming). Kind-specific templates keep each
list short and relevant — the tool author sees seven tool items, not
twenty generic ones. The `Type:` routing line costs one line and buys
relevance everywhere (templates, changeset exemptions, CODEOWNERS hints).

**D. "Adopt all-contributors / auto-thanks bots."** Automated recognition
instead of a ladder. Partially adopted as complement, rejected as
substitute: thanks bots recognize *contributions* (good — include one in
the release curation checklist), but only a ladder defines *growth*
(expectations, powers, promotion). Recognition without growth is a pat on
the head; the ladder is the path. Do both: bot thanks in releases (cheap,
warm), ladder for roles (structural, retaining).

**E. "Formal RFC process for all changes."** Heavyweight design review for
everything. Rejected: d5's scale doesn't justify it, and the ADR process
(Idea 3) already covers decision records. This idea's templates include an
"ADR needed?" checkbox pointing at the ADR process — the lightweight
trigger, not a parallel bureaucracy. Big designs get ADRs; everything else
gets templates. No third process.

---

## 3. Implementation plan

### Phase 0 — Templates that work tomorrow (1–2 days, no dependencies)

Create `.github/PULL_REQUEST_TEMPLATE/` with five files + `config.yml`.
Shared header on every template (3 lines): `Type: <kind>`, `Fixes: #<n>
(or context link)`, and the session-prompts section (implementing `f5572f24`
as a slot instead of a memory: `Session prompts: <paste or 'n/a: <reason>'>`).
Then kind-specific bodies:

- `tool.md`: what the tool does (2–3 lines) / screenshots or "no UI change"
  / generated via `new-tool`? (kind + version) / hooks green? / docs stub
  `docs/tools/<id>.md`? / changeset added? / placeholder logic replaced? /
  storage keys used (table or "none") / i18n note (language of new strings).
- `check-tooling.md`: which gate/tool changes and why / affected commands
  (exact invocations) / fixture tests added / `doctor` output before+after
  for environment-affecting changes / handbook page updated?
- `docs.md`: what question does this answer (link the index entry) / verify
  modes for new command blocks / link-check green? / ADR needed? (yes → link
  the ADR PR; no → one-line why).
- `refactor.md`: behavior preservation claim + proof (which tests prove it,
  or why none can) / rollout/rollback note / perf-sensitive? (bundle impact
  if shell code moves) / follow-ups filed as issues (links).
- `release.md` (for the release PRs Phase 2 creates): compiled notes
  pasted / curation checklist (highlights, breaking, thanks, screenshots) /
  captain name.

Also `.github/ISSUE_TEMPLATE/config.yml` + `bug_report.yml` (repro steps,
expected/actual, `doctor --format=json` paste field — Idea 1's JSON output
becomes the bug-report environment block) + `feature_request.yml` (problem,
proposed shape, `Type:` hint). Together with Idea 1's `good_first_issue.yml`
this completes one template family — review all templates in one PR for
consistent voice.

Files to touch: 5 PR templates + config, 2 issue templates + config,
`CONTRIBUTING.md` PR section pointer (Idea 1's file — contribute the
paragraph, don't fork the file).

### Phase 1 — Changesets: process + enforcement (3 days)

Adopt the changesets format (`.changeset/<random-words>.md`):

```markdown
---
"super-app": minor
---

Add Orb Runner high-score persistence: best score now survives reloads
via the `d5:` storage helper. No migration — first run seeds from zero.
```

Decisions (record in an ADR — this track dogfoods Idea 3): single package
name `"super-app"` (the repo ships one app; segments version with it);
levels `major|minor|patch` with d5-specific meanings documented
(major = storage/route breaking change or removed tool; minor = new tool
or feature; patch = fixes, perf, copy); user-facing rule ("would a user
or contributor notice? yes → changeset; no → exempt with `Type:` reason").

Implementation: `.changeset/config.json` (changelog generator: the default
`@changesets/changelog-github`? No — dependency + GitHub-only links. d5
writes its own tiny compiler `app/tools/changelog.py`, stdlib-only per
ADR-0004, compiling `.changeset/*.md` into `CHANGELOG.md` entries grouped
by level with PR links from the filename→PR mapping recorded at merge).
CI job `changeset-check`: on PRs, fail when (a) no changeset file added AND
`Type:` is not in the exempt list (`docs-internal`, `ci`, `chore`, bot
authors) — message names the fix (`npm run changeset` interactive helper
that writes the file with prompts); (b) changeset frontmatter invalid
(unknown package/level); (c) changeset body empty or under ~20 chars (a
real sentence, not "fix"). `CHANGELOG.md` backfill: one curated "Highlights
to date" section (unification, shell, Stream Studio, Trip, d5lang, recent
ports — ~40 lines, written once, honestly labeled as backfill, not
archaeology).

Scripts: `npm run changeset` (prompts → writes file), `npm run changelog:check`
(local preflight of the CI job), `npm run changelog:build` (compile to
`CHANGELOG.md` — run only by the release flow, never by hand).

### Phase 2 — Release-PR flow (2–3 days)

Upgrade `release.yml` from tag-and-forget to the two-step flow:

1. **Monday 08:00 UTC (bot):** new workflow job collects merged changesets
   since the last tag, runs `changelog:build` into a `release/<tag>` branch,
   opens a PR titled `Release v<Y>.<W>` with the `release.md` template
   prefilled (compiled entries grouped minor→patch, auto-notes appended as
   "also in this release", curation checklist unchecked, captain auto-
   assigned by rotation file `.github/release-captains.yml`).
2. **Human curation (captain, ~20 min):** write 2–3 highlights at top,
   call out breaking changes (`major` changesets get a `BREAKING` banner
   automatically — captain verifies wording), add screenshots for UI
   features (from the tool PRs' template slots — the template investment
   pays off here), thank new contributors by name (first-time authors
   listed by the bot via `actions/first-interaction` data or a simple
   author-diff).
3. **Merge → tag:** merging the release PR triggers the existing tag +
   GitHub Release steps (kept from today's workflow), consuming the curated
   PR body as the release notes (not regenerated auto-notes).

Also: keep the `workflow_dispatch` manual trigger (hotfixes: same flow on
demand), document the hotfix path in `handbook/release.md` (Idea 3's page —
contribute the section), and add a "release notes quality" retro item to
the captain checklist itself ("did any shipped change lack user-
comprehensible notes? file a process issue").

### Phase 3 — Ladder + CODEOWNERS (2 days)

`docs/CONTRIBUTOR-LADDER.md` (~120 lines): three rungs + emeritus.

- **Contributor:** anyone with a merged PR. Powers: triage own issues,
  `good-first-issue` claims. Expectations: templates, changesets, gates
  green (all taught by Ideas 1–4 — the ladder assumes the track).
- **Reviewer:** sponsored by a maintainer after evidence: ≥5 quality
  reviews (linked), handbook familiarity (can answer newcomer questions
  with links), gate fluency (can diagnose red CI). Powers: approve PRs in
  owned domains, triage/label any issue, request changes. Expectations:
  review within ~3 days when requested via CODEOWNERS, uphold checklists
  not taste (taste comments labeled `nit:` and non-blocking by convention).
- **Maintainer:** sponsored + lazy-consensus accepted: sustained judgment
  (reviews + shipped features over ~3 months), release captaincy done
  twice, ADR authorship. Powers: merge, cut releases, approve ADRs,
  promote reviewers. Expectations: weekly triage participation, handbook
  accuracy for owned areas, mentorship of one newcomer per quarter.
- **Emeritus:** honored, no duties, always welcome back (one-line process).

`CODEOWNERS` (root): `/app/src/`, `/app/tools/`, `/docs/`,
`/app/segments/`, `/.github/` mapped to people/teams with a documented
fallback (unowned → maintainer round-robin); review SLAs in the ladder
(~3 days reviewers, ~7 days maintainers for ADRs). Also: branch protection
note — which checks are required (link worker-2 Idea 3's matrix; this idea
adds `changeset-check` + `docs` to the required list) and the "one
approval + green gates" merge rule (coexisting with `pr-vote-merge.yml` —
document how vote-merge and approvals interact rather than leaving two
silent systems).

### API and data shapes

Changeset file schema: filename `<word>-<word>-<word>.md` (random, collision-
free); frontmatter YAML-ish single package + level (parsed with a 20-line
parser — no YAML dependency per ADR-0004, format restricted to the two-line
shape so the parser stays trivial); body = 1–3 sentences, user-facing
voice ("Add/Change/Fix …", never "refactor internals of …" unless
contributor-facing). `changelog:build` output: `## v<Y>.<W> (date)` sections
with `### Breaking / Minor / Patch` groups, entries as `- <body> (#<PR>)`,
consumed changesets deleted on the release branch. `CHANGELOG.md` carries a
header banner ("compiled from `.changeset/` — do not hand-edit entries;
hand-edit only the backfill section, clearly delimited").

Template contract: templates use `Type:` + checkbox vocabulary only (no
freeform sections beyond context/screenshots/prompts); every checkbox names
its verifying command or file (templates teach); CI's process jobs
(changeset, docs) reference template line items in failure messages
("missing changeset — see PR template item 5") so the loop closes.

### Test plan summary

- Template tests: every template file parsed (checkboxes have command/file
  references — a lint test, not a human check); `config.yml` valid; issue
  forms validate against the GitHub forms schema (actionlint-class check
  in CI or a JSON-schema assertion in tests).
- Changeset tests (`test_changelog.py`): frontmatter parser table (valid
  levels, unknown package/level rejected, malformed rejected with
  file:line); compiler goldens (3 changesets → grouped Markdown with PR
  links); exemption logic (exempt `Type:` values pass without changesets,
  non-exempt fail with the fix command); backfill delimiter preserved
  across builds (compiler never touches the hand section).
- Release-flow tests: dry-run mode (`release --dry-run` prints branch/PR/tag
  plan without pushing — asserted in CI); curation checklist presence in
  generated PR body; hotfix dispatch path documented + dry-runnable.
- Manual acceptance: run one full weekly cycle as a drill (bot PR →
  curate → merge → tag) on a scratch schedule; time the captain session
  (target ≤ 30 min including screenshots); review the published notes
  against the "would a newcomer understand this week?" bar.

---

## 4. Risks and mitigations

**R1 — Templates become checkbox theater.** Authors tick boxes without doing
the work; reviewers stop reading the template. Mitigation: every checkbox
is verifiable (names a command, file, or artifact — the template lint test
enforces this structurally); CI verifies the machine-checkable subset
(changeset present, docs stub present, gates green), so lying about those
fails loudly; reviewers spot-check one item per PR on rotation ("show me
the hooks output") — social verification for the rest. Theater collapses
when some boxes bite.

**R2 — Changeset friction on small PRs.** One-line fixes resent the
changeset overhead ("a file for a typo?"). Mitigation: exemptions are real
and documented (`Type: docs-internal/ci/chore` skip legitimately); the
`npm run changeset` helper makes filing a 30-second prompted flow; and the
typo fix that *is* user-facing (UI copy) deserves its patch line — the
friction is the feature (it asks "should users know?" once per PR, which is
exactly the right frequency).

**R3 — Release-PR flow stalls on captain availability.** Weekly curation
depends on a human showing up Mondays. Mitigation: rotation file with
fallback (captain absent → next in rotation auto-assigned after 24 h via a
scheduled nudge job); curation is capped at ~30 min by checklist design
(not an essay — highlights + breaking + thanks); and the bot PR remains
mergeable uncurated in emergencies (compiled notes ship — better than no
release — with a `needs-curation-followup` issue filed automatically).

**R4 — Custom changelog compiler vs ecosystem.** Writing `changelog.py`
instead of using `@changesets/cli` forks from ecosystem tooling (no
`changeset status`, no version-package choreography). Mitigation: d5 needs
a fraction of changesets' power (single package, date tags, no npm
publishing) — the full CLI would be 95% unused surface; the file *format*
stays compatible with upstream changesets (frontmatter + body), so adopting
the real CLI later is a migration, not a rewrite; and the compiler is ~150
stdlib lines with golden tests — cheaper to own than to integrate.

**R5 — Ladder promotions feel political.** Sponsorship + judgment criteria
can read as favoritism. Mitigation: criteria are evidenced (linked reviews,
shipped work, captaincies — artifacts, not vibes); sponsorship is public
(promotion PR against a `MAINTAINERS.md` roster with the evidence linked);
decisions need stated reasons (accept or defer-with-reasons — silence is
not an outcome); and the ladder itself is amendable by PR (the process
learns in public).

**R6 — CODEOWNERS review load concentrates.** A few owners get every
request and burn out or rubber-stamp. Mitigation: teams over individuals
where possible (even a team of two halves the load); SLAs are honest (~3
days, not same-day); the fallback round-robin prevents single-person queues;
and review load is reviewable (quarterly glance at request counts per owner
— rebalance domains before burnout, not after).

**R7 — Interaction with `pr-vote-merge.yml`.** Two merge systems (approvals
+ vote-merge) may contradict (votes say merge, required check red).
Mitigation: document precedence explicitly in the ladder page (gates always
win over votes — automation judges correctness, humans judge design; votes
never override red required checks); add the precedence note to the release
template too (release PRs need captain approval regardless of votes). One
paragraph kills the ambiguity permanently.

---

## 5. Rollout and next steps

**Week 1 — Templates + ladder draft.** Land Phase 0 (all templates, one
voice-reviewed PR) and the ladder + CODEOWNERS draft (Phase 3 — it needs
the longest comment period, so start it first; merge when discussion
settles, not before). Announce: "PRs now have templates; feedback welcome
for two weeks, then they're law."

**Week 2 — Changesets live.** Land Phase 1 (config, compiler, CI job,
backfill, helper scripts). From this week, non-exempt PRs without
changesets fail CI with the fix command — the first red-to-green cycle
teaches the whole project in days.

**Week 3 — First curated release.** Land Phase 2 and run the first
release-PR cycle for real (not a drill — the week's actual release, with
the captain timed and the notes reviewed against the newcomer bar). Publish
the retro: what took long, what the checklist missed, what to change.

**Next steps after rollout:**

1. Measure: template completeness (PRs arriving with all boxes honestly
   filled — sample monthly); changeset red-to-green time (target: < 1 h,
   it's a 30-second fix); captain session time (target ≤ 30 min);
   release-notes readership proxy (release page views, or qualitative —
   ask in chat quarterly); ladder movement (first reviewer promotion
   within a quarter is the health signal).
2. Harden the compiler: PR-link mapping edge cases (squash merges, renames),
   `major` banner wording review with the i18n/refactor workstreams,
   backfill section stability across builds (test asserts monthly).
3. Evolve templates with evidence: any checkbox ignored > 50% of the time
   gets reworded, automated (promote to CI), or deleted — the quarterly
   template retro keeps them honest.
4. Feed the track: templates link Ideas 1–4 canonically (one link update
   when commands change, not five); the ladder's "gate fluency" expectation
   references the handbook's gate catalog (Idea 3) as the study guide.
5. Sunset check: one quarter out — do release notes read like a story?
   (Read three consecutive weeks cold.) Has any user-facing change shipped
   without a changelog line? (Each one is a process bug with a fix.) Has
   anyone been promoted? (If not, the ladder is decoration — interview
   candidates about what's missing.)

**Definition of success:** every merged user-facing PR in the quarter after
rollout has a changelog line a newcomer can understand; every weekly release
ships curated notes with highlights within 48 h of the tag; PR review
round-trips for missing context drop to near zero; and at least one
contributor earns reviewer status through the documented ladder — proving
the highway runs end to end, from first PR to recognized role.
