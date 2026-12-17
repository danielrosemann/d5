# The Merge Confessional: Every Merge Gets a Eulogy Written by the Loser

## TLDR

d5 institutes a ritual for its merge-heavy culture: whenever branches merge and one side's approach is discarded, the author of the discarded code writes a short eulogy for it. What the code tried, why it lost, what it taught. The eulogies are collected, published, and searchable. Dead code gets funerals, and the project learns from every burial.

## Why This Is Insane

Losing work hurts. Developers attach to their approaches, defend them in review, dream about them, and then watch them die in a merge commit. Asking the loser to write a eulogy is asking the bereaved to deliver the funeral oration for their own ambition. It is emotionally tone-deaf on its face: "your three weeks of work were deleted; please compose three paragraphs on what we learned." Some authors will write through gritted teeth. Some will refuse. Some will weaponize the eulogy into a passive-aggressive monument: "here lies the approach that would have worked if anyone had understood it." The confessional could become a ledger of resentments with timestamps.

The process cost is unbounded. d5 merges constantly; that is its nature as a unification project. If every merge with a discarded side requires a eulogy, the team writes obituaries weekly. Funerals for typo fixes, eulogies for renamed variables, memorial services for whitespace. The ritual either applies to everything and drowns the team in ceremony, or applies selectively and spawns boundary disputes: was that deletion big enough to deserve a eulogy? Who decides? A eulogy committee? A grief threshold measured in lines of code? Bureaucracy wearing mourning clothes.

There is also the honesty problem. Eulogies are kind by genre; nobody speaks ill of the dead, including dead code. Authors will soften the real story: the approach failed because of office politics, or a misunderstood requirement, or a senior's prejudice, but the eulogy will say "explored a promising direction that ultimately did not fit." Sanitized eulogies teach nothing and insult everyone's intelligence. The confessional promises learning and delivers Hallmark cards.

And the archive of eulogies is a museum of failure attached to the project's front door. Visitors browsing the collection will find hundreds of things that did not work. Competitors will quote them. "d5 admits its feed rewrite failed twice" is a headline waiting to happen. A project that buries its dead in public had better be sure the funerals read as maturity, not incompetence. That is a branding gamble of the highest order.

## Justification

Start with the waste the confessional recovers. Discarded approaches are the most expensive knowledge a project produces: weeks of work, full of hard-won understanding about what does not fit and why. Today that knowledge evaporates. The losing branch is deleted, the author moves on, and six months later someone proposes the same approach again because the reasons it failed were never written down. Every team has a story about the idea that died twice. The eulogy is the vaccine: a short, findable record of what was tried and why it lost. The second death never happens because the first one left a marker.

Second, the emotional reading inverts with practice. Writing the eulogy is not salt in the wound; it is authorship over the ending. The loser gets the last word, on the record, in their own voice. "My approach lost, here is what I believe it proved anyway" is dignity, not humiliation. Teams that adopt the ritual report the same surprise: authors volunteer context they withheld during the debate, because the stakes of losing are gone and only the story remains. The confessional converts defeat into contribution. People who have eulogized well wear it as craft pride: I lost that one, and the eulogy is why we won the next one.

Third, the selectivity problem solves itself with a bright line: eulogies for branch-level losses, not commit-level trivia. If a branch lived more than a day and died with unmerged ideas, it gets a eulogy. Renames and typo fixes never qualify. The line is crude but clear, disputes are rare, and the volume stays humane: a few eulogies a month, not a few a day. Length is capped too: five paragraphs maximum, three sentences minimum. Constraints keep the ceremony light.

Fourth, sanitized eulogies are a review problem with a review solution. Eulogies are reviewed like code: a second person checks that the stated reason matches the actual history. "Did not fit" without specifics gets sent back with questions. Over time the collection's honesty becomes self-enforcing, because vague eulogies sit visibly next to specific ones, and authors prefer not to look evasive in permanent company. The archive's quality is a culture metric you can read.

Finally, the museum of failure is the point. A project with a public eulogy collection is announcing that it tries hard things, kills its darlings, and writes down why. That announcement attracts exactly the contributors worth having: people who would rather lose honestly than win politically. Competitors quoting the eulogies as weakness will discover the quotes make d5 look rigorous. Failure confessed with specifics reads as competence. Failure hidden reads as fear.

## Plan in 4 Phases

### Phase 1: Write the rite

First, define the ritual precisely: which merges qualify, who writes, how long, what honesty bar applies, and how eulogies are reviewed. Write three example eulogies from real past losses to set the tone: candid, specific, generous to the winning side. Build the eulogy shelf: a simple collection, searchable, linked from the merge commits it covers. Announce the rite as an experiment with a sunset clause, so skeptics can tolerate it. Concrete deliverable: a defined ritual with examples and a shelf awaiting its first entries.

### Phase 2: Bury the backlog

Next, hold the first funerals. Identify the recent past's biggest unmourned losses and invite their authors to eulogize retroactively, voluntarily, with help from the examples. Review each eulogy for specificity and kindness. Publish the first batch together as a founding collection. Celebrate the authors publicly: they turned old pain into permanent knowledge. Concrete deliverable: a founding collection of honest eulogies covering real losses.

### Phase 3: Fold it into the merge flow

Then, make the rite routine. The merge checklist gains one item: discarded ideas eulogized or explicitly too trivial to qualify. Reviewers check eulogy quality alongside code quality. The eulogy shelf becomes required reading for proposals: "check the shelf before proposing a rewrite" joins the contributor guide. Track the resurrection rate: proposals withdrawn after finding a matching eulogy. Concrete deliverable: a ritual so embedded that merges feel unfinished without their funerals.

### Phase 4: Teach from the dead

Finally, spend the accumulated wisdom. The annual "lessons from the shelf" post distills the year's eulogies into patterns: what keeps failing, what the failures have in common, what the project should stop attempting. Onboarding includes a shelf tour: three eulogies every newcomer should read. The longest-serving eulogies earn anniversary readings at team gatherings. Concrete deliverable: a culture where dead code teaches as loudly as living code.

## Risks and Honest Downsides

Resentment is the foremost risk. Forced eulogies from fresh wounds will read as bitter or break the author. Mitigations matter: a cooling-off period before writing, the option to co-write with the merge reviewer, and a genuine opt-out for trivial losses. Watch for weaponized eulogies in review and send them back with kindness and firmness. The rite must feel like authorship, never like punishment.

Sanitization will happen despite review. Politics, personalities, and embarrassment will soften some eulogies past usefulness. Accept partial honesty as the price of any honesty: even a softened eulogy records that an approach existed and lost, which prevents blind resurrection. Specificity improves with cultural safety, and cultural safety improves with each fair funeral. Play the long game.

Volume can creep. Bright lines blur under enthusiasm, and soon every reverted commit wants a memorial. Hold the branch-level line, enforce the length cap, and prune the rite itself if it stops serving. A ritual that outgrows its purpose becomes superstition. The sunset clause from phase one should be renewable, not permanent.

Finally, public failure invites bad-faith quotation. Critics will cherry-pick eulogies as proof of incompetence. The defense is the collection's own specificity: every quote links to a eulogy that explains the reasoning, and reasoning under inspection looks like rigor. Never hide a eulogy to dodge a headline. The archive's completeness is its credibility.

## What Success Looks Like

Success is a proposal withdrawn with the comment "found it on the shelf, never mind," saving weeks. Success is an author saying the eulogy was the most useful thing they wrote that quarter. Success is a newcomer reading three eulogies and avoiding the project's classic traps in their first month. Success is the annual lessons post sparking the year's best architecture debate. And success is the shelf's hundredth eulogy, written without ceremony by someone who never knew a time before funerals, because the rite outlived its controversy and became craft. Dead code, honored. Living code, wiser. The confessional stays open.
