# Idea 01: The Corrupt Feed

## TLDR

Every post in d5 slowly rots. Text scrambles letter by letter, images gain
scanlines and block artifacts, videos stutter and drop frames, until after
thirty days a post is pure static. The only way to keep something alive is
for other humans to touch it: every genuine re-share, reply, or save repairs
a little of the damage. The Corrupt Feed turns the timeline into a living
thing with memory physics. Important things survive because people carry
them. Everything else dissolves into beautiful noise. It is a social network
with planned decay instead of planned infinity, and it makes remembering a
verb again.

## Why This Is Insane

Every platform on earth promises you permanence. Your photos are safe
forever. Your thoughts are preserved. Your timeline is a museum of you. The
Corrupt Feed walks into that promise and sets it on fire. It tells users,
on day one, that everything they post is already dying. The product
pitch is literally loss. Marketing teams would resign. Investors would
ask if the decay can be toggled off, and the answer is no, the decay is
the product.

It is also insane technically on purpose. We would be building a rendering
pipeline whose job is to destroy content deterministically: seeded decay
functions per post, artifact overlays computed from post age and neglect,
a repair economy tied to interaction events. Normally you build caches to
keep content fast and intact. Here you build a beautiful controlled rot
and then let human attention act as the preservative. Nobody builds the
opposite of a CDN. We would.

And it is insane socially. People have real grief about deleted photos and
dead accounts. Deliberately rotting posts looks, at first glance, like
cruelty as a feature. The first hundred user tests will produce quotes
like "I hate watching my post die" and "this stresses me out." That is the
honest reaction. The insane bet is that the two-hundredth test produces
"I saved my friend's post about her dad and I have never cared about a
like button in my life."

## Justification

Start with the problem nobody admits: infinite feeds are cemeteries. The
average social profile is ninety-nine percent content nobody will ever
look at again, kept alive by default, searchable forever, quietly shaping
ad profiles and background checks and anxiety. Permanence was never a
user need. It was a storage business model wearing a nostalgia costume.
The Corrupt Feed calls that out and offers the opposite: a feed that
forgets the way humans forget, keeping what gets retold and releasing
the rest.

There is real precedent. Stories that expire trained two billion people
to accept ephemeral content. Oral cultures kept epics alive for
thousands of years with no servers at all, purely through retelling.
The repair mechanic is just oral tradition with a progress bar. When
a post survives six months of rot because strangers kept passing it
along, that survival means something no like count ever meant. It is
proof of being carried.

For d5 specifically this is a perfect fit. d5 is a merged organism of
old experiments, half-finished tools, dead side projects given a second
life. A feed where old things visibly decay unless the community keeps
them warm is thematically on-brand: d5 already believes nothing should
be deleted but everything should earn its place. The Corrupt Feed is
how a super-app remembers without becoming a hoarder house.

The business case is sneakily strong. Storage costs fall because
neglected content can be aggressively downsampled as it rots; a fully
corrupted post is a few bytes of seed plus static. Engagement quality
rises because repair actions are scarce and meaningful. And the visual
signature, a timeline visibly alive with half-rotted gorgeous glitch
artifacts, is the most distinctive feed aesthetic since the reverse
chronological timeline itself. People screenshot beautiful decay. That
is free marketing with a texture nobody else has.

Finally, there is an honesty argument. Platforms already decay your
content: they compress it, crop it, bury it under algorithmic ranking,
and show it to nobody. The Corrupt Feed just makes the decay visible
and gives you a way to fight it. It replaces silent algorithmic death
with loud communal life support. That is more respectful, not less.

## Plan

### Phase 1: Rot engine prototype

Build the deterministic decay renderer as a standalone segment first.
Write the seed function that maps a post id plus age to a corruption
level from zero to one hundred. Implement text corruption as progressive
character substitution using homoglyphs and block characters, weighted
toward the middle of words so posts stay partly readable longer. Build
image decay with canvas filters: scanlines, channel shift, JPEG block
quantization that deepens with age. Add video decay as frame dropping
plus audio bitcrush on the client. All decay must be a pure function
of post data plus time, so any client renders the same rot with no
server round trip. Ship it as a demo page where you can drag a time
slider and watch a sample post die. Get the aesthetics right before
anything else: the rot has to be gorgeous or the whole idea fails.

### Phase 2: Repair economy and feed integration

Wire decay into a real feed surface inside d5. Define the repair rules:
a reply heals more than a re-share, a re-share heals more than a save,
and each account can only repair the same post once per week so nobody
can preserve their own posts alone. Show repair state honestly in the
interface: a small integrity meter on every post, a visible pulse when
someone repairs it, a public list of a post's keepers. Add the death
state: at one hundred percent corruption a post becomes a static card
that keeps its timestamp, author, and keeper list but loses its content.
Build the moderation carve-outs now: the author's own archive view
always shows full content, and posts flagged as important documents
can be pinned to a no-rot collection with a visible pin badge.

### Phase 3: Keeper culture and rituals

Build the social layer that makes repair meaningful. Ship keeper
milestones: when you have helped keep ten posts alive you get a
visible mark on your profile, not a badge but a small living glyph
that itself decays if you stop keeping. Add deathwatch parties:
authors can hold a public goodbye for a post about to die, where
attendees can either let it go or mass-repair it back to life in
one last surge. Build the necropolis view: a beautiful gallery of
fully corrupted posts showing only their static, timestamps, and
keeper lists, sortable by how long they survived. Add yearly
remembrance surfaces: on the anniversary of a post's death, its
keepers get a quiet note. This phase is all about making loss feel
witnessed instead of accidental.

### Phase 4: Rot as platform physics

Extend decay beyond the feed into the whole super-app. Let mini-apps
opt into rot for their own content types with tunable half-lives:
fast rot for memes, slow rot for essays. Open the repair events as
an activity stream other segments can build on, so a music segment
could let you spend repairs to keep a track on the charts. Add
export: before a post dies, anyone can mint a permanent copy to
their own archive, clearly marked as salvaged, so nothing is ever
truly unrecoverable if someone cared enough to carry it. Finally,
publish the decay spec so other apps can implement compatible rot,
and let d5 users repair posts across federated instances. d5 becomes
the place that taught the internet how to forget on purpose.

## Risks and Honest Downsides

The biggest risk is real emotional harm. People store grief, medical
journeys, dead relatives on social platforms. Watching that content
visibly rot could feel like losing the person twice. The archive
carve-out and no-rot pins mitigate this but do not erase it: some
users will still feel pressured to perform maintenance on memories.
We must be honest that this product asks emotional labor of its
users, and some will reasonably refuse to pay it.

There is a harassment vector too. Coordinated groups could refuse to
repair a victim's posts, or mass-repair awful content to keep hate
alive. Decay does not distinguish good from bad; it only measures
attention. The repair economy needs abuse rules from day one: repairs
from fresh accounts count less, brigaded repairs can be frozen by
moderators, and hateful content still gets removed the normal way
regardless of its integrity score.

Accessibility is a genuine concern. Corrupted text is by design hard
to read, which punishes low-vision users and screen readers first.
The fix is a clean-reading mode that shows uncorrupted content to
assistive tech and to anyone who toggles it, but that toggle is a
philosophical compromise: the rot must be the default experience or
it means nothing, yet the accessible path must be one tap away or
we are exclusionary. Both things are true and the tension never
fully resolves.

Finally, creators who make a living from evergreen content will hate
this. A tutorial that rots in thirty days is a broken promise to
everyone who bookmarked it. The honest answer is that the Corrupt
Feed is not for evergreen reference material, and d5 should say so
loudly while offering pinned no-rot collections for exactly that
use case. If we pretend rot fits everything, we lose trust.

## What Success Looks Like

Success is a feed that feels alive in a way no other feed does. You
open d5 and see posts at every stage of decay: crisp new ones,
half-rotted ones with gorgeous artifacts, ancient ones kept alive
for years by hundreds of keepers wearing their survival like scars.
The necropolis becomes a beloved place, quoted and visited, proof
that the community witnesses loss instead of hiding it. Screenshot
culture explodes because half-corrupted posts are unintentional art.

The numbers version: repair actions per user exceed likes per user
within a year, because repairs mean something. Median post lifespan
stabilizes around three weeks while a long tail of beloved posts
survives for years. Storage costs per active user drop measurably
as neglected content downsamples itself. And the phrase people use
for the product is never "the app where posts expire" but "the app
where people keep things alive." The day a user says "my friends
kept my post alive," unprompted, in a user interview, the idea has
won. The rot was never the point. The keeping was.
