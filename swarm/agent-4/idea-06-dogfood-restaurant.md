# The Dogfood Restaurant: Every Feature Must Eat Every Other Feature

## TLDR

d5 adopts a brutal integration rule: no feature ships until it has consumed every other feature as a user would. The feed must post game scores, the game must read the feed, the notes tool must quote bills, the bills must split across chat groups. The product becomes a restaurant where every dish is an ingredient in every other dish, and anything that cannot be eaten by its neighbors never leaves the kitchen.

## Why This Is Insane

Software teams normally integrate features pairwise and sparingly, because full cross-integration scales quadratically. With N features, the dogfood rule demands roughly N-squared consumption paths, each of which must be built, tested, and maintained. Ten features means up to ninety integrations. Twenty features means hundreds. The math alone makes architects blanch. It is the kind of rule that sounds heroic in a meeting and homicidal in a sprint plan.

The quality implications are worse. Forcing every feature to consume every other feature means forcing connections that may be genuinely pointless. Must the license viewer post to the feed? Must the game high-score table support bill splitting? Some pairs have no natural relationship, and manufacturing one produces gimmicks: features with a "share" button nobody presses and an "import" path nobody walks. Gimmick integrations rot fastest of all, because nobody loves them and everybody trips over them. The restaurant risks becoming a menu of stunt dishes: ice cream soup, steak smoothies, technically edible, spiritually wrong.

Then there is the deadlock problem. If feature A cannot ship until it consumes feature B, and feature B cannot ship until it consumes feature A, neither ships. Real roadmaps are full of such cycles, normally resolved by phasing: ship A simple, ship B simple, integrate later. The dogfood rule forbids the escape hatch. It demands the integration before the shipment, which demands both features exist, which demands both shipments. Taken literally, the rule halts all progress until everything is done, which is never. It is a recipe for a big bang release, and big bang releases are how projects go to die loudly.

And the name invites the obvious joke: at the dogfood restaurant, the customers are also the ingredients. A product where every feature eats every other feature is either a utopia of composability or a potluck of cannibals. Telling new hires "welcome to the restaurant, you are lunch" sets a tone. Whether it is the right tone is an open question.

## Justification

Start with d5's own vision: "everything somewhat connected," with shared state as today's glue and real shared layers as the direction. The vision is right and the timeline is the risk. "Somewhat connected" degrades into "barely connected" under schedule pressure, one unintegrated feature at a time, until the super-app is a launcher wearing a costume. The dogfood rule is the ratchet that prevents the slide. It converts the vision from an aspiration into a shipping gate. A feature that cannot be consumed by the rest of the app is not a super-app feature; it is a standalone app squatting in a monorepo. The rule says so before users do.

The quadratic math, terrifying as it looks, is actually the point. It forces the platform to build generic connection tissue instead of bespoke bridges. When the third feature needs to consume the feed, the team stops hand-wiring feed readers and builds one reference mechanism every feature can use. When the fifth feature needs sharing, sharing becomes a platform service, not a per-feature hack. The dogfood rule is a forcing function for the shared layers the vision promises: profiles, feed, graph, references. Pain today manufactures infrastructure tomorrow. Without the pain, the infrastructure never arrives, because nothing is urgent enough to justify it.

The deadlock objection dissolves with one refinement: the rule applies against the current menu, not the future menu. A new feature must consume every shipped feature and be consumable by a thin adapter each shipped feature can already use. Cycles break because shipped features expose stable consumption contracts, and the new arrival does the adapting. The restaurant grows one dish at a time, each new dish required to pair with the whole existing menu. That is demanding but not paradoxical. It is how great restaurants actually work: the new dessert must suit the wines already in the cellar.

As for pointless pairs: the rule has a pressure valve. If two features genuinely have nothing to say to each other, the team must write down why, in public, in plain words. Half the time, writing the sentence reveals a real connection nobody saw. The license viewer posting to the feed sounds silly until release day, when "we just relicensed the game engine, here is what changed" is exactly the post the community needs. The other half of the time, the sentence stands as an honest exemption, reviewed yearly. Forced justification beats silent neglect. The gimmicks that survive will be few, loved, or honestly exempted.

Finally, the restaurant produces the demo reel no marketing budget can buy. A product where everything references everything else demos like magic: split a bill from a chat, post the receipt to the feed, quote the feed post in notes, turn the notes into a game quest. Each hop lands because the tissue is real. Visitors stop asking "is it one app or many?" because the answer is on screen, moving.

## Plan in 4 Phases

### Phase 1: Write the menu and the rule

First, list every shipped feature as the current menu and define the dogfood rule precisely: what "consume" means for each pair type (read, reference, embed, act), what the thin adapter contract looks like, and how exemptions are proposed, written, and reviewed. Build the pairing matrix: a visible grid of every feature pair with its status (integrated, planned, exempt with reason). Publish the rule in the contributor docs with examples of good pairings and honest exemptions. Concrete deliverable: a public rule plus a public matrix showing exactly how connected the app is today.

### Phase 2: Build the shared tissue

Next, stop building bridges and start building roads. Implement the generic mechanisms the matrix demands: a universal reference format so any feature can point at any object, a share service so anything can flow to the feed and chats, an embed contract so any feature can render inside any other. Migrate the three most painful existing integrations onto the tissue to prove it works. Every new pairing from here on uses the tissue, never a bespoke pipe. Concrete deliverable: shared connection services with at least three features consuming each other through them.

### Phase 3: Cook the backlog pairs

Then, work the matrix. Prioritize pairings users already attempt by hand: the copy-paste flows, the screenshot-sharing flows, the "I wish this talked to that" requests. Each pairing ships with a test that exercises it end to end and a demo clip showing the hop. Hold a monthly tasting: the team demos new pairings live, and the matrix gets updated in public. Exemptions get their yearly review; some will fall as the tissue improves. Concrete deliverable: a matrix trending green, with the most-wanted pairings shipped and demoed.

### Phase 4: Keep the kitchen honest

Finally, institutionalize the gate. No feature ships without its pairing row filled: integrated or honestly exempted, no blanks. The pairing matrix becomes part of release review, shown alongside tests and docs. New contributors get the restaurant tour: pick any two features and watch them eat each other. Publish the annual menu: what got connected this year, what got exempted and why, what the tissue learned. Concrete deliverable: a shipping culture where disconnected features are unthinkable, not merely discouraged.

## Risks and Honest Downsides

The cost is real and permanent. Every feature pays the pairing tax, which slows shipping, especially early when the tissue is thin and every pairing is hand-built. Roadmaps must budget for it openly or teams will cheat the matrix with hollow integrations: buttons that technically work and spiritually lie. Leadership must defend the tax against every deadline, or the rule becomes wallpaper. This only works if the rule has teeth and everyone knows it.

Gimmick integrations will happen despite the exemption valve. Some pairings will ship to satisfy the matrix rather than users, and they will rot. The defense is usage honesty: each pairing reports whether anyone uses it, and unused pairings get simplified or removed without shame. A smaller honest matrix beats a larger decorative one.

The matrix itself can become bureaucracy. Grids, statuses, reviews, yearly exemption hearings: process accumulates like plaque. Keep the ceremony light, automate status from tests, and let the matrix be a dashboard, not a courtroom. The moment contributors dread the matrix, simplify it.

Finally, the metaphor can mislead. Restaurants serve finished dishes; software serves evolving tools. Diners do not file issues against dessert. Push the metaphor where it motivates and drop it where it confuses. The rule is the point. The restaurant is just the smell that brings people into the kitchen.

## What Success Looks Like

Success is a user flowing across four features in thirty seconds without noticing the seams, then describing it as "the app just let me." Success is a contributor proposing a new feature whose design doc already lists its pairings, because thinking in connections has become reflex. Success is the pairing matrix quoted in release notes and the monthly tasting drawing a crowd. Success is a competitor's user asking "can your app do that thing where the bill becomes a post becomes a quest?" and the answer being yes, since last spring. And success is the vision sentence "everything somewhat connected" getting quietly edited to "everything connected," because the restaurant kept its promise one pairing at a time. The dishes eat each other. The customers come back hungry.
