# Idea 02: Dead Pixel Radio

## TLDR

A pirate radio station that lives inside d5 and broadcasts only lo-fi,
broken, and weird audio: bitcrushed mixes, numbers-station style
readouts of feed statistics, text-to-speech readings of rotting posts,
modem handshake music, and live user call-ins over the worst audio
codec we can legally stream. It runs twenty-four seven from whoever's
browser is currently hosting it, the stream visibly degrades when
nobody listens, and taking over the DJ slot requires solving a small
act of tech abuse like tuning a fake antenna or splicing a tape loop.
Dead Pixel Radio is the sound of the underground inside the super-app.

## Why This Is Insane

Pirate radio is illegal in most of the world for real physical reasons:
spectrum is scarce and regulated. Building a fake pirate station inside
an app keeps the romance while dodging the law, which sounds cute until
you realize what we are actually proposing: a feature whose entire
brand is loving bad audio. Every audio team on earth fights for higher
bitrates, lossless tiers, spatial audio. We would ship a stream that
proudly sounds like a cassette found in a flooded basement and call
the flagship show "Buffering." Stakeholders will ask why the radio
sounds broken. The answer, that broken is the genre, will not satisfy
them the first five times.

It is insane operationally too. A twenty-four seven stream normally
needs servers, licensing, and a content team. We propose running it
peer to peer from listeners' browsers, with programming generated
partly by robots reading the feed aloud and partly by whoever grabs
the mic. No program director. No schedule guarantees. Sometimes the
station will just be static for an hour because the host's laptop went
to sleep. Any normal product review would call that a bug. Here it is
a show called "Sleep Mode" and it has fans.

And the DJ initiation rites are deliberately hostile to onboarding
metrics. Modern apps remove every millisecond of friction. We would
add friction shaped like a 1987 boombox: tune the antenna, splice the
loop, prove you can handle the equipment. Growth teams measure
drop-off at each step. Our funnel is designed to make most people
leave and the remaining ten weirdos feel like they earned something.
That is anti-growth as liturgy.

## Justification

Start with the hole in the market: all in-app audio is either
podcasts, which are just radio with homework, or social audio rooms,
which died because listening to strangers talk is mostly boring. There
is no mainstream product that treats audio as texture, as place, as
vibe. Lo-fi hip hop streams proved hundreds of thousands of people
will leave a deliberately degraded stream running all day. Night drives
and rain sounds and mall ambience channels prove people want audio
that feels like somewhere. Dead Pixel Radio is that desire with a
transmitter and a call sign.

The generated programming is the clever part. d5 already has a feed,
stats, posts, user actions. A text-to-speech voice reading the
day's most repaired posts over a bed of tape hiss is content that
writes itself. Feed statistics read like a numbers station ("the
corrupt feed. integrity forty-one. keepers nine.") turn boring
metrics into art. When the robots run out of material, the static
fills in honestly. The marginal cost of twenty-four seven programming
is near zero, which is the only budget a pirate station has ever had.

For d5 the strategic fit is the underground floor of the super-app.
Every super-app needs a weird basement level where the strange kids
hang out, because that is where culture actually gets made. The main
feed is the plaza. Dead Pixel Radio is the basement with the dodgy
wiring. It gives d5 a sound, literally: a stream people can leave
on, link to, fall asleep inside. And the DJ rites create the exact
kind of committed core user every platform dreams of, filtered not
by ad targeting but by willingness to tune a fake antenna.

There is also a licensing elegance. By leaning into generated speech,
user call-ins, and original lo-fi production, the station mostly
sidesteps music rights entirely. When users do play their own music
in a DJ slot, it is their upload, their responsibility, same as any
user post. Pirate radio without the piracy liability: all signal,
no lawsuit.

## Plan

### Phase 1: Static and speech prototype

Build the stream pipeline first with no users. Set up the audio chain
in the browser: a script that pulls feed highlights, stats, and sample
posts, renders them through a speech synthesizer, and mixes them over
generated beds of hiss, hum, and wow-and-flutter tape wobble. Add the
degradation engine: a bitcrusher and drop-out simulator whose intensity
is driven by listener count, so silence on the line audibly worsens
the signal. Ship a single always-on demo channel with a fake frequency
like 88.8 and a now-playing card showing the current segment. Listen
to it for a week internally. If the team does not develop favorite
weird moments, the mix is wrong.

### Phase 2: Live hosting and the DJ rite

Replace the demo source with peer hosted audio. Implement host
handoff: the longest-listening willing browser becomes the relay
source, with automatic failover to the next host when one drops, and
honest static during gaps. Build the DJ slot system: one live slot
per hour, claimed by completing the antenna-tuning mini game, which
is a real interactive tuning dial with sweet spots and noise. The DJ
gets a simple two-channel mixer: mic plus one audio file or one
generated bed. Add call-ins: listeners can request the line, the DJ
sees a blinking fake phone, and the call is just a low-bitrate voice
connection with the station's degradation applied. Keep everything
in-browser with no new servers beyond what d5 already runs.

### Phase 3: Shows, lore, and station identity

Give the station a memory. Build the program log: every segment that
airs gets a timestamped entry, so the station accumulates a weird
history users can browse and quote. Add recurring generated shows
with names and slots: the midnight numbers readout, the Sunday repair
sermon reading the week's most-kept posts, the hourly signal report.
Let human DJs name their slots and build followings, with simple
all-time stats like hours on air and peak listeners. Create station
merch inside d5: profile badges for night owls who listen after
midnight, a call-sign generator, printable fake stickers. Seed lore
honestly: the station gets a fictional transmitter location, a
history of being "shut down" and coming back, all clearly playful.
A pirate station without mythology is just a playlist.

### Phase 4: The bandFM dial

Expand one station into a spectrum. Open the dial: any group in d5
can start its own micro-station on a fake frequency, inheriting the
whole pipeline of generated beds, degradation, and DJ rites. Build
the tuner interface: a real FM-style dial you drag across static,
with stations fading in and out by signal strength instead of a
clean list. Add simulcast events where all stations carry the same
emergency broadcast, used for d5 announcements and pure theater.
Open the audio API so other segments can pipe sound into the radio
world: game soundtracks, notification choirs, the microwave chat
dinner bell. d5 stops being an app with a radio feature and becomes
a place with airwaves.

## Risks and Honest Downsides

The obvious risk is that it is unlistenable. Bitcrushed speech over
tape hiss is a narrow taste, and most users will tune in once, decide
it sounds broken, and never return. That is expected and survivable
if the core audience is real, but it means the radio will never be a
broad acquisition channel. It is a retention basement for weirdos,
and it must be staffed and measured like one, not like a flagship.

Moderation of live audio is genuinely hard. A DJ saying slurs on a
live slot reaches listeners before any report lands. The mitigations
are real but imperfect: slots are short, DJs must pass the rite which
creates account history, live slots can be cut by any moderator
instantly, and everything is recorded for review. But the honest truth
is that live audio always carries this risk, and the peer-hosted
design makes instant takedown slightly slower. The station needs
clear rules and fast human mods from day one.

There is also a resource problem. Peer hosting means someone's
browser is doing real work: encoding, relaying, mixing. On old
phones that means heat and battery drain. The design must cap host
duties, rotate hosts aggressively, and never host from a device
without explicit opt-in. If users discover the radio ate their
battery, the betrayal will stick to the whole app.

Finally, the fake-illegal branding needs care. Calling it pirate
radio is fun until a real regulator, journalist, or school
administrator takes it literally. The fiction must be obviously a
fiction: no real frequencies claimed, no interference with anything,
clear playful framing. The underground aesthetic cannot leak into
actual deception about what the thing is.

## What Success Looks Like

Success is a station people leave on. The metric that matters is
median listen duration per session: if people tune in for hours
while working, sleeping, or drawing, the radio is a place, not a
feature. Success is DJs with regulars, callers with catchphrases,
a program log full of 3am moments people still talk about. Success
is the numbers readout becoming d5's most quoted weird artifact,
pasted into chats like weather reports from another dimension.

The numbers version: a thousand true listeners beats a million
samplers, so measure weekly regulars and DJ slot fill rate, not
downloads. Success is every DJ slot claimed within minutes, a
waiting list for the midnight hour, and user-run micro-stations
numbering in the hundreds within a year of the dial opening. And
the cultural tell: when d5 users greet each other with the station's
sign-off phrase without thinking about it, Dead Pixel Radio has
become the sound of the place. Static, speech, and somebody's
3am mixtape bleeding through the noise. That is the win.
