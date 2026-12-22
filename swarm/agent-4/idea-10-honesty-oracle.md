# The Honest Status Oracle: A Dashboard That Grades Its Own Honesty

## TLDR

d5's status pages grow a conscience: an oracle dashboard that reports system health and then grades the accuracy of its own reports. Every green badge carries a confidence score, every claim links to its evidence, and the oracle publishes a weekly honesty report scoring how right last week's statuses turned out to be. The dashboard watches the system, and then it watches itself watching.

## Why This Is Insane

Status pages are the most lied-upon surface in software. "All systems operational" is industry code for "we have not checked" or "we checked and it is bad but the page updates manually." Proposing a status page that grades its own honesty is like proposing a politician who fact-checks their own speeches live on stage. The incentives point the wrong way: the team that runs the system also runs the oracle, so the oracle's self-grades are the system grading its own homework. A dashboard that says "I was 98 percent honest this week" is making an honesty claim about its honesty claims, and the regress is obvious to everyone, including the dashboard.

The measurement problem is genuinely vicious. To grade a status claim, the oracle needs ground truth about what actually happened: was the feed really up all week, or did the checker miss a midnight outage? Ground truth requires independent monitoring, which requires its own status page, which requires its own oracle. The honest statuses need honest checkers need honest meta-checkers, and each layer costs money, maintenance, and attention. At some point the project spends more on watching than on working, a panopticon with a gift shop.

Then there is the perverse incentive carnival. Once honesty is scored, teams optimize the score, not the honesty. Checkers get tuned to avoid ambiguous verdicts. Thresholds get set where failures rarely trip them. "Degraded" gets redefined until nothing qualifies. The weekly honesty report becomes a performance, lovingly produced, statistically massaged, and spiritually hollow. Goodhart's law eats the oracle alive: when a measure becomes a target, it ceases to be a good measure, and then the oracle reports, with full confidence, that everything is fine.

And the user experience of radical honesty is unproven. Users say they want transparency, but a status page full of caveats, confidence intervals, and self-flagellation may just erode trust. "Feed: up (confidence 82%, checker had a gap 02:00-02:20, last week's similar claim was wrong once)." That sentence is honest and exhausting. Most users would prefer a calm green dot, even if the calm is a mild fiction. The oracle risks being the most truthful page nobody reads.

## Justification

Start with d5's own creed: honest status. The vision names it as a principle, and the repo backs it with verification tooling. But principles without feedback decay into slogans. Today nothing checks the checkers. A status file can claim a segment is integrated for a year after it broke, and nobody grades the claim. The oracle closes that loop. By comparing past claims against later evidence, it turns honesty from a virtue into a metric, and metrics get managed. The team that sees its honesty score dip after a sloppy release will write better statuses next time. Feedback works. That is the whole ballgame.

Second, the regress terminates in practice because perfect grading is unnecessary. The oracle does not need metaphysical ground truth; it needs better evidence than the original claim had. User reports, incident tickets, revert commits, and downtime detections all arrive after the fact and can adjudicate earlier claims. "Tuesday's green badge was wrong: three users reported feed errors that evening." That adjudication is not philosophy; it is bookkeeping. One level of hindsight beats zero levels by a mile. The oracle is a historian with a red pen, not an epistemologist with tenure.

Third, perverse incentives are manageable because the oracle's inputs are public. Tuning checkers to flatter the score leaves traces: threshold changes are commits, definition changes are diffs, and the honesty report itself can flag "this week's improvement came from redefining degraded." Sunlight disinfects score-gaming better than any rule. And the ultimate defense is cultural: d5 already chose honesty as identity. The oracle gives that identity teeth. A team that brags about its honesty score will defend the scoring harder than any auditor.

Fourth, users can handle the truth if it is layered. The calm green dot stays for the hurried; the confidence and evidence live one click down for the curious; the weekly honesty report serves the invested. Progressive disclosure respects everyone's time. And when incidents strike, the oracle's track record pays off enormously: a status page with a published history of accurate bad news is believed instantly, while a page that cried "operational" through every outage is believed never. Trust is earned in the bad weeks. The oracle is how you show your work.

Finally, the oracle is marketing that cannot be faked. Any project can claim transparency. A project publishing weekly self-graded honesty reports with evidence links is demonstrating it. That demonstration compounds: each accurate bad-news week makes the next green week more credible. In a world of confident fictions, a dashboard that admits its gaps is unforgettable.

## Plan in 4 Phases

### Phase 1: Evidence-link every claim

First, upgrade every status entry to carry its evidence: what was checked, when, by which checker, with what result. The calm green dot stays on the surface; the evidence lives one click down. Standardize the checker output format so claims are comparable across segments. Backfill evidence for the most-viewed statuses by running the checkers fresh. Concrete deliverable: a status system where no claim stands without a visible receipt.

### Phase 2: Build the hindsight grader

Next, build the adjudication pipeline. Collect after-the-fact signals: user reports, incident tickets, revert commits, independent downtime detections. Each week, compare last week's claims against these signals and mark each claim right, wrong, or uncertain, with reasons. Publish the first honesty report privately to the team: score, misses, and the top three lessons. Fix the checkers that the misses expose. Concrete deliverable: a working grader and a first private report that stings a little.

### Phase 3: Go public with the oracle

Then, open the curtains. Publish the oracle dashboard: current statuses with confidence, plus the weekly honesty report with scores, misses owned in plain words, and links to the fixes. Write the charter: what the oracle measures, what it cannot see, how gaming is detected and disclosed. Announce it the honest way: lead with a past miss the oracle would have caught, and show the fix. Concrete deliverable: a public oracle with a charter, a dashboard, and a track record starting to form.

### Phase 4: Compound the trust

Finally, let the track record work. Cite oracle history in incident responses: "we are confident this time because the last twelve bad-news calls were right." Review checker definitions yearly with the oracle's data showing which definitions hid failures. Expand coverage to new surfaces as they ship, each born with evidence links and grader coverage. Celebrate the honesty anniversaries: one year of published scores, misses owned, trust earned. Concrete deliverable: a status culture where accuracy is the brag and the oracle is the proof.

## Risks and Honest Downsides

Gaming never disappears; it evolves. Threshold tuning, definition drift, and selective evidence will be attempted, some innocently, some not. The charter must name gaming explicitly, the grader must flag suspicious improvements, and the team must treat caught gaming as a serious breach, not a clever hack. A scoring system the team does not respect becomes theater. Respect must be enforced from the top.

Coverage gaps bound everything. User reports are sparse, independent monitors cost money, and some failures leave no after-the-fact signal at all. The oracle must publish its blind spots alongside its scores, or the scores imply omniscience. An honesty report that hides its own limits is dishonest about honesty, the one sin the oracle cannot commit.

Report fatigue is real. Weekly honesty reports that say "all good, 99 percent" will stop being read, and then the week something breaks, nobody notices the oracle noticed. Keep reports short, lead with misses, skip the report when there is truly nothing to say, and let incident weeks carry the weight. Silence on quiet weeks is honest too.

Finally, competitors will weaponize the misses. "d5 admits its status page was wrong fourteen times" is a headline someone will write. The answer is the rest of the sentence: "and here are the fixes, the dates, and the improved scores since." Own the misses before critics find them. An oracle that flinches at its own findings is just a dashboard with stage fright.

## What Success Looks Like

Success is an incident where users trust the red badge instantly because the oracle's history says red means red. Success is a checker fix shipped because the grader flagged three straight uncertain weeks on one segment. Success is a newcomer reading the honesty charter and deciding this project tells the truth, then telling a friend. Success is the annual review showing misses trending down and confidence trending up, with the blind-spot list shrinking. And success is the day a partner asks "how do we know your statuses are real?" and the answer is a link, not a meeting. The dashboard watches the system. The dashboard watches itself. Both gazes hold.
