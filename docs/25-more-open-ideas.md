# d5 — 25 more open ideas nobody else can build

This follows the 12 ideas in `vision.md`. These 25 are new. None of them
needs a new project imported first. Every one is built only from pieces d5
already has: 140 segments in the catalog, 57 native tools, the shared `d5:`
store, the feed shell, the trip content, the Minecraft tool rewrites, and
`d5lang`. That is the rule for this list. If another app could build the
idea from scratch just as easily, it does not belong here.

Each idea says what it is, how it works in plain words, why only d5 can do
it, and the smallest first version worth building. The first version is
always the whole idea at small scale, never a placeholder.

## How to read this list

The ideas are grouped by the piece of d5 they grow out of. The groups are
cross-tool collisions, the catalog as a game board, preservation turned
playful, the shell itself becoming alive, and `d5lang` as the glue. An
idea that sounds like a joke is still written to be buildable. Most of
them need no server, because the current shell is single-device by design
and every tool already reads and writes the same `d5:` keys.

## Cross-tool collisions

### 1. Segment Fusion Lab

Pick any two segments and the app builds a small hybrid from their tool
forms. Snake plus Tokyo Metro Pricing becomes a snake that grows by
collecting stations in price order. Splitwise plus Hangman becomes a game
where a wrong letter adds a cent to your debt. The lab reads the two tool
ids, loads both tools into one page, and shares one score. Only d5 can do
this because only d5 has all of these unrelated tools already rewritten
to run side by side in one shell with one store. First version: three
hand-picked fusions — Snake × Tokyo, Hangman × Splitwise, 2048 × Catalog
(see idea 9) — picked from a fusion menu, each one a real playable page.

### 2. Debt Duels

When a Splitwise balance is settled, the two people can choose to duel
instead of paying. Winner picks Snake, Pong, or Guess the Number. The
loser pays the original amount plus a small duel tax that goes into the
cross-tool pot. The duel result is written back into Splitwise as the
settlement note, so the boring tool keeps a record of the fun one. Other
apps keep finance and games in different products, so the debt can never
walk into the arcade. First version: settle-up screen gains a "Duel
instead" button that opens Pong with the amount shown as the stakes.

### 3. Plugin Parliament

The 21 Minecraft server tools stop being separate pages and become
members of one parliament. Each tool proposes one server rule — AntiCheat
proposes a kick threshold, Autosaver proposes a save interval, Horden
proposes a wave size — and the other tools vote by their own logic. The
player is speaker of the house and breaks ties. Passed rules change how
the other Minecraft tools behave for a week. Nobody else has 21 server
plugins already rewritten as browser tools that can be wired to vote.
First version: a parliament page listing one live rule per tool, a vote
button per rule, and the passed rules shown on the Minecraft home page.

### 4. Fraction Kitchen

Klasse Bruch becomes a cooking game. Recipes are fractions: two thirds
of a cup, one quarter of a spoon. The player scales a recipe up or down
for a chosen number of guests, and the old gcd reduction logic checks
every answer. A wrong reduction burns the dish in a small animation.
Cooking apps do not own a fraction trainer, and school apps do not own a
kitchen. d5 owns both because it ported the school tool faithfully.
First version: five recipes, guest counts from 1 to 8, score kept in the
shared store so the Tamagotchi can be fed a finished dish (idea 15).

### 5. Dice Oracle

Once a day the Dice tool rolls for you and picks your tool of the day.
Finish one real task in that tool — clear a ToDo item, log a kilometre,
take a quiz question — and the oracle marks the day kept. Miss the day
and the die loses a face, so tomorrow the choice is worse. The fun is
that the oracle can land on any of the 57 tools, including the strange
ones nobody opens. A dice app alone cannot send you into a metro price
calculator it does not have. First version: one roll per calendar day,
one kept-or-missed mark per day, a 30-day strip on the Profile page.

### 6. Stream Your Own App

Stream Studio gains an auto-clip button. When you beat a high score, win
a duel, or pass a parliament rule, the app saves a short text clip of what
just happened into your channel: what tool, what score, what changed.
Your stream is literally a stream of you using the rest of the app. A
streaming clone on its own can only stream itself. This one streams an
entire super-app because it lives inside it. First version: clips are
created from Games and McGames results only, listed in Stream Studio
with the tool name, the result, and a link back to that tool.

## The catalog as a game board

### 7. The 57-Tool Toolathlon

One run, all 57 tools, in catalog order. Each tool asks for one tiny real
action: solve one calculation, guess one number, place one 2048 move,
answer one CCNA question, write one guestbook line. The run times you and
keeps one total score. Finishing the whole board earns a place on a
local champions list. This is a marathon only a super-app can host,
because the track is the app itself. First version: a Toolathlon page
that walks the existing tool list, shows done and open tools, and stores
the run so it can be paused and resumed across days.

### 8. Anti-Feed

The home feed normally shows what is new. Anti-Feed shows what you have
never touched: the segment you never opened, the tool you never ran, the
category with zero visits. Every card is an invitation, and opening it
removes it forever, so the feed slowly empties as you explore. When it
is empty, you have seen the whole ecosystem once. A normal feed fights
for attention forever. This one is designed to be finished, and only an
app with a fixed catalog of 140 things can be finished. First version:
an Explore view that lists never-opened segments first, using the
existing favorites and recents keys plus one new visited key per slug.

### 9. 2048: Segments Edition

The 2048 board fills with segment tiles instead of numbers. Two `games`
tiles merge into one rarer category tile, two category tiles merge into
a year tile from the git history, and the winning tile is the segment
with the oldest preserved commit. The board quietly teaches the shape of
the whole repo while you play. A stock 2048 clone has nothing to merge.
First version: tiles carry category names and colors from the catalog,
the win tile names the oldest segment, and the score saves as usual.

### 10. Catalog Weather

`check.py` already knows the health of the ecosystem: orphans, dead
embeds, stale references. Catalog Weather turns that report into a
forecast on the More page. All green is sunshine. A dead embed is rain
over one category. A stale reference is fog. The weather links each
symbol to the exact segment that caused it, so a fun picture is also a
work list. Only a repo that checks itself can forecast itself. First
version: one weather card built from a small health summary file that
lists per-category counts of embedded, ported, and source-only segments.

### 11. Error Museum

Every segment that cannot run in the browser already states its reason
through `sourceWhy()`. The Error Museum collects those reasons as
exhibits: the Flutter room, the Discord bot room, the empty-source room.
Visiting every exhibit earns a museum badge on the Profile, and each
exhibit links to the preserved source. Other apps hide their gaps. d5
preserved everything, including the gaps, so it can hang them on a wall.
First version: a museum page grouped by the existing source-only reasons,
with a visited tick stored per segment slug.

### 12. Hangman from the Repo

Hangman draws its words only from this repo: segment names, tool ids,
category names, and words from the trip content in both languages. A
solved word shows a card about where the word lives — which segment,
which tool, which trip tab. The game becomes a guided tour that never
calls itself one. A hangman clone has a word list. This one has a whole
codebase as its word list. First version: words come from the catalog
names only, and the solved card links to the segment page.

### 13. Segment Sorting Puzzle

The Sortier-Planer normally writes move scripts for user files. Turn it
inward: the catalog itself becomes the puzzle. The player is shown a
shuffled shelf of segments and must file each one into its right
category against the clock. The app already knows the true answer for
all 140, so scoring is exact. It is a quiz about the repo, built from
the repo's own sorter. First version: rounds of 12 segments, the 12 real
categories as targets, and a best-time score in the shared store.

## Preservation turned playful

### 14. Ghost Guestbook

The Guestbook gains ghosts. Between real entries, old README first lines
from preserved segments appear as signed ghost posts, dated by their
original commit date. Replying to a ghost unlocks its segment card. The
guestbook becomes a place where the repo's past talks back, using words
its authors actually wrote years ago. A fresh guestbook has no past to
haunt it. First version: ghosts are picked from segment READMEs already
fetched for segment pages, shown with the segment name and a link.

### 15. Tamagotchi Family Tree

Every Tamagotchi that dies or is reset is not deleted. It joins a family
tree on the Profile page with its name, lifespan, and cause of death.
New pets inherit one trait from a parent — a color, a favorite food from
the Fraction Kitchen, a fear of one game. Over months the tree becomes
a small history of your care. Normal pet games throw the dead away.
d5's first principle is to preserve everything, pets included. First
version: on reset, save the old pet's record to a list key, and draw the
tree as a simple list of generations with the inherited trait shown.

### 16. Time-Capsule Notes

NoteNest notes can be sealed with a condition instead of a password: open
after a date, open after a Snake score, open after the trip checklist is
done. The note stays encrypted with the existing AES-GCM code, and the
condition is checked against the shared store before decrypting. A notes
app alone can only wait for a date. This one can wait for your whole app
life. First version: two conditions only — a date and one chosen tool
score — picked when the note is created.

### 17. Save-File Postcards

Any `#/go/<code>` short link can carry more than a URL. A postcard link
carries a small frozen picture of your app: your Toolathlon progress,
your pet's name, your museum count, your duel record. Opening it shows
that picture as a pretty card, even on a fresh device. The link
shortener stops being a utility and becomes the app's way of sending
postcards of itself. First version: postcards hold five chosen numbers
from the shared store, encoded in the link, rendered as a card page.

### 18. Trip Inside the App

Trip to the Makers already has sights, food, videos, and a checklist in
two languages. In this version the trip visits segments. Each real trip
stop is paired with a segment made in the same spirit — a game stop, a
food stop tied to the Fraction Kitchen, a making stop tied to a build
tool. Checking off a real sight unlocks its paired segment's card in the
trip page. Travel content and app content finish each other. First
version: pair the existing trip checklist entries with one segment slug
each, stored beside the trip data, shown as a second line per stop.

### 19. Diff Poetry

When you follow segments (vision idea 7), long diffs are hard to read.
Diff Poetry picks the three most changed lines from a segment's latest
saved README or source view and lays them out as a short poem card in
the feed, with the segment name as the title. It is not a joke view. It
is the fastest honest way to feel that an old project changed. Only an
app that treats its own history as a feed has poems to print. First
version: poem cards are built from README first lines of three random
segments per day, so no git access is needed in the browser.

## The shell itself becomes alive

### 20. OS Picker Shell Skins

OS Picker stops being a one-off game page. Picking an OS there re-skins
the whole shell: window borders, boot sound made from the Audio
Visualizer, desktop-style segment icons, the works. The skin lasts until
you pick another, and the Profile remembers every OS you have ever run.
A theme setting changes colors. This changes the app's pretend computer,
because the app happens to own an OS picker, a visualizer, and 140
things to put on a desktop. First version: two skins, classic and one
retro skin, switching only CSS classes already scoped per page.

### 21. Audio-Driven Shell

The Audio Visualizer normally draws bars for sound. In this mode it
drives the shell quietly in the background: the right rail breathes with
your music, trending bars pulse in time, and a loud chorus makes the
feed cards lift by a pixel or two. It can be turned off in one click and
never blocks reading. Only an app that already ships a visualizer inside
its social shell can let music move the furniture. First version: one
toggle on the visualizer page that mirrors its bar heights into a single
CSS variable used by the rail cards.

### 22. Internet Boss Fight

Speedtest results become a boss. Your ping is its speed, your download
is its armor, your upload is its attack. You fight it with any game in
the catalog, and beating it saves the victory with today's date and your
real measured numbers. Tomorrow the boss is your new connection. Speed
tests everywhere else end with a number and an ad. Here the number walks
into the arcade. First version: the boss card lives on the Speedtest
page and opens one chosen game with the boss stats shown as the target
score to beat.

### 23. SessionLock Escape Room

SessionLock normally locks a fake session. As an escape room, it locks
three real tools. Each locked tool shows one clue from its own content:
a CCNA question, a fraction to reduce, a word to guess. Solve all three
and the lock opens with a small ceremony on the Minecraft page, because
SessionLock was a Minecraft plugin first. Lock screens elsewhere guard
one app. This one guards an ecosystem and quizzes you with it. First
version: locks Tools, Play, and Minecraft nav entries until the three
clues are solved once per day.

## d5lang as the glue

### 24. d5lang Quest Book

The Pseudocode Runner becomes a quest book written in small `d5lang`
programs. Each quest is a real tiny program that reads a value from
another tool — a BMI result, a metro price, a fraction answer — and the
player must fix the one broken line so the program prints the right
answer. The quests teach the language using the app's own logic as the
answers. A language tutorial normally invents toy numbers. This one
grades you against tools you already used today. First version: six
quests, each checking one fixed value computed by the existing logic
helpers, with the broken line marked and one hint per quest.

### 25. One Button, Whole App

The More page gains one big button: "Do the d5." Pressing it runs a
short ceremony built from everything above. The Dice Oracle picks a
tool, the pet wanders in, the catalog weather is read aloud as text,
one ghost posts, and the app ends by opening your tool of the day. It
is a daily ritual that only makes sense inside a super-app that kept
all of its toys. No single-purpose app can hold this ceremony, because
it would have nothing to gather. First version: the button chains three
existing things — the daily die roll, the weather card, and a link to
the rolled tool — on one page, in that order.

## What to build first from this list

Build the Debt Duels first. Splitwise and Pong both exist, both already
save state, and the duel writes its result back into the money tool, so
one small change makes two distant corners of the app feel connected.

Build the Anti-Feed second. It needs one visited key per segment and a
new order on one existing page, yet it changes how the whole catalog
feels: the backlog stops looking like debt and starts looking like a
game that can be finished.

Build the Tamagotchi Family Tree third. It is tiny — save the old pet
instead of throwing it away — and it proves the deepest idea in the
repo: in d5, nothing is deleted, not even a dead pet. Once users feel
that once, every other idea on this list becomes easier to believe.



