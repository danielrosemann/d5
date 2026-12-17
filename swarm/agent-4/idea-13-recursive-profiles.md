# Recursive Profiles: Your Profile Has a Profile That Follows You

## TLDR

d5 profiles become recursive: every user profile hosts sub-profiles for each facet of their life in the app, and each sub-profile is a full citizen that can post, follow, and be followed, including following its own parent. Your game self follows your main self, your maintainer self argues with your user self, and visitors choose which you they want to know.

## Why This Is Insane

Identity systems are built on the axiom that one account equals one person equals one profile. Breaking that axiom breaks everything downstream: mentions, notifications, permissions, moderation, analytics. If your game self posts something awful, who gets banned: the sub-profile, the parent, or the human? If your maintainer self promises a fix, is your user self entitled to hold you to it? If someone blocks your game self but not your main self, have they blocked you? Every answer spawns three new questions, and the question tree grows faster than any policy team can prune it.

The social dynamics are unhinged. Letting sub-profiles follow their parents means follow graphs contain loops, which breaks every ranking, recommendation, and influence algorithm that assumes a DAG-ish world. Follower counts inflate with selves. A user with twelve sub-profiles all following the parent looks twelve times more popular than they are. Engagement metrics drown in self-love: your maintainer self liking your user self's bug report is either touching or fraudulent, and the analytics cannot tell which. Advertisers, if they ever arrive, will take one look at the identity graph and leave.

Notifications become a hall of mirrors. Your game self's post gets liked; your parent gets notified; your maintainer self, which follows your game self, gets notified; your parent gets notified about the notification. Loops in the follow graph become loops in the notification fan-out, and a single like can echo around your selves like a rumor in a small town. Deduplication helps until it over-dedupes and you miss the like from a real human buried under likes from yourself.

And the philosophical damage is real. Profiles that follow their parents and argue with each other turn identity into theater. Is the argument between your selves authentic discourse or performance? Do spectators owe each self separate charity? When your maintainer self apologizes for a bug your user self reported, is that accountability or puppetry? A platform that mechanizes self-multiplication may dissolve the very notion of a person behind the posts. Insane is the gentle word. Existentially reckless is the accurate one.

## Justification

Start with the truth every user already knows: nobody is one self online. The maintainer answering issues at noon is not the gamer raging at midnight, and forcing both through one profile produces either self-censorship or context collapse. Today's solutions are all hacks: alt accounts that fragment identity, vague bios that apologize for multitudes, private lists that sort followers by guessed context. Recursive profiles replace the hacks with structure. Each facet gets its own stage, its own audience, its own norms, while the parent keeps the human whole. Context collapse ends because contexts get rooms.

Second, the parent loop is the feature, not the bug. A sub-profile following its parent is a subscription to wholeness: followers of your game self can see, if you allow, that a parent exists with other facets. Discovery flows inward and outward. Someone who loves your game commentary finds your essays through the parent link. Someone who respects your maintainer work discovers your game nights. The loops that terrify the analytics team are the paths that make a person discoverable as a person. Metrics can be fixed with one rule: self-edges never count toward influence. The graph stays loopy for humans and clean for counting.

Third, moderation has a clean answer if we commit early: the human is the unit of accountability, the profile is the unit of expression. Bans land on humans; warnings can land on facets. Your game self's awful post earns your game self a timeout and you a conversation. Repeat offenses escalate to the human. This is how the offline world works: the costume misbehaves, the person answers for it. Writing that sentence into policy on day one prevents ninety percent of the paradoxes. The remaining ten percent are genuinely hard cases that any identity system would face, now at least visible instead of smeared across alt accounts nobody can link.

Fourth, sub-profiles that argue with each other are not puppetry; they are the oldest honest format in writing. Dialogues, debates, steelmanning, rubber-ducking: thinking in voices is how humans reason. A maintainer publicly working through a tradeoff with their user self is performing deliberation, and deliberation performed in public is a gift to everyone facing the same tradeoff. Spectators are not deceived as long as the parent link is visible. Transparency of structure preserves authenticity of content. The puppetry critique only bites if the strings are hidden. Ours are labeled.

Finally, recursive profiles are d5's thesis in miniature: many surfaces, one app, everything connected. If segments can nest and stores can nest, selves can nest too. The platform that contains itself can certainly contain multitudes.

## Plan in 4 Phases

### Phase 1: Ship facets without loops

First, build sub-profiles in the safe configuration: each account can create named facets with their own bios, posts, and follow lists, all visibly linked to the parent. Cross-facet following is allowed, but self-edges are excluded from all counts, rankings, and recommendations from day one. Write the accountability policy in plain words: humans answer, facets express. Ship deduplicated notifications that collapse self-echoes into one line. Concrete deliverable: working facets with honest metrics and a readable policy.

### Phase 2: Open the loops deliberately

Next, allow the full recursion: facets following parents, parents featuring facets, facets following sibling facets. Build the loop-aware notification engine that delivers every genuine human signal exactly once while summarizing self-activity separately. Add the identity explorer: a visual graph showing a willing user's facet structure, for the curious and the confused. Run the first deliberation showcase: a maintainer thinking aloud across two facets about a real decision. Concrete deliverable: loops that humans enjoy and machines count correctly.

### Phase 3: Socialize the multitudes

Then, teach the community the etiquette. Provide facet templates for common splits: work and play, maintainer and user, public and cozy. Add per-facet follow and mute so audiences self-sort by interest. Let communities set facet norms: this game group welcomes game selves, main selves stay home. Celebrate great multi-voice threads the way the platform celebrates great posts. Concrete deliverable: a culture where facets are normal, labeled, and loved.

### Phase 4: Keep the person whole

Finally, guard against fragmentation. The parent profile remains the durable identity: account recovery, accountability, and the whole-person view live there. Add the annual identity review: a private nudge showing each user their facet map and asking what still fits. Archive dead facets with dignity, preserving their posts under the parent. Publish the identity health metrics: facets per user, cross-facet discovery rates, moderation load by facet type. Concrete deliverable: a system where multitudes flourish and persons endure.

## Risks and Honest Downsides

Impersonation and deception scale with selves. More profiles per human means more surface for social engineering: a fake "maintainer self" of a trusted user could scam newcomers before anyone checks the parent link. Defenses must be structural: verified parent links, prominent facet labeling, and friction on creating facets with authoritative-sounding names. Some scams will still happen. Incident response must treat facet fraud as seriously as account takeover.

Harassment gains new vectors. Blocklists must decide what blocking a facet means for its siblings and parent, and every choice will be wrong for someone. The sane default: blocking a human blocks all their facets from the blocker's view, with optional finer control. Document it plainly. Evasion via new facets is sockpuppeting and must be enforced as such, which requires linking facets to humans internally even when the link is private.

Complexity taxes everyone. Newcomers must learn facets, loops, per-facet follows, and the accountability policy before the system makes sense. Onboarding must stage the concepts: one profile first, facets later, loops last. If the learning curve filters out casual users, the feature fails no matter how much power users adore it. Simplicity for the many, multitudes for the wanting.

Finally, the metrics surgery must be perfect. One ranking that counts self-edges and the leaderboards fill with users loving themselves at scale. Audit every counter, every recommendation input, every trending formula for self-edge leakage before launch and after every change. The rule is one sentence; its enforcement is forever.

## What Success Looks Like

Success is a user introducing themselves as "mostly my game self here, essays on my main" and everyone understanding. Success is a deliberation thread across two facets cited as the clearest reasoning the community has seen on a hard call. Success is context collapse complaints dropping because audiences self-sorted into facets. Success is a moderator resolving a facet incident in minutes because the parent link made accountability obvious. And success is the quiet dignity of the annual identity review, where a user archives a facet they outgrew and thanks it in a post. One human, many rooms, all doors labeled. The profile contains multitudes, and the multitudes behave.
