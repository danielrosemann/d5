# Idea 11: Bitrot Archive

## TLDR

Files uploaded to d5 physically decay unless the community keeps
re-seeding them: photos lose pixels from the edges inward, songs
develop dropouts, documents shed letters. Every file shows a
health bar and a list of its seeders. Anyone can spend a little
bandwidth to re-seed a file they love, healing it back toward
whole. Abandoned files do not get deleted, they mummify into
beautiful husks that show what was lost and who let it go. The
Bitrot Archive makes storage a commons with visible upkeep. The
cloud is not free and infinite. It is a garden, and gardens need
gardeners.

## Why This Is Insane

Cloud storage companies sell exactly one promise: upload once,
keep forever, never think about it again. This idea looks at that
promise and calls it a lie worth fixing with extra work for the
user. Asking users to maintain files with bandwidth chores is the
opposite of a century of progress in convenience. Product teams
will point out, correctly, that every chore added to software
loses users. The insane bet is that visible upkeep creates more
attachment than invisible permanence ever did.

It is insane as infrastructure. Storage systems are designed to
prevent bitrot with checksums, replication, and repair. We would
build a storage system that simulates bitrot on top of healthy
replicas: the bytes are safe, but the presentation decays. That
is a lying layer between the user and the truth, maintained at
real engineering cost, to teach a lesson about impermanence.
Infrastructure teams build to hide failure. We would build to
perform it.

And the mummies are emotionally loaded. A mummified file, a husk
showing what was lost and naming who failed to seed it, is a
guilt object. "Nobody loved this photo enough" is a harsh thing
for software to say about someone's memories. The insane bet is
that guilt, handled with beauty and ceremony, converts into care
instead of resentment. That is a bet on the best version of
human nature, placed with other people's photos as the stake.

## Justification

Start with the economics nobody talks about. Storage feels free
because platforms eat the cost to harvest the data. But the real
bill arrives as ads, surveillance, enshittification, and sudden
"your account is full" ransom notes. The Bitrot Archive proposes
an honest trade: storage costs upkeep, upkeep is visible, and the
community pays it together for the files that matter. That is
how libraries, archives, and seed banks actually work. The cloud
pretended otherwise for twenty years and produced mountains of
forgotten uploads nobody would pay a cent to keep.

The seeder mechanic is proven technology wearing a costume.
BitTorrent kept files alive for decades with no company at all,
purely through mutual self-interest plus a little altruism.
Re-seeding in d5 is the same idea with a health bar and a thank-
you note. The bandwidth cost per user is trivial: a few
megabytes a month keeps the commons green. And the social proof
is built in: a file with a hundred seeders is obviously loved,
which is a better signal than any view count. Bitrot turns
passive hoarding into active stewardship.

For d5 the archive is the preservation promise with teeth. d5
says nothing gets deleted. The Bitrot Archive adds: but nothing
gets kept for free either. That keeps the promise sustainable as
the merged organism grows. It also gives dead segments a second
economy: old project files survive if anyone still seeds them,
and mummify with honor if not. The archive becomes a visible map
of what the community actually values, drawn in health bars. No
survey, no vote, just bandwidth.

The mummies deserve a defense. A husk that shows what was lost
is more respectful than silent deletion and more honest than
infinite retention. It says: this existed, it mattered to
someone once, and now it rests. Museums do this with fragments.
Archaeology is built on it. Digital culture needs its own ruin
aesthetic, and the mummy wall, rows of beautiful husks with
their seeder histories, could be the most moving room in d5.

## Plan

### Phase 1: Health bars and simulated decay

Build the decay presentation on healthy storage first. Implement
file health from zero to one hundred, draining slowly over
months without seeding. Create the decay renderers: images lose
edge pixels inward with dithered corruption, audio gains
dropouts and wow, text sheds characters from the least-read
passages first. Add the seeder button: one tap spends a small
bandwidth allocation to heal a file, with the seeder's name
added to its public list. Ship it on a single uploads surface
with clear explanations. If users do not seed at least one file
in the first week, the loop is broken.

### Phase 2: Mummies, gardens, and upkeep rituals

Give decay its full culture. Build the mummy state: at zero
health a file becomes a husk showing its thumbnail ghost, its
history, and its last seeders, restorable by a seeding surge.
Add garden views: users can browse their files by health and
tend the sick ones, groups get shared gardens with collective
health scores. Implement seeding budgets: everyone gets generous
free upkeep bandwidth monthly, visibly metered so the cost stays
honest. Launch tending circles: scheduled group sessions where
members heal each other's files together. First mummy should be
mourned publicly and beautifully, setting the tone.

### Phase 3: Commons economics and seed culture

Make stewardship a real economy. Launch seed markets: users can
pledge upkeep bandwidth to files they love, creators can request
seeding for important works, and the most-seeded files earn
featured preservation status. Build the conservators: a trained
volunteer corps with tools to triage sick files, contact absent
owners, and nominate works for permanent endowment. Add the
endowment fund: files of historic value can be endowed with
perpetual upkeep paid from a transparent pool, decided by member
vote. Create preservation festivals: seasonal events where the
community picks endangered files and heals them together. Publish
the state of the archive report yearly: healed, mummified, and
endowed.

### Phase 4: The honest cloud

Export the model beyond d5. Open the seeder protocol: other apps
can register files in the commons and inherit health bars,
mummies, and gardens. Build the personal archive tier: users who
want guaranteed permanence can pay real money for endowed
storage, priced honestly per gigabyte per decade, no surveillance
subsidy. Partner with real archives and libraries to cross-seed
public domain works. Write the honest cloud manifesto: storage
costs upkeep, upkeep should be visible, and users deserve the
choice between commons care and paid permanence. End state: d5
proves the cloud can tell the truth about costs and survive.

## Risks and Honest Downsides

The cruelty risk leads. Telling someone their dead mother's photo
is rotting because nobody seeded it is a brutal message no matter
how beautiful the husk. Grief plus guilt plus an app notification
is a dangerous cocktail. Mitigations must be strong: generous
default decay timelines measured in years not weeks, no push
notifications about decay ever, private tending reminders only,
and free endowment on request for memorial content. The archive
must feel like a garden, never like a ransom note. One viral
story about a mummified baby photo ends the project.

There is a popularity-contest problem. Beloved creators get
seeded, unknown users mummify. The commons reproduces the same
inequality as every engagement system, now with moral weight:
your files died because you are unpopular. The defenses are the
endowment fund, conservator triage that prioritizes the
unseeded, and baseline decay so slow that ordinary personal files
survive years on the owner's seeding alone. The archive must
protect the obscure, not just celebrate the loved.

Gaming and extortion will appear. Seed-for-seed rings, seeding
bots, threats to let rivals' files rot, paid seeding services.
Some of this is harmless play, some is fraud. Rate limits, bot
detection, and the slow decay timeline blunt most attacks: when
healing takes months to matter, farming it is boring. But
extortion over memorial files is a genuine nightmare scenario
needing instant human response. Plan for it explicitly with a
rapid-endowment emergency path.

Finally, the lying-layer problem. Simulating decay on healthy
replicas means the app shows files as damaged that are actually
fine. That is deception in service of a lesson, and some users
will rightly call it manipulation. The honest fix is radical
transparency: the archive page explains exactly how it works,
health is labeled as community upkeep status rather than file
damage, and one tap always reveals the pristine original to the
owner. The decay must be legible as ritual, never mistaken for
reality.

## What Success Looks Like

Success is a commons that holds. Health bars mostly green,
gardens tended, mummy walls small and honored rather than vast
and tragic. Tending circles with regulars. Conservators proud of
their work. An endowment fund growing steadily. The state of the
archive report read like a community letter, not a status page.

The numbers version: median file health above eighty, owner
seeding covering personal files for years, mummy rate under five
percent of eligible files. Success is the endowment fund paying
for real permanence for historic works. Success is storage costs
per user staying flat as uploads grow, because the commons
selects for what matters. And the cultural tell: when users say
"my garden" about their files, when seeding someone's photos is
a normal act of friendship, when the mummy wall makes visitors
quiet in the good way, the Bitrot Archive has won. The cloud is
a garden. These are its gardeners.
