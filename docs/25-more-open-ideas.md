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

---

<!-- markdownlint-disable MD024 MD025 -->

# Part II — Every idea in full

The short versions above are the pitch. This part is the buildable
version of the same 25 ideas, in the same order, with nothing renamed
and nothing dropped. Each entry has four parts. Concept says what the
thing is and what it feels like to use. How it works walks one real
session from start to finish. Why only d5 can build it names the exact
pieces this repo already owns that the idea stands on. Full
first-version spec is written so a tired person at 4am could build it
without inventing the missing decisions: screens, data, rules, edge
cases, and what done means. A page here means a normal document page.
Each entry below is written to fill about five of them on its own.

## 1. Segment Fusion Lab — in full

### Concept

The Fusion Lab is a workbench where two finished tools are bolted
together and the seam between them becomes the game. d5 already did the
hard part of every port: each tool runs in the same shell, mounts into
a container, cleans up after itself, and saves into the same `d5:`
store. A fusion is what happens when two of those tools are mounted on
one page and agree to share three things: the score, the clock, and one
rule that crosses from one side into the other. The player should feel
that two old friends have learned a new trick, not that a new app has
been installed. The lab keeps a shelf of saved fusions, so a good
pairing becomes a permanent new tool with its own place in the catalog
of things a user can open, favorite, and come back to.

The deeper idea is that d5 does not need new content nearly as much as
it needs new combinations of content it already trusts. Every fusion is
proof that the unification worked. If Snake and a Tokyo metro price
calculator can share a page and a score without either one being
rewritten from scratch, then the shell really is one app and not a
folder of pages wearing the same header.

### How it works

A session starts on the Fusion Lab page. The user picks a first tool
from a grid, then a second tool. The lab shows a plain sentence that
describes the fusion rule before anything is played, for example:
"Snake grows when it eats stations in rising price order. Eating a
station out of order costs one length." Under that sentence are two
buttons: Play this fusion, and Save this fusion. Play mounts both
tools into one wide page. The shared score sits at the top and is the
only score either side may write to while the fusion is running.

In the Snake × Tokyo fusion, the snake board shows station names
instead of plain food. The price list from the Tokyo tool sits beside
the board in the order the original tool already computes. Eating the
cheapest remaining station grows the snake and adds the fare to the
score. Eating a dearer station first is allowed, because forbidding it
would make the board unfair, but it subtracts the difference. The round
ends the way Snake always ends, and the final line reads like a train
ticket: stations eaten, order mistakes, and score.

In the Hangman × Splitwise fusion, the word and the debt sit on the
same page. Every wrong letter adds a small fixed amount to a named
Splitwise debt. Solving the word under a chosen number of mistakes
settles the debt in the game and writes that fact back to the money
tool. In the 2048 × Catalog fusion, tiles carry category names and
merge upward through rarer categories, exactly as the short version
described. All three fusions reuse the original logic helpers instead
of copying their rules, so a fix in the original tool is a fix in the
fusion on the next load.

When a round ends, the lab offers to save the fusion under a name the
user types. Saved fusions appear on the lab shelf and in the user's
recents like any other tool. Opening a saved fusion skips the picking
step and goes straight to the sentence and the Play button.

### Why only d5 can build it

A fusion needs four things at once, and this repo is the only place
that has all four for these exact tools. First, the tools must already
run in the browser, which the 57 native ports in the shell do.
Second, they must mount and unmount cleanly so two can share a page
without leaking timers or keyboard listeners, which the shell already
requires of every tool view. Third, they must save into one shared
namespace, which is the `d5:` prefix every tool already uses. Fourth,
their logic must live apart from their screens so a second screen can
reuse it, which is true for the tools whose rules sit in the shared
logic helpers. Another app could build one fusion as a stunt. It
could not offer a lab, because it would not own a shelf of unrelated,
already-working tools waiting to be combined.

### Full first-version spec

Screens: one lab page with three states — pick two tools, read the
fusion rule, play. Below the picker, a shelf lists saved fusions. Data:
one new key, `d5:fusions`, holding a list of saved fusions with the two
tool ids, the user-given name, the best score, and the date last played.
During play, the shared score lives only in page state and is written
to the saved fusion record when the round ends. Rules: only the three
named fusions ship first. The picker shows every pair, but pairs that
are not built yet show their sentence as "not built yet" and no Play
button, because the lab must stay honest about what runs. Edge cases:
leaving the page mid-round discards the round and writes nothing;
saving two fusions with the same name keeps both and adds the date to
the shelf label; a tool that needs the keyboard shows a clear note
when the other half also needs it, and the fusion page states which
half currently owns the keys. Done means: all three fusions can be
played to a real end, each end writes one score, the shelf survives a
reload, and the three original tools still work exactly as before when
opened on their own.

## 2. Debt Duels — in full

### Concept

Debt Duels turn the worst screen in any money app — settle up — into
the best screen in this one. Two people owe each other a small amount.
Instead of one of them quietly paying, they can agree to fight for it
in a short game both of them already know. The money does not vanish
into the game. The game decides who pays, and the money tool keeps the
receipt. That receipt is the whole point: months later the Splitwise
history reads like a story instead of a spreadsheet, with entries like
"Lost to Mia in Pong, 12 points to 9, duel tax 50 cents."

The feeling to aim for is friendly risk. The amounts stay small, the
game stays short, and nobody can be forced into a duel. It is a way of
saying that in d5 even a debt is allowed to be fun, as long as both
sides said yes and the record stays honest.

### How it works

A duel starts from a balance, never from thin air. On the Splitwise
settle-up screen, under the normal Pay button, a second button reads
"Duel instead." Tapping it names the amount, the other person, and a
choice of three games: Snake, Pong, or Guess the Number. Both players
confirm on the same device in the first version, passing it back and
forth if the game needs turns. The stakes sentence is written in plain
words before the game starts: "Loser pays 6 euros plus a 50 cent duel
tax into the pot."

The game then runs exactly as it always runs, with one banner showing
the stakes. When it ends, the duel screen shows the result, the new
amount, and a Settle button. Settle writes one normal Splitwise
settlement for the new amount and adds the duel result line to its
note. The 50 cent tax goes to a named pot balance that lives beside
the group balances. Later, the pot can be spent by the group on any
shared expense, again as a normal entry with a note saying where it
came from. If a game is quit early, nothing is written and the balance
stays exactly as it was. A duel can also end in a draw in Guess the
Number when both give up; in that case the app offers one rematch or a
return to the plain Pay button, and writes nothing until one of those
is chosen.

### Why only d5 can build it

The duel needs a money tool and an arcade inside one app with one
store, close enough that a game result can be written into a money
record in the same moment. d5 has Splitwise rewritten natively, three
suitable short games rewritten natively, and the shared store that
both sides already trust. Splitwise the product cannot send its users
into Pong, and a Pong clone cannot settle a real shared-expense
balance, because neither owns the other half. Here both halves are
the same person's code in the same repo, so the seam between money
and play can be one button instead of an export, an import, and an
apology.

### Full first-version spec

Screens: the existing settle-up screen gains the duel button; one duel
setup screen; the chosen game with a stakes banner; one result screen.
Data: no new store key is needed for balances, because the settlement
is a normal Splitwise entry. One new key, `d5:duelpot`, holds one
number per group for the collected duel tax, stored in cents so no
rounding rule is invented. Rules: the tax is a fixed 50 cents in the
first version and is shown before the game, never after; the duel
amount may not be edited after the game starts; both players confirm
with two separate taps on the setup screen. Edge cases: a balance of
zero shows no duel button; a game closed by navigation writes
nothing; a draw offers rematch or plain pay and writes nothing until
chosen; settling writes the money entry first and the pot second, so
a crash between them loses only the tax, never the debt record. Done
means: one full duel can be set up, played, settled, and read back in
the Splitwise history with its result line, the pot shows the tax,
and the plain Pay path is unchanged for people who never duel.

## 3. Plugin Parliament — in full

### Concept

Twenty-one Minecraft server tools currently live as separate, quiet
simulations. The Parliament gives them a shared room and a reason to
talk to each other. Each tool stands for one concern of a running
server — safety, saving, spawning, locking, quests — and each concern
gets one live proposal at a time. The user sits as speaker, reads the
proposals in plain words, and calls votes. When a rule passes, it is
not just a line in a list. It changes numbers in the tools it governs
for a set number of days, so the Parliament has real, visible
consequences inside the other pages.

This is the Minecraft side of the app growing from a shelf of demos
into a small pretend government for a pretend server, and it teaches
how the plugins would argue with each other on a real server without
needing a real server at all.

### How it works

The Parliament page lists every member tool with its one current
proposal written as a sentence, for example "AntiCheat proposes:
kick after 3 flags instead of 5." Each proposal has three buttons:
Vote yes, Vote no, and Open the tool. Opening the tool shows the
number the proposal would change, highlighted, so the voter can see
the stakes before deciding. The user's vote counts as their own.
Every other member then votes by a fixed, readable rule written under
its name: Autosaver votes yes on anything that saves more often,
Horden votes no on anything that makes waves smaller, and so on.
These leanings are shown before the vote, never hidden, so the result
never feels rigged.

A proposal passes with more yes than no votes. A tie is broken by the
speaker, which is the user, with one extra tap. A passed rule goes
into a Passed Rules box at the top of the Minecraft home page with
its end date, seven days later. While a rule is live, the governed
tool shows a small "Parliament rule" note beside the changed number,
and the number itself is the new one. When the seven days end, the
number returns to its normal value and the rule moves to an old-rules
list that is kept, because d5 keeps everything. A failed proposal
cannot be voted on again for a day, so one stubborn idea cannot fill
the room.

### Why only d5 can build it

Nobody else has twenty-one Minecraft server plugins already rewritten
as browser tools in one shell, each with its own small set of numbers
that a rule could change. Real plugin suites argue on real servers
through config files nobody reads. Here the plugins, their numbers,
their pages, and the store they would write to are all in one repo,
so a vote can be a page instead of a meeting. The Minecraft category
is also the largest single family in the catalog, which makes it the
only family big enough to fill a parliament without inventing members.

### Full first-version spec

Screens: one Parliament page; the existing Minecraft home page gains
the Passed Rules box; governed tools gain one note line. Data: one
new key, `d5:parliament`, holding current proposals with their lean
text, the vote result, the date voted, and for passed rules the end
date and the exact tool key and value being overridden. Rules: one
proposal per member at a time; leanings are fixed text stored with
the proposal; ties need the speaker tap; passed rules last seven
days; failed proposals lock for one day. Edge cases: if a governed
tool is opened after its rule expired, it shows the normal value and
no note; if two passed rules ever name the same number, the newer
one wins and the older one is shown as replaced in the old-rules
list; clearing the key resets the whole Parliament to day one. Done
means: at least six members ship with real proposals that change
real numbers in their tools, a passed rule visibly changes its tool
for seven days, and the Minecraft home page always shows what is
currently law.

## 4. Fraction Kitchen — in full

### Concept

The Fraction Kitchen takes the driest tool in the app, a school
fraction trainer, and gives it heat, smell, and stakes. Recipes are
written the way real recipes are written, in fractions. Cooking for
more people means scaling every amount, and scaling means doing
exactly the reducing and multiplying the Klasse Bruch tool was built
to teach. The difference is that a right answer now produces a dish
and a wrong one burns it, and both outcomes are remembered. The
kitchen is also a feeder for the rest of the app: a finished dish can
be served to the Tamagotchi, which gives the school tool a reason to
be opened by people who left school years ago.

The tone matters. This is not school in a costume. There are no
grades, no timers shouting, and no red crosses. There is a kitchen, a
guest list, and food that either works or does not, judged by the
same honest gcd logic the port already uses.

### How it works

The kitchen opens on a shelf of five recipes. Each recipe shows its
serves count, its ingredient list in fractions, and a simple picture
made of text and color blocks. The user picks a recipe and a guest
count from one to eight. The kitchen then asks for each scaled amount
one at a time, largest first. Two thirds of a cup for two people
becomes a question about four people, and the user types the scaled
fraction. The kitchen accepts the answer only in its reduced form,
because the original trainer's whole point is reduction, and it says
so in one friendly line before the first question.

A right answer adds the ingredient with a small pour animation. A
wrong answer gives one hint — whether the typed amount is too big or
too small — and one second try. A second wrong answer burns that
ingredient. Three burned ingredients burn the dish, the kitchen shows
what the right amounts were, and the round ends without shame and
without a score penalty beyond the dish itself. A finished dish goes
to a served shelf with the date and the guest count. From there it
can be fed to the Tamagotchi, which is recorded in the pet's existing
state, or kept as a trophy. The best dishes, finished with no burns
at all, are marked with a star.

### Why only d5 can build it

The kitchen stands on a faithful port most apps would be embarrassed
to own: a German school fraction class, ported verbatim. d5 kept its
reduction logic as a shared helper, so the kitchen grades with the
school tool's own brain instead of a copy. It also owns a Tamagotchi
in the same store to eat the results, and a shell where a school
tool, a kitchen, and a pet can be three pages of one app. A cooking
app would have to invent a trainer. A school app would have to
invent a kitchen and a pet. This repo simply has to introduce three
things it already has to each other.

### Full first-version spec

Screens: recipe shelf; cooking screen with one question at a time;
served shelf. Data: one new key, `d5:kitchen`, holding served dishes
with recipe name, guest count, burns, star, and date. The pet feeding
writes through the Tamagotchi tool's existing state shape, not a new
one. Rules: five fixed recipes ship first, each with four to six
ingredients, each amount stored as a numerator and denominator pair;
guest counts run from one to eight; answers must be reduced, checked
by the existing gcd helper; two tries per ingredient; three burned
ingredients end the round. Edge cases: typing a whole number is
accepted as that number over one; typing zero or a negative amount
is treated as a wrong answer with the too-small hint; leaving mid-
round saves nothing; feeding a dish removes it from the served shelf
and notes the dish name in the pet record. Done means: every recipe
can be cooked at two different guest counts with correct grading, a
burned dish shows the right amounts, a finished dish can be fed to
the pet, and Klasse Bruch itself is unchanged.

## 5. Dice Oracle — in full

### Concept

The Dice Oracle is a daily habit wearing a game costume. Every app
with 57 tools has the same quiet problem: most of them are never
opened after the first week. The oracle solves it by turning the
whole catalog into a die. Once a day it rolls, names one tool, and
asks for one small real action inside it. Keeping the day takes a
minute. Missing the day costs the die a face, which is the gentlest
possible punishment: tomorrow's choice just gets a little worse,
until a kept day earns the face back.

Over a month, the Profile page grows a strip of kept and missed
days. That strip is the real product. It is a picture of a person
slowly meeting every corner of an app they thought they already knew.

### How it works

On the first open of a new day, the home feed shows one oracle card:
"Today the die says: Kilometerzähler." Under it, one sentence names
the small action that counts: "Log one trip, any length." The card
has one button that opens the tool. When the action is done, the
tool writes its normal record, and the oracle card flips to "Day
kept" with the time. Nothing else is asked that day.

If the day ends unkept, the die loses a face. The next roll is made
with the smaller die, which in plain terms means the pick comes from
a smaller, duller slice of the catalog: the six most-used tools
instead of all 57. One kept day with a small die earns the face
back. The die never drops below six faces and never rises above
the full catalog. On Sundays the oracle rests and shows the week's
strip instead of a roll, because a habit with no rest day becomes
a chore. Each tool's small action is written in its own words and
stored beside the tool list, so adding a tool later means adding
one sentence, not changing the oracle.

### Why only d5 can build it

An oracle is only as interesting as the list it can pick from. A
dice app can pick numbers. A habit app can pick from habits the
user typed in. This one picks from 57 working tools that are
already installed, already save state, and already cover school,
money, travel, games, servers, and pets, so "your tool of the day"
can genuinely surprise. It also needs a Profile that lives in the
same app as the tools to hold the strip, which the shell already
has. The catalog is the die. Only a super-app has a catalog worth
rolling.

### Full first-version spec

Screens: one oracle card in the home feed; one 30-day strip on the
Profile; no new page. Data: one new key, `d5:oracle`, holding the
current die size, today's pick and its date, and a day list with
kept or missed marks. Each tool's small action sentence is stored
in one list beside the oracle code, one sentence per tool id for
the tools included at launch. Rules: one roll per calendar day,
rolled on first open; Sunday rests; a kept day needs the named
action's normal save to happen after the roll; die sizes step
between 6, 12, 20, and the full tool list. Edge cases: opening the
app after midnight starts the new day and closes the old one as
missed if it was rolled and unkept; a tool with no stored action
sentence is never picked; changing the device date cannot be
detected and is simply not policed, because this is a habit toy,
not an exam. Done means: seven simulated days in a row produce
correct rolls, keeps, misses, face loss, and face recovery, and
the Profile strip matches the stored day list.

## 6. Stream Your Own App — in full

### Concept

Stream Studio today pretends to be a streaming channel inside the
app. Stream Your Own App makes the pretense true in the only way a
single-device app can: the channel streams your life in the rest of
the app. Every notable thing that happens anywhere — a high score,
a settled duel, a passed law, a finished dish — can become a clip on
your channel with one tap, written in the channel's own voice. Your
viewers are pretend, but your clips are real, because they are built
from records the other tools actually wrote.

The result is a diary nobody has to remember to keep. The app
watches itself, and the channel becomes the story of your time in it.

### How it works

Stream Studio gains an Auto-clip switch. While it is on, the Games
and McGames tools, at the moment they save a result, also offer a
clip record to the channel: tool name, result, and date. The channel
page shows clips as cards in date order, each with a short auto-
written headline in plain words, like "New Snake best: 142," and a
button that opens the tool that made it. The user can delete any
clip, rename its headline, or pin one to the top of the channel.

Once a week the channel builds a simple "Week in your app" card from
the clips: tools visited, best result, and the clip with the longest
headline discussion the user wrote under it. That weekly card is
stored like any other clip, so old weeks stay readable. Predictions
and polls, which Stream Studio already has, can be attached to a
clip by hand: a user can ask pretend viewers whether next week's
Snake best will be beaten, and close the poll when the next clip
answers it. None of this needs a server, because the audience is
part of the fiction and the clips are part of the store.

### Why only d5 can build it

A streaming clone streams itself and then runs out of things to
say. This channel sits inside a super-app with dozens of tools
producing real results every day, all writing to one store the
channel can read. The games, the money tool, the parliament, and
the kitchen are the content farm. No outside streaming product can
clip your Splitwise duel, because it has never heard of your
Splitwise duel. Here the distance between "something happened" and
"it is on your channel" is one shared key away.

### Full first-version spec

Screens: the existing channel page gains a clip list, a pin action,
and the weekly card; game result screens gain nothing visible
unless auto-clip is on, in which case one line confirms the clip.
Data: one new key, `d5:clips`, holding clip records with tool id,
headline, result text, date, and pinned flag. Rules: auto-clip
defaults to off and is switched on only in Stream Studio; only
Games and McGames results clip in the first version; the weekly
card is built on the first open of a new week from the last seven
days of clips; a clip with no results that week still builds a card
that honestly says it was a quiet week. Edge cases: deleting a
clip never deletes the tool record it came from; renaming a
headline changes only the clip; turning auto-clip off stops new
clips and keeps old ones; the store is capped at the newest 200
clips, with the count shown, because the channel must stay honest
about what it keeps. Done means: a Snake best, a duel result, and
a quiet week each produce the right channel cards after a reload.

## 7. The 57-Tool Toolathlon — in full

### Concept

The Toolathlon treats the whole tool shelf as one long race track.
Instead of asking which tool is best, it asks whether you can touch
every tool once, in order, and do one real small thing in each. It is
a marathon for people who like finishing things. The joy is not
speed alone. It is watching a progress bar that represents an entire
app slowly fill, and discovering on tool 41 that the app had a Tokyo
metro calculator you had never opened in two years.

### How it works

The Toolathlon page lists all 57 tools in catalog order with three
states per tool: done, current, and waiting. The current tool shows
its one required action in plain words — solve one calculation, make
one 2048 move that merges a tile, answer one quiz question, log one
entry. Doing the action inside the real tool marks it done and moves
the line forward. The run can be paused at any point simply by
leaving. It resumes where it stopped, even days later. A finish
screen shows the total time taken across all sessions, the three
slowest tools, and one big line: "You have used the whole app once."

A second mode, Sprint, keeps the same order but only allows one
sitting, with a running clock and no pauses. Sprint is the version
friends would race. Both modes share the same per-tool actions, so
learning the marathon teaches the sprint. Champions are kept locally
as a simple list of finished runs with dates and times.

### Why only d5 can build it

A race needs a fixed, known track. The catalog gives this app a
track of exactly 57 finish lines, all installed, all saving state,
all reachable from one shell. Any other app attempting this would
first have to build 57 tools, at which point it would be this app.
The shell's tool registry already knows every tool id and route,
so the race is mostly a list, a state key, and honesty about what
counts as done.

### Full first-version spec

Screens: one Toolathlon page with the ordered list, current action,
pause note, and finish screen. Data: one key, `d5:toolathlon`,
holding mode, current index, per-tool done flags, start date, and
finished runs. Rules: catalog order is fixed at run start so a later
catalog change never moves a runner's track; an action counts only
when the tool writes its normal save during the run; Sprint forbids
resuming after midnight. Edge cases: a tool that is source-only is
never on the track; if a tool is removed from the registry, its slot
is shown as removed and skipped, never as failed; restarting a run
keeps old finished runs. Done means: a full run can be paused,
resumed, and finished over several simulated days, and the finish
screen's numbers match the stored run.

## 8. Anti-Feed — in full

### Concept

Every normal feed is built to never end. Anti-Feed is built to be
finished. It shows only the parts of d5 you have never touched, in
an order that mixes categories so a wall of Minecraft cannot hide
the one learning tool at the bottom. Each card you open disappears
from Anti-Feed forever. The feed is therefore a map of your own
unexplored territory, and an empty Anti-Feed is a real achievement:
you have seen the whole ecosystem at least once.

### How it works

Anti-Feed lives as a view on Explore. On first use it lists every
never-opened segment, grouped loosely so games, tools, and source-
only pages take turns. Opening a card marks that slug visited at
the moment its page loads, not when the card is tapped, so quick
backs do not cheat. A small counter at the top always tells the
truth: "83 of 140 still unseen." Tools count too, through the same
visited mark written when a tool page mounts.

Each Sunday the view adds one line of encouragement based on the
week: "You met 6 new things this week, most of them older than two
years." That line uses commit years already known to the catalog
pages where available, and stays silent when it has nothing true
to say. When the unseen count reaches zero, Anti-Feed shows one
celebration card and then becomes a simple list of least-recently
visited pages, so it stays useful without pretending to be new.

### Why only d5 can build it

A feed that can be finished needs a finished universe. The catalog
fixes that universe at 140 segments and 57 tools, all inside one
app that can record a visit in one shared store. Social products
cannot offer an empty feed, because their universe grows faster
than anyone can read. Here the universe is a person's own preserved
history, so finishing it is possible, personal, and provable from
the registry alone.

### Full first-version spec

Screens: Anti-Feed view on Explore with counter, cards, and the
finished state. Data: one key, `d5:visited`, holding slug and tool
id marks with first-visit dates. It sits beside the existing
favorites and recents keys and never replaces them. Rules: a mark
is written on page load only; source-only pages count when their
source view loads; the order mixes categories round-robin. Edge
cases: clearing visits is allowed from the Profile and resets the
counter honestly; a slug removed from the catalog keeps its mark
but leaves the count; new segments added later raise the total and
return Anti-Feed to unfinished, which the counter shows plainly.
Done means: opening ten mixed pages moves the counter by exactly
ten after a reload, and reaching zero shows the finished state.

## 9. 2048: Segments Edition — in full

### Concept

This is 2048 where the tiles are the repo itself. Small tiles carry
category names. Merging two of a kind climbs toward rarer things:
categories merge into the year a project first arrived, years merge
toward the oldest preserved work, and the winning tile is not a
number but the name of the oldest segment in the catalog. Playing
it teaches the shape of the collection without a single lesson.

### How it works

The board, moves, and scoring follow the existing 2048 tool, whose
up-move behavior was faithfully kept through every port. Only the
tile faces and the win condition change. A new tile always starts
as one of the common categories. When two identical category tiles
merge, the result takes the rarer parent step defined in a fixed
merge ladder shown under the board, so players can plan instead of
guessing what two `games` tiles become. Reaching the top tile shows
the winning segment's card with its category and a button to open
its real segment page.

Losing fills the board as usual, but the game-over screen also
shows how high up the ladder you climbed and which categories you
never merged at all. The best ladder position is saved beside the
normal best score, so both numbers survive between sessions.

### Why only d5 can build it

The tiles need a real collection behind them: twelve categories,
140 named segments, and honest arrival order from preserved
history. A generic 2048 clone can print words on tiles, but the
words would mean nothing. Here the top tile can actually be
opened, read, and played, because it is a real page in the same
app. The existing 2048 port supplies the board, so the edition is
a skin with a true ladder instead of a new game.

### Full first-version spec

Screens: the 2048 page gains an Edition switch; ladder under the
board; segment card on the winning tile. Data: tile ladder is a
fixed list in code, from the six most common categories to the
winning segment slug, read from the catalog at load so a renamed
segment updates the label. Best score keeps its existing key; one
added field holds best ladder step. Rules: merges follow the
ladder only; spawn rates match the original tool; the switch can
be changed only between games. Edge cases: if the catalog fails
to load, the edition refuses to start and says why, rather than
inventing tiles; ties in arrival order are broken by catalog
order, shown in the ladder note. Done means: a scripted merge
climb reaches the winning tile, opens the right segment, and the
classic number mode is untouched.

## 10. Catalog Weather — in full

### Concept

Catalog Weather gives the repo a sky. The health facts already
exist — how many segments are embedded, how many are ported, how
many are still source-only, and whether the checker is happy. Weather
turns those facts into one friendly forecast card that a person can
read in three seconds, while every symbol on the card is also a
doorway to the exact segment behind it. It is a joke that does real
work, which is the house style of this whole list.

### How it works

The More page shows today's weather for the ecosystem. Sunshine
means every embedded entry still resolves. Rain over a category
means that category holds segments waiting for a port. Fog means
stale references. Storm means the checker itself would fail. Each
symbol names its count in words under the picture: "Rain over
Minecraft Plugins: 9 still source-only." Tapping a symbol opens a
short list of the segments behind it, each linking to its page.

The weather is built from a small summary that can be written by
hand at first and generated later, listing per category how many
segments sit in each state. It changes only when the catalog
changes, so the card also shows the date of the last catalog change
it knows about. A calm week shows the same sky all week, and that
is fine. Weather that never changes is called climate, and the
card says so with a straight face when the summary is older than
thirty days.

### Why only d5 can build it

The forecast needs a self-checking repo behind it. This one has a
single registry, a checker script that validates it, and honest
per-segment status written down as policy. Other projects have
dashboards. They do not have a catalog of 140 preserved things whose
health can be drawn as a sky and then walked into, segment by
segment, inside the same app that drew it.

### Full first-version spec

Screens: one weather card on More; one list view per weather symbol.
Data: one small summary file in the public folder holding, per
category, counts of embedded, ported, and source-only segments plus
a generated date; the card reads only that file. Rules: symbol
thresholds are fixed in code and printed under the card in plain
words; counts must match the summary file exactly; no symbol may
be shown without its list behind it. Edge cases: a missing summary
file shows a card that says the weather office is closed, never a
made-up sky; counts that do not add up to the catalog total show
fog over everything until fixed. Done means: changing one count in
the summary changes exactly one symbol and its list after reload.

## 11. Error Museum — in full

### Concept

Most apps hide the things they cannot do. d5 wrote them down. Every
source-only segment carries a plain reason it cannot run in the
browser, and the Error Museum hangs those reasons in rooms. It
treats limitation as heritage: the Flutter room, the Discord bot
room, the empty-source room. Walking the museum is the fastest
honest tour of what preservation actually preserved, including the
parts that still need work.

### How it works

The museum page is a floor plan of rooms, one per reason family.
Each room lists its segments as exhibits with three lines: what it
is, why it lives behind glass, and a button to view its preserved
source. Visiting an exhibit marks it seen. Completing a room marks
the room, and completing the museum earns a badge line on the
Profile next to the other quiet achievements.

A guided path threads the rooms in a sensible order, from "runs
almost, needs a build step" to "empty folder, kept anyway," so the
tour tells a story about how software ages. Exhibits keep the
project's own words where a README exists. The museum never mocks
an exhibit. The tone is a plaque, not a punchline, because several
of these projects are one free weekend away from leaving the museum
and joining the tools.

### Why only d5 can build it

The museum's collection already exists as written policy: honest
status per segment, with reasons, maintained beside the code. No
other app has both a large preserved backlog and a rule that says
each item must state why it is not running. The museum is just
that rule with walls and a gift shop. The gift shop is the badge.

### Full first-version spec

Screens: museum floor plan; room pages; exhibit view reusing the
existing source view. Data: one key, `d5:museum`, holding visited
slugs and finished rooms; room membership is derived from the
existing source-only reason text, grouped by fixed keywords listed
in code. Rules: a visit counts when the source view loads; the
Profile badge appears only when every catalogued source-only
segment is visited; new source-only segments reopen the badge
honestly by making the museum unfinished again. Edge cases: a
segment that later becomes a tool leaves the museum and is shown
in a small "moved out and now runs" list, which is a happy exit,
not a broken count. Done means: visiting three exhibits in two
rooms survives a reload and shows correctly on the Profile.

## 12. Hangman from the Repo — in full

### Concept

Hangman is usually a word game with a borrowed dictionary. Here
the dictionary is the building you are standing in. Every word the
game can pick is the name of something real in the catalog, and
every solved word opens a door to the thing it names. It is the
gentlest possible guided tour: play ten rounds and you have met
ten projects, with their categories, their ages, and their pages.

### How it works

Before each round, the game picks a catalog name the player has
not solved yet, preferring shorter names early. The round plays
exactly like the existing Hangman port, including its single-
penalty behavior that was carried faithfully through the ports.
The difference is the ending. A solved word is replaced by its
segment card: category, stack, status in plain words, and an Open
button. A lost word shows the same card with the name revealed,
because the tour matters more than the punishment.

A small collection line under the board counts solved names by
category, turning into a quiet progress map: "Learning 4 of 9,
Games 6 of 13." Names with spaces and mixed case are shown as
they are, with spaces given for free, because the point is meeting
projects, not fighting punctuation. The full name list comes from
the catalog at load, so a newly added segment can appear in the
game the same day without a code change.

### Why only d5 can build it

The word list has to be a list of places the player can actually
go. This catalog is exactly that: 140 names, each backed by a page
in the same app, many backed by runnable tools. A normal Hangman
can teach spelling. This one teaches a codebase. It also joins two
old residents — a schoolroom game and a project registry — that
only live under one roof here.

### Full first-version spec

Screens: the Hangman page gains a Repo Words switch; the end-of-
round card; the category collection line. Data: word pool is the
loaded catalog names, normalized only for guessing; solved names
stored in one key, `d5:hangmanrepo`, as a slug list. Rules: spaces
and hyphens are revealed from the start; a name is never repeated
until the unsolved pool is empty; the classic word list remains
the default mode. Edge cases: very long names are allowed but
shown wrapped, never cut; if the catalog fails to load, repo mode
refuses to start and classic mode still works; solving a name
whose segment later becomes a tool still counts. Done means:
three solved rounds show three correct cards and the collection
line matches the stored slug list after a reload.

## 13. Segment Sorting Puzzle — in full

### Concept

The sorting tool in this app usually plans how to file a user's
messy downloads folder. The Sorting Puzzle points that same brain
at the app itself. Segments arrive shuffled on a shelf, and the
player files each one into its true category against the clock.
It is a quiz, a tidy-up fantasy, and a way to learn the twelve
neighborhoods of the repo by hand instead of by reading a table.

### How it works

A round deals twelve segments face up with names and one-line
hints where the catalog has them. Twelve category bins line the
bottom of the page. The player drags or taps each card into a bin.
A right filing locks the card with a soft click and adds time
bonus points. A wrong filing keeps the card in play and costs two
seconds, and after the round the wrong ones are shown with their
true homes and one line about why they live there.

Rounds are seeded from the full catalog, with care taken that a
round never deals two segments whose names differ only by a year
or a suffix, because that fight is unfair. Best time, best clean
round, and most-filed category are kept between sessions. A slow
Zen mode removes the clock entirely for people who just want to
tidy. Both modes end with the same honest summary screen.

### Why only d5 can build it

A sorting game needs ground truth, and this repo's ground truth is
excellent: every one of the 140 segments already sits in exactly
one of twelve categories, recorded in the single registry the
checker defends. The sorter tool already exists to think about
filing things. Turning it inward is one introduction between two
residents. Outside this repo, the categories and the truth table
would have to be invented, and invented truth makes a dull quiz.

### Full first-version spec

Screens: deal screen with twelve bins; summary screen; Zen toggle.
Data: one key, `d5:sortingame`, holding best time, clean rounds,
and per-category filed counts. Round dealing reads only the
catalog. Rules: twelve cards per round; twelve fixed category bins
with the registry's display names; wrong filing costs two seconds
and never ends the round; Zen mode records no times. Edge cases:
segments with near-duplicate names are never dealt together, by a
simple rule comparing names after removing years and trailing
numbers; a category with no dealt card still shows its empty bin;
leaving mid-round saves nothing. Done means: a full round, a Zen
round, and a summary with two deliberate mistakes all record the
right numbers after a reload.

## 14. Ghost Guestbook — in full

### Concept

The Guestbook is one of the oldest shapes on the web, and this app
owns a faithful port of one. Ghost Guestbook lets the repo's own
past sign the book. Between the user's real entries, old projects
leave short ghost posts built from words they actually shipped —
a README's first line, a project description, a commit-era tagline —
signed with the segment name and dated with its original year. It
feels like a house where previous tenants still leave notes.

### How it works

Ghosts appear slowly, never flooding the book. After every third
real entry the user writes, one ghost post is added above it,
marked clearly with a ghost badge so nobody mistakes it for a
living visitor. Tapping a ghost opens its segment card. Replying
to a ghost, which the existing BBCode composer can already do,
marks that ghost answered and earns a small line in the book:
"Answered." Answered ghosts stop repeating, unanswered ones may
return once after a month.

The words are never invented. A ghost's text is the first line of
that segment's README where the app can fetch it, trimmed to one
line, with the source named. Segments without a readable first
line do not ghost. If the book is empty, no ghosts appear, because
a haunting needs a house with someone living in it first.

### Why only d5 can build it

A ghost needs a past that is present in the same app. This repo
preserved 140 projects with their READMEs fetchable by the same
shell that serves the guestbook, so the past can literally be
loaded and quoted. A fresh guestbook product has no ghosts, only
the option to fake some, and faked ghosts are just marketing. Here
every ghost can be opened, read in full, and checked.

### Full first-version spec

Screens: the Guestbook list gains ghost cards; the composer is
unchanged; segment card opens in place. Data: one key,
`d5:ghosts`, holding met ghost slugs with first-met date and
answered flag; ghost text is fetched at display time from the same
README path the segment page uses, never copied into the store.
Rules: at most one ghost per three real entries; ghost text is one
line, escaped like every other entry; ghosts never appear before
the first real entry. Edge cases: a README that fails to load
skips that ghost silently and tries the next slug; deleting a real
entry never deletes a met ghost record; answered ghosts are kept
in the book like everything else. Done means: writing three
entries produces exactly one honest ghost with a working card,
and a reload shows the same book.

## 15. Tamagotchi Family Tree — in full

### Concept

Pet games usually treat death as a delete button. This repo's
first written principle is that nothing is deleted, and the Family
Tree is that principle made tender. Every pet that dies or is
reset becomes an ancestor. New pets inherit one small trait from
the line — a color, a favorite dish from the Fraction Kitchen, a
game it loves or fears — so care today is visibly shaped by care
last month. The tree quietly becomes the user's longest-running
story in the whole app.

### How it works

When a pet's life ends, instead of vanishing it is written to the
family record with its name, birth and death dates, lifespan, and
cause in plain words: "Lived 21 days. Loved Snake. Died of old
age." The reset screen shows that record being added before the
new egg appears, so the goodbye is part of the flow. The new pet
then inherits one trait, drawn from its parent's record and shown
on its page: "Inherited from Momo: loves fraction pancakes."

The Profile page draws the tree as a simple line of generations,
newest at the bottom, each with its dates and trait passed on.
Clicking an ancestor shows its full record. Traits are cosmetic
plus one small real effect: a pet that loves a game gains a
happiness bonus when that game's page is played that day, read
from the same result saves the games already write. Fear works
the other way, gently, and can be outgrown after ten happy days,
which the record notes when it happens.

### Why only d5 can build it

The tree needs a pet, a profile, games whose results are saved in
the same store, a kitchen to inherit tastes from, and a house rule
that says preserve everything, including small sad things. All of
those live here already. Any single pet app could add generations,
but its ancestors would have nothing to inherit from except the
pet toy itself. Here a pet can inherit a love of a real game its
owner actually plays two doors down.

### Full first-version spec

Screens: the pet page gains an inherited-trait line; reset flow
gains the ancestor record step; Profile gains the tree. Data: one
key, `d5:petfamily`, holding ancestor records with name, dates,
lifespan days, cause text, loved game, favorite dish, and trait
passed on. The living pet keeps its existing state shape plus one
inherited trait field. Rules: exactly one trait is inherited per
generation; cause text is chosen from the pet's existing end
states in plain words; the happiness bonus applies once per day
per loved game. Edge cases: the first pet ever has no parent and
the tree says so; clearing the pet never clears the family; a pet
reset within its first day is recorded honestly as a short life.
Done means: two full generations can be lived, recorded, and
read back on the Profile with the right inherited trait.

## 16. Time-Capsule Notes — in full

### Concept

A time capsule is a note whose lock is not a password but a piece
of your life in the app. NoteNest already encrypts notes properly.
The capsule idea lets a note stay sealed until a chosen moment
that lives outside the note itself: a date, a game score, a
finished trip checklist. Writing to your future self becomes a
small quest you set and later complete without noticing, until one
day the note simply opens.

### How it works

Creating a note gains one extra choice: open when. The options in
plain words are a calendar date, a named tool reaching a named
score, or the trip checklist being fully ticked. The note is
encrypted exactly as NoteNest already encrypts, with its per-note
salt, and the condition is stored in readable form beside it,
because a lock you cannot read is a note you will forget exists.

Sealed notes show in the list with their condition written out:
"Opens when Snake reaches 150." Each time the app loads, and each
time a relevant tool saves, the capsule list checks its conditions
against the shared store. A met condition marks the capsule ready,
and the next open of NoteNest shows it with a small "Ready to
open" mark. Opening a ready capsule decrypts as usual and turns
it into a normal note with its history kept: sealed date, condition,
and the day it was earned. A capsule whose condition becomes
impossible, like a checklist item later removed, says so plainly
and offers to change the lock rather than staying sealed forever.

### Why only d5 can build it

Date locks are common. Life locks are not, because they need a
whole app life to lock against. This store holds game bests, tool
records, and the two-language trip checklist in one namespace the
notes tool can already reach, beside encryption the port already
ships. A normal notes app knows nothing about your Snake score.
This one can seal a letter behind it, because both live here.

### Full first-version spec

Screens: note editor gains the open-when choice; note list shows
conditions and ready marks. Data: capsule records extend the
existing note record with condition type, target tool and score
or date or checklist flag, sealed date, and ready date; note text
stays encrypted exactly as today. Rules: three condition types
only at first; condition checks run on app load and after any
tool save; ready capsules still need the normal open action.
Edge cases: a score condition uses the tool's best score, not a
single session, and says so; a past date is rejected at creation;
deleting a capsule asks once and records nothing elsewhere. Done
means: one capsule of each type can be sealed, earned, opened,
and read with its history after a reload.

## 17. Save-File Postcards — in full

### Concept

The link shortener is the app's front door for sharing. Postcards
teach that door a new trick: a short link that does not just point
somewhere, but carries a tiny frozen picture of your app life. A
postcard holds a handful of chosen numbers — Toolathlon progress,
pet name and age, museum rooms finished, best duel — encoded in
the link itself. Anyone opening it sees a pretty card. Nothing is
uploaded, because the card travels inside the address.

### How it works

From the Profile, a "Make a postcard" button gathers the current
five numbers, shows them exactly as they will appear, and builds
a `#/go/` style link with the values encoded after the code. The
sender copies it like any short link. The receiver opens it in
the same app and lands on a postcard page, not a redirect: a
titled card with the five facts, the date they were frozen, and
one button to open the app's home. If the receiver uses d5 too,
a second button says "Beat this," opening the tool behind the
biggest number so the postcard becomes a friendly challenge.

Postcards are honest snapshots. The page always prints "Saved on
this date" and never pretends the numbers are live. Old postcards
keep working because the values live in the link, not in a
database row that can be cleaned up. The existing short links
keep redirecting exactly as before. Postcards are a second kind
of link, marked by their own prefix, and the resolver explains
the difference in one line on the shortener page.

### Why only d5 can build it

A postcard needs things worth picturing and a link tool to carry
them, in one app. The numbers come from tools and achievements
spread across this shell, all readable from the one store, and
the carrier is a shortener this app already owns and routes with
its `#/go/` resolver. A shortener startup has links and no life.
A game has life and no links. This repo has both at one table.

### Full first-version spec

Screens: postcard builder on Profile; postcard landing page;
shortener page gains one explaining line. Data: no store key is
required for receiving; the sender's builder reads existing keys
only. The link encodes five labeled values and a date in a short,
readable form, with the plain values also shown so the encoding
is never a secret format. Rules: exactly five fixed facts ship
first — toolathlon count, pet name and age in days, museum rooms,
best Snake score, duels won; missing facts show as "not started"
rather than zero. Edge cases: a hand-edited link with impossible
values still renders but is marked "edited link"; very long pet
names are shown whole and wrapped; old short links are untouched.
Done means: a postcard built, copied, and opened in a fresh
browser profile shows the same five facts with the right date.

## 18. Trip Inside the App — in full

### Concept

Trip to the Makers is the app's one piece of real travel writing,
with sights, food, videos, and a checklist in English and German.
Trip Inside the App pairs every stop with a resident of the app
that shares its spirit. A making stop meets a build tool. A food
stop meets the Fraction Kitchen. A games stop meets an actual
playable game. The trip stops being only a guide to a place and
becomes a guide to the app, walked in the same steps.

### How it works

Each checklist stop gains a second line, in the same language as
the trip page: its paired segment, with one sentence on why they
belong together. " paired with: BuildFFA — also about making
something tall before time runs out." Ticking the real-world stop
unlocks the paired segment's card inside the trip page, with an
Open button. Untouched stops keep their pair visible but locked
as a plain name, so the page reads like an itinerary with doors.

Progress is counted in pairs. Finishing all stops in a tab earns
that tab a small "walked" mark shown in both languages. The
pairings are data, stored beside the trip content rather than in
code, so fixing a pairing is a text edit. Both language datasets
carry the pair for their own stops, keeping the EN and DE pages
equal in structure even where the paired segment is the same.

### Why only d5 can build it

The trip content exists in this repo as data with a checklist
that already saves state, beside 140 segments waiting to be
paired and a store both sides can read. Travel apps have stops
and no inner world to pair them with. App showcases have segments
and no real journey to walk them along. Only here does a makers'
trip and the things the maker made live in one place, able to
introduce each other stop by stop.

### Full first-version spec

Screens: each trip tab's checklist gains the pair line and unlock
card; a pairs-progress line per tab. Data: one pair field added
per checklist item in both trip datasets, holding a segment slug
and a short reason in that dataset's language; unlock state joins
the existing trip checklist state rather than a new key. Rules:
every checklist item ships with a pair or an honest "no pair yet"
line; unlocking needs the existing tick action; language switch
keeps ticks and swaps pair text. Edge cases: a pair slug missing
from the catalog shows the name without a button and is counted
as unpaired until fixed; unticking a stop re-locks its card but
keeps a "visited once" note, because the walk happened. Done
means: one full tab can be ticked through in both languages with
every present pair unlocking the right segment.

## 19. Diff Poetry — in full

### Concept

History in this repo is huge and mostly unread. Diff Poetry finds
the smallest readable unit of that history — three lines — and
frames it as a poem card. The title is a segment name. The lines
are real first lines or recently known lines from that segment's
own writing. It sounds like a joke and behaves like a digest: in
ten seconds a reader feels that an old project still has a voice.

### How it works

Once a day, the home feed can show one poem card built from three
segments whose README first lines the app can already fetch for
their segment pages. Each card takes one strong line from each of
three projects in the same category, so the poem has cousins for
voices rather than strangers. Under the lines, small type names
the three sources with links. Tapping a source line opens that
segment at its README.

A "New poem" button builds another from the same day's pool, and
liked poems can be kept in a small album on the Profile, stored
as the three lines and their sources so they survive even if a
README is later rewritten. The album is the point: after a month
it is a personal anthology of the repo, chosen by taste from real
sentences the projects wrote about themselves. No line is ever
generated, edited, or rhymed by the app. The poetry is in the
choosing, and the app says so on the card in one honest line.

### Why only d5 can build it

Poems need a library of true first-person lines, reachable from
the same shell that would print the cards. This repo is that
library: 140 projects, most with READMEs the app already loads,
grouped by a catalog that gives each poem its mix of voices. An
outside poetry toy would have to scrape or invent. Here the
lines, their owners, and their open buttons are all at home.

### Full first-version spec

Screens: one poem card slot in the feed; Profile album. Data: one
key, `d5:poems`, holding kept poems as three line-and-slug pairs
with the date kept; daily pool is built from fetched README
first lines grouped by category, cached only for the day in page
state. Rules: lines are used verbatim, trimmed at 120 characters
with the cut shown; one line per segment per poem; all three
segments share one category. Edge cases: categories with fewer
than three readable READMEs produce no poem that day and the slot
stays empty rather than mixing; a README that fails to load is
skipped; kept poems store their text, so later README edits do
not rewrite the album. Done means: a poem can be built, kept,
and reopened from the Profile with all three sources resolving.

## 20. OS Picker Shell Skins — in full

### Concept

Every app has themes. Few apps own a pretend operating-system
picker as one of their games. OS Picker Shell Skins promote that
picker from a toy to the shell's wardrobe. Picking an OS stops
being a score and becomes a place: the whole super-app puts on
that system's clothes — window frames, icon style, boot jingle
built from the visualizer's tones — and your 140 segments sit on
its desktop. It is a costume the entire building wears at once.

### How it works

On the OS Picker page, each OS gains a "Live in this OS" button
under its normal play area. Choosing it sets one shell-wide skin
key and reloads the current page in the new clothes. The left nav
becomes that era's menu, segment cards become its icons or
windows, and the boot sound plays once, quietly, only on the
switch. The Profile keeps a wardrobe list of every OS ever lived
in, with dates, so the collection can be completed like any other
set in the app. Switching back to the classic look is always one
tap in the same list, and no tool behaves differently underneath.

Skins touch only how things look and the one boot sound. Buttons
stay where muscle memory expects them, text stays readable, and a
skin that would shrink tap targets is not allowed. The fun is
recognition, not obstruction: your feed wearing the clothes of a
system you grew up with, still unmistakably your feed.

### Why only d5 can build it

A skin needs three wardrobes' worth of property: a picker that
already names and pictures the systems, a visualizer that can
supply a sound identity, and a whole shell full of surfaces worth
dressing. Outside this repo a theme is a color pair. Here the app
can pretend to be a computer because being many computers was
always its secret. The segments become the desktop icons only
because there are 140 of them, already catalogued.

### Full first-version spec

Screens: OS Picker gains the live-in button; every shell page
reads the skin; Profile gains the wardrobe list. Data: one key,
`d5:skin`, holding the current skin id, plus a wardrobe record of
ids and first-used dates. Skins are pure style sets keyed by a
class on the shell root. Rules: two skins ship first, classic and
one retro skin; a skin may change colors, borders, icon frames,
and the boot sound only; navigation order and labels never
change. Edge cases: a skin id the shell no longer knows falls
back to classic and says so once; sound plays only after a user
tap, never on page load; reduced-motion settings silence the
boot animation. Done means: switching skins on three different
pages keeps place, data, and readability, and the wardrobe
records both first uses after a reload.

## 21. Audio-Driven Shell — in full

### Concept

The Audio Visualizer already turns sound into motion inside its
own page. Audio-Driven Shell lets a little of that motion leak,
gently, into the rest of the building while your music plays. The
right rail breathes with the bass. Trending bars pulse on the
beat. Nothing jumps, nothing flashes, and reading always wins.
It makes the shell feel alive in the way a room with music feels
alive, which is exactly the feeling a social shell wants.

### How it works

On the visualizer page, a "Let the shell listen" switch starts
the mode. The visualizer's existing analysis writes one smoothed
level value, a few times a second, into one shared style
variable. Shell elements that opted in read that variable for a
slight scale on rail cards and a soft glow step on the trending
bars. The effect caps out at movements of a couple of pixels, so
text never swims. Closing the visualizer page eases the level
back to rest over a second instead of snapping off.

The switch is remembered, but the listening is not: each new
visit asks again with one tap, because sound should never start
itself. A small note in the rail says "Shell is listening" while
the mode runs, with the off switch right there, so the cause of
the motion is never a mystery. Users who prefer stillness never
see the motion at all, and their app is identical in every other
way. This is furniture that dances only when invited.

### Why only d5 can build it

Music-reactive shells exist as demos. A music-reactive social
app whose rails, trending lists, and feed all live in one written-
by-hand shell with a visualizer already on the tool list is a
different thing. The visualizer, the shell it would move, and
the design discipline to keep it subtle are all in this repo.
Elsewhere, the visualizer and the social app would be two
products negotiating through an embed and giving up.

### Full first-version spec

Screens: visualizer page gains the switch; right rail and
trending bars opt in; a listening note with off switch. Data: no
stored data beyond the remembered switch preference in one key,
`d5:shelllisten`; the live level is page state shared through one
style variable, never saved. Rules: updates are smoothed and
capped; movement stays within two pixels; the mode stops on
navigation away unless re-enabled. Edge cases: no audio source
means no motion and the note says it is waiting for sound;
reduced-motion settings disable the mode entirely with the
reason shown; multiple visualizer visits never stack writers.
Done means: playing a loud and a quiet passage moves only the
opted-in furniture, and switching off returns every element to
rest within a second.

## 22. Internet Boss Fight — in full

### Concept

A speed test normally ends the dullest way in software: three
numbers and an advertisement. Here the numbers get up and walk
into the arcade. Your ping becomes a boss's speed, your download
its armor, your upload its attack. Beating the boss in a game
saves a trophy stamped with today's date and your real measured
connection. Tomorrow you measure again, and the boss has changed,
because your internet has. It is a daily opponent made of truth.

### How it works

After a Speedtest run completes on its page, a boss card rises
under the results with the three stats translated into plain
words: "Fast hands. Thick armor. Weak hit." The player picks any
of three games to fight in. Each game shows the target plainly:
in Snake, outscore the armor number scaled by a fixed rule
printed on the card; in Pong, win by the margin its speed sets;
in TankBlaster, survive the attack rate it names. The scaling
rules are printed before the fight, never revealed after.

Winning writes a trophy record with the date, the three real
numbers, the game, and the result. Losing writes nothing but
offers a rematch or a fresh measurement. Trophies collect on the
Speedtest page as a cabinet, so a month of connections becomes a
row of beaten (or unbeaten, shown honestly in grey) bosses. A
very slow day makes an easy boss and a fast day makes a monster,
which is the joke and also exactly fair.

### Why only d5 can build it

The boss needs a speed test that is native, honest about what
the host accepts, and surrounded by games that save results into
the same store. This app ported its speed test faithfully,
including saying out loud when an upload cannot be measured,
and it owns the arcade next door. A speed-test site has no games.
A game site has no measurements. The boss fight is the two
introducing themselves, here, where both already live.

### Full first-version spec

Screens: Speedtest results gain the boss card and trophy
cabinet; three game pages gain a boss-target banner. Data: one
key, `d5:bossfights`, holding trophy records with date, ping,
download, upload, game id, result, and won flag for cabinet
display, where unbeaten bosses show only if the player saves the
attempt by choice. Rules: scaling rules are fixed constants,
printed on the card; a fight needs a same-day measurement; the
target never changes mid-fight. Edge cases: when upload cannot
be measured, the boss's attack uses a stated stand-in value and
the card says so, keeping the port's honesty rule; a game quit
early saves nothing; two tests in one day keep the first boss
unless the player chooses the new one. Done means: one measured
boss can be fought, beaten, and shelved with correct numbers.

## 23. SessionLock Escape Room — in full

### Concept

SessionLock began life as a Minecraft plugin that locks a
session. The Escape Room lets it lock the app itself, fairly.
Three corners of the shell are locked behind clues that only
this app could set, because each clue is a real question from a
real resident tool. Solving the room is a tour disguised as a
break-in, and the prize is simply the app, open again, with a
small ceremony where its Minecraft roots are honored.

### How it works

Once a day, from the Minecraft page, the player may start the
escape room. Starting it locks three nav entries — Tools, Play,
and Minecraft itself stays as the room's home — each showing a
lock card instead of its page. Each lock carries one clue drawn
from a resident: a CCNA question with three choices, a fraction
to reduce, a short repo word to guess letter by letter. Clues
are answered on the lock card without opening the locked area.

Each solved lock opens with its tool's name shown as the key.
Solving all three triggers the ceremony: the Minecraft page
shows the three keys, the date, and a line noting that
SessionLock once guarded real servers and now guards this.
Starting the room again the next day draws fresh clues. A "Give
up for today" button always exists, opens everything, and marks
the day unsolved. Nobody is ever truly locked out of their own
app, because an escape room you cannot leave is just a bug.

### Why only d5 can build it

The room needs a locking tool with real heritage, plus three
question-owning tools to lock doors with, plus a shell whose nav
can be honestly locked and unlocked from one store. The CCNA
quiz, the fraction logic, and Hangman all live here beside a
SessionLock that was born in Minecraft. Outside, an escape room
app invents its puzzles. This one's puzzles are the app's own
day job, which is why solving it feels like knowing the place.

### Full first-version spec

Screens: Minecraft page gains start and ceremony states; three
nav entries gain lock cards. Data: one key, `d5:escaperoom`,
holding the day's room with drawn clue ids, solved flags,
started date, and outcome. Clue answers are checked with the
owning tools' existing logic or data, never copied answers.
Rules: one room per calendar day; three fixed clue sources at
first; give-up always available and recorded honestly. Edge
cases: a room left half-solved at midnight closes as unsolved
and unlocks everything; clue sources with empty data that day
are swapped for a stated spare source; favorites and direct
links hit the same lock cards, so there is no side door. Done
means: a room can be started, solved clue by clue, given up on,
and ceremonied, across a simulated day change, with all locks
behaving the same by nav and by link.

## 24. d5lang Quest Book — in full

### Concept

Every homemade language dies the same death: nobody has a reason
to write in it. The Quest Book gives `d5lang` a reason that only
this app can give. Its quests are tiny broken programs whose
correct answers are computed by the app's own tools — a BMI
category, a metro fare, a reduced fraction. Fixing the program
means learning the language while standing inside the machine
the language was built to describe. The tutorial and the app
become the same thing.

### How it works

The Pseudocode Runner page becomes a quest book with a shelf of
quests in rising order. Each quest shows a short program with
exactly one line marked as broken, a statement of what the
program should print, and the tool whose logic decides the truth.
The player edits the broken line and runs the program with the
runner that already exists. If the printed value matches the
tool's value for the quest's fixed inputs, the quest is stamped
solved and the next unlocks.

Early quests fix a wrong number. Middle quests fix a wrong word
in a line that prints a category. Late quests fix a line that
reads a value the quest itself computed two lines earlier, so the
player meets real program flow in tiny doses. Every quest has one
hint that names the idea, never the answer. Solved quests can be
replayed freely, and the book keeps a plain record of which were
solved with a hint and which without, because both are fine and
the record should stay honest about it.

### Why only d5 can build it

The quests need a language, a runner in the browser, and a shelf
of tools whose logic can grade answers — and this repo dogfoods
its own language as a written principle, with the interpreter and
the runner already ported. A language tutorial elsewhere invents
toy truths. Here the truths are computed live by tools the
player used this morning. The language stops being a museum
piece the day its homework is graded by the calculator next door.

### Full first-version spec

Screens: quest shelf; quest page with program editor, run
button, expected-output line, and hint button. Data: one key,
`d5:quests`, holding solved quest ids, hint-used flags, and the
date solved. Quest programs and expected values are fixed data
in code; expected values are checked against the shared logic
helpers at load where a helper exists, so a helper change flags
a stale quest instead of misgrading. Rules: six quests ship
first; exactly one broken line each; running is unlimited; hints
are one per quest. Edge cases: an edit beyond the marked line
is allowed but the checker still only grades final printed
output; a program that never finishes is stopped by the runner's
existing limits and reported plainly; clearing progress keeps
solved programs readable in a past-quests view. Done means:
all six quests can be solved as intended, one deliberate wrong
fix fails honestly, and hint use is recorded correctly.

## 25. One Button, Whole App — in full

### Concept

Every super-app eventually needs a front door ritual: one small
daily moment that reminds you what the place is. "Do the d5" is
that ritual as a single button on the More page. Pressing it
gathers the living pieces scattered through this document — the
die, the weather, a ghost, the pet — into one short ceremony
that takes under a minute and ends by handing you your tool of
the day. It is the app introducing itself to you each morning,
using only things it already owns.

### How it works

The ceremony runs as one page with clear steps, each skippable.
First the Catalog Weather is read in words. Then the Dice Oracle
rolls or shows today's already-rolled tool. One ghost posts its
line with its source named, or the step honestly says no ghost
today. The pet, if one is alive, crosses the page and its family
trait is named. The ceremony ends with two buttons: open the tool
of the day, or close and go anywhere. Nothing in the ceremony can
fail loudly; each step either shows its piece or says in one line
why it has nothing today, because a morning ritual that errors is
a ritual nobody keeps.

Steps already done today are shown as done rather than repeated,
so pressing the button twice is a status page the second time,
not a second roll of the die. The ceremony takes its pieces from
the same keys their own features use. It owns nothing but the
order. That restraint is the design: the button is a conductor,
never another instrument.

### Why only d5 can build it

A ritual needs a household. This app has a catalog with health,
a die that picks real tools, a guestbook with a quotable past, a
pet with ancestors, and a More page where such a button belongs,
all sharing one store the ceremony can read in one breath. Any
single-purpose app pressing its one big button can only open
itself. This one opens a day. The button is small precisely
because the pile behind it is large, and only this repo has the
pile.

### Full first-version spec

Screens: one ceremony page reached from a single More-page
button; steps stacked in fixed order with skip and close always
visible. Data: no new key. The ceremony reads the weather
summary, the oracle key, the ghost record, and the pet records,
and writes only through those features' own actions, such as the
oracle's daily roll. Rules: three steps ship first — weather,
oracle, tool-of-the-day handoff; ghost and pet steps join when
their features exist, and the page hides absent steps entirely
instead of showing locked boxes. Edge cases: a day with no
weather summary shows that step's honest closed line; pressing
the button again the same day shows done states; leaving mid-
ceremony changes nothing beyond steps already taken. Done means:
one press on a fresh day and one on a finished day each show the
right steps, and the handoff opens the same tool the oracle
picked, after a reload.

## Closing note for Part II

Read together, the 25 full entries make one argument from 25
directions: d5's advantage is not any single tool. It is that all
of the tools, the catalog, the history, the trip, the pet, the
money, the server toys, and the little language already live in
one house with one shared shelf of state. Every idea above is a
door cut between two rooms that already exist. Cutting doors is
cheap. Owning both rooms is the rare part, and that part is done.

---

# Part III — Deep-dive addenda

Each addendum below adds the same four things to its idea: a worked
example told step by step, the numbers a builder would otherwise have
to invent, the honest ways it can fail, and where it grows after the
first version. Together with Part I and Part II, every idea now stands
on its own at full length.

## Addendum 1 — Segment Fusion Lab

Worked example: on Monday you save "Metro Snake." On Tuesday the shelf
shows it with your best stations count, 9. You play at lunch. The board
deals Kudanshita first, cheap, then a dear station out of order costs
you one length and the ticket line at death reads exactly why your
score is 340 and not 390. That ticket, not the score, is what you send
a friend, because it explains itself. Numbers: out-of-order penalty
equals the fare difference rounded down; Hangman tax is 10 cents per
wrong letter, capped at the debt itself so a game can never invent a
bigger debt than the real one; 2048 ladder has twelve steps, one per
category, then years, then the winning slug. Failure modes: two
keyboard-hungry tools on one page is the real risk, answered by the
ownership note in the spec; a saved fusion whose tool is later renamed
must show its old name struck through, never silently point elsewhere.
Growth: a weekly fusion voted in by the Parliament, and fusions saved
as postcards (idea 17) so a pairing can travel in a link.

## Addendum 2 — Debt Duels

Worked example: you owe Jonas 6 euros for pizza. Setup names the 6
euros, the 50 cent tax, and Pong. Jonas wins 12 to 9. The settlement
writes 6.50 from you to Jonas, note attached, and the group pot shows
0.50. Next month the pot pays for napkins and nobody remembers why it
exists until they open the entry and read the duel. Numbers: games are
capped at about three minutes by their existing rules; the tax is
fixed, never a percentage, so small and large debts feel the same
pinch; a duel may only be offered on balances between 1 and 50 euros,
because duelling over rent is not fun. Failure modes: sore losers are
handled by never forcing rematch and by the plain Pay button always
sitting beside the duel button; pass-the-phone turn confusion is
answered by naming the player on screen before every turn. Growth:
best-of-three mode, duel history per person, pot goals ("duel tax
funds the next pizza") written as a note target on the pot.

## Addendum 3 — Plugin Parliament

Worked example: AntiCheat proposes kicking after 3 flags. You open the
tool and see the 5 it has today. Autosaver votes yes because stricter
safety means cleaner saves. Horden votes no because kicks shrink its
waves. The vote ties. As speaker you pass it. For seven days BedWars
shows "Parliament rule: kick after 3 flags," and on day eight the old
5 returns and the rule moves to old laws with its vote count kept.
Numbers: seven-day laws; one-day lock after failure; six members ship
first — AntiCheat, Autosaver, Horden, ChestSpawner, SessionLock, and
QuestSystem — because each has exactly one obvious number to govern.
Failure modes: two laws fighting over one number is answered by
newest-wins with the older shown as replaced; a law whose tool is
never opened still expires on time, because expiry is by date, not by
visit. Growth: members gain second proposals, laws can be repealed by
a fresh vote, and the old-laws list becomes a small constitution page.

## Addendum 4 — Fraction Kitchen

Worked example: pancakes for 2 becomes pancakes for 6. Two thirds of a
cup of flour times three is the first question. You type 6/3 and the
kitchen refuses it kindly: right amount, not reduced. You type 2 and
the flour pours. Later you burn the sugar. The finished plate has one
burn, no star, and your pet eats it anyway and is pleased, because
pets are not critics. Numbers: recipes hold 4 to 6 ingredients; scale
factors come only from guest counts 1 to 8 divided by the recipe's own
serves count, so every question is a real kitchen question; a star
needs zero burns, a served dish allows up to two. Failure modes:
children meeting mixed numbers meet them as improper fractions first,
which the hint names in words; a recipe whose amounts all scale to
whole numbers at a given guest count is still worth cooking, and the
kitchen says when a round will be an easy one before it starts.
Growth: seasonal recipes, a recipe written by the user from their own
fractions, and dishes named on the pet family tree (idea 15).

## Addendum 5 — Dice Oracle

Worked example: Monday the full die picks CCNA Quiz, a tool you have
avoided for a year. One question later the day is kept and you learned
what a subnet is, against your will. Wednesday you miss Tokyo Metro.
Thursday's die has fewer faces and picks Snake, which feels like the
app forgiving you in public. By Sunday the strip shows five kept, one
missed, one rest, and the week feels honestly described. Numbers: die
sizes step 6, 12, 20, full; moving up needs one kept day, moving down
one missed day, so recovery is always one good day away; the strip
shows 30 days because a month fits on a Profile without scrolling.
Failure modes: a pick landing on a tool the user hates is answered by
one free reroll per week, recorded as a reroll so the strip stays
honest; timezone travellers get the day of the device, stated on the
card, never a lecture. Growth: oracle streaks shown on postcards,
seasonal dice, and an oracle that learns which categories you avoid
and quietly weights them, with the weighting printed on the card.

## Addendum 6 — Stream Your Own App

Worked example: Tuesday you set a Snake best of 142. With auto-clip
on, your channel gains "New Snake best: 142" before you have even
left the game. Friday a duel lands. Sunday the weekly card reads:
"3 tools, best 142, loudest clip: the duel." You pin the duel. A
month later the channel is a diary you never sat down to write.
Numbers: clip cap 200, weekly card built from the last 7 days,
headline built from tool name plus its own saved result words, never
from invented commentary. Failure modes: clipping everything makes a
noisy channel, so only personal bests and settled events clip at
first, a rule printed on the switch; a week with no clips still gets
its card, because quiet weeks are part of a life. Growth: polls
closed by later clips, channel postcards, and a yearly card built
the same honest way from the weekly ones.

## Addendum 7 — The 57-Tool Toolathlon

Worked example: you start on a train. Calculator, BMI, Bruch fall in
four minutes. You stall for two days at a tool you dislike, and the
run waits without nagging, because waiting is the design. You finish
on a Sunday night and the screen tells you your slowest tool was the
one you now like most, which is usually true. Numbers: 57 actions, 1
per tool, no repeats; marathon has no clock limit, sprint ends at
midnight; slowest-three is computed from time between a tool becoming
current and its done mark, across sessions, stated on the finish
screen. Failure modes: a tool whose action needs another person,
like a duel, counts a solo equivalent action instead, and the action
text says which; updating the catalog mid-run never moves the track,
by the frozen-order rule. Growth: category marathons (all Minecraft,
all learning), team relays on one device, and a yearly Toolathlon
week with its own champions list.

## Addendum 8 — Anti-Feed

Worked example: first open says 131 of 140 unseen. A week of lunch
breaks takes it to 96. The cards keep surprising you: a VPN client,
a volcano website, a plugin that removes sandstone. By 40 unseen you
know the repo better than its README taught you. At zero, the feed
congratulates you once and turns into least-recently-visited, which
is quietly useful forever. Numbers: counter always shows unseen of
catalog total; mixing is round-robin across the 12 categories; the
Sunday line needs at least 1 visit that week or stays silent.
Failure modes: marking visits on card tap would reward back-button
cheating, so the mark waits for page load; very fast clicking still
counts, because seeing a page briefly is still seeing it, and the
feed is an invitation, not an exam. Growth: unseen-only Toolathlon
mode, friend postcards comparing unseen counts, and a yearly reset
that is offered, never forced.

## Addendum 9 — 2048: Segments Edition

Worked example: two `games` tiles merge into `websites`, two of those
into a year tile, and for the first time the abstract ladder clicks:
you are climbing from kinds of things toward moments in time. Your
winning run ends one step short, and the game-over screen names the
oldest segment you failed to reach, which you then open and read out
of pure spite. That reading is the design working. Numbers: ladder
length equals 12 categories plus distinct arrival years present in
the catalog, capped so a game stays winnable, with the cap printed
under the board; spawn odds copy the classic tool exactly. Failure
modes: two categories with near-equal rarity make a bad rung, so the
ladder order is fixed by hand in code, not computed live; a segment
renamed later changes only its label, never a saved game's tiles.
Growth: a Minecraft-only ladder, tiles that show tiny segment colors,
and the winning tile saved as a postcard.

## Addendum 10 — Catalog Weather

Worked example: a new segment lands as source-only. Next morning the
sky over its category gains rain, count plus one, and the list behind
the raincloud names the newcomer first. When its port ships, the rain
lifts. Without opening a single report, everyone who glances at More
knows the ecosystem got healthier this week. Numbers: sunshine needs
zero dead embeds; rain counts source-only per category; fog appears
at 1 stale reference; storm means the summary and the catalog total
disagree. Thresholds are printed under the card, always. Failure
modes: a hand-written summary can rot, answered by the generated-date
line and the climate joke after 30 days, which is funny precisely
because it is a real warning; weather must never be generated from
numbers nobody can trace to a segment list. Growth: generated
summaries from the checker, weather history kept monthly, and
storm alerts echoed into the One Button ceremony (idea 25).

## Addendum 11 — Error Museum

Worked example: you enter the Empty-Source room expecting nothing
and find two exhibits, lovingly plaqued. One is an empty folder kept
through every merge. The plaque says what it was meant to be and
that keeping an intention is also preservation. You leave with the
room complete and a slightly changed idea of what a museum is for.
Numbers: rooms equal the distinct reason families present, counted
live; badge needs every source-only slug visited; the guided path
orders rooms from nearly-runnable to empty, a fixed order in code.
Failure modes: keyword grouping can misfile an exhibit, so each room
page shows its grouping rule in small type where a correction can
start; an exhibit whose reason text changes keeps its visited mark,
because the visit happened. Growth: guest plaques written by the
maintainer per room, a "most likely to escape next" shelf voted by
visits, and escapees celebrated on the Minecraft page, tools again.

## Addendum 12 — Hangman from the Repo

Worked example: the board shows six blanks and a category hint,
Learning. You guess your way to a plugin-adjacent school tool you
have never opened. The solved card offers its page. You open it,
stay eleven minutes, and the game has done the job a tour guide
never could: it made you curious by making you lose a little first.
Numbers: pool is all catalog names; names under 4 letters are given
their first letter free so tiny names stay fair; category counts on
the collection line use catalog totals, always current. Failure
modes: names with digits or mixed scripts are shown exactly and
guessed letter by letter with digits given free, stated before the
round; solving everything empties the pool, at which point the game
says so and resets with pride, keeping the collection. Growth:
words from trip content in both languages, timed rounds, and a
daily repo word shared by everyone on the same date.

## Addendum 13 — Segment Sorting Puzzle

Worked example: the shelf deals a VPN, a volcano site, and ten
plugins. You file nine cleanly and send a learning tool to
utilities, costing two seconds. The summary explains its true home
in one line and you can feel the category system click. Next round
you are faster, not because you memorised answers, but because the
neighborhoods now have shapes. Numbers: 12 cards, 12 bins, 2-second
errors, best time kept to the second; Zen mode hides the clock and
keeps only filed counts. Failure modes: hints that give the
category away make a dull card, so a hint may name stack or age,
never the category word itself; near-duplicate names are kept
apart by the dealing rule in the spec. Growth: daily shelf shared
by date, category streaks, and a hard mode dealing source-only
segments whose hints come from their museum plaques (idea 11).

## Addendum 14 — Ghost Guestbook

Worked example: your third entry of the month lands and above it,
quietly, a ghost signs in with the first line of a years-old README
and its year. You tap through, read a project you never knew
existed, and answer the ghost with the composer's normal reply.
The book now holds a conversation across the repo's own timeline,
started by you, joined by its past. Numbers: 1 ghost per 3 real
entries, 1 line per ghost, return after 30 days only if unanswered;
answered ghosts never repeat. Failure modes: a README first line
that is a badge or an image link makes a bad ghost, so lines
starting with markup are skipped for the next readable line, and
the plaque still names the source; ghosts must never outnumber
real entries on any screen. Growth: ghosts from the trip content,
anniversary ghosts on their commit month, and a ghost album
beside the poem album on the Profile.

## Addendum 15 — Tamagotchi Family Tree

Worked example: Momo lives 21 days, loves Snake, and dies of old
age on a Sunday. The tree gains its first ancestor. The new egg,
Pip, inherits "loves Snake." A week later you play Snake for your
own reasons and Pip is visibly happier, and you realise the pet
has been quietly shaping which games you open. That gentle loop
is the feature. Numbers: 1 trait per generation; bonus once per
day per loved game; fear outgrown after 10 happy days; lifespan
counted in calendar days from the pet's own dates. Failure modes:
a trait pointing at a game later removed fades to a keepsake line
instead of breaking the pet page; very short lives are recorded
without jokes at their expense. Growth: grandparents visible two
generations up, dishes inherited from the kitchen, and family
postcards that carry the whole tree in one link.

## Addendum 16 — Time-Capsule Notes

Worked example: in January you seal a note: "Opens when Snake
reaches 150." You forget it completely, which is the system
working. In March a good run crosses 150, NoteNest shows a ready
mark, and January-you gets the last word. The note's kept history —
sealed date, condition, earned date — makes it feel less like a
file and more like a letter that travelled. Numbers: 3 condition
types; checks on app load and after any tool save; best score, not
session score, for game conditions, printed at creation so there
is no argument later. Failure modes: a condition set impossibly
high is the user's poetry, not a bug, but the list always shows
current progress toward it where a number exists, so hope stays
informed; encryption is never weakened for capsules — a ready
capsule still opens through the normal decrypt path. Growth:
capsules for other people on the same device, chained capsules
that open each other, and capsule conditions from the Toolathlon.

## Addendum 17 — Save-File Postcards

Worked example: your postcard reads Toolathlon 31 of 57, pet Pip
aged 9 days, Museum 2 rooms, Snake best 142, Duels won 1, saved
today. You send the link in a chat. Your friend opens a card, taps
"Beat this" on the Snake line, and is playing in ten seconds. The
postcard did what screenshots do, except it is alive at the edges.
Numbers: 5 facts, fixed order, date always shown; missing facts
print "not started," never zero, because zero is a claim and
"not started" is the truth. Failure modes: hand-edited links are
marked as edited when values fail simple sanity checks, printed
on the card; links are long by nature, so the builder shows the
copyable link once and plainly, with no shortening of the postcard
by the shortener itself. Growth: postcard themes from OS skins,
yearly postcards built automatically, and reply postcards.

## Addendum 18 — Trip Inside the App

Worked example: a food stop on the trip pairs with the Fraction
Kitchen and one sentence about scaling lunch for a makerspace.
You tick the stop after the real visit. The kitchen card unlocks
inside the trip page, you cook the dish that evening for six, and
the trip has followed you home into the app. Numbers: 1 pair per
checklist item, or an honest no-pair line; progress counted per
tab in both languages; pairing reasons stay under 20 words so the
itinerary stays readable. Failure modes: a pair that only makes
sense in one language gets its own sentence per dataset rather
than a forced translation; unticking re-locks but keeps visited-
once, because the day happened even if the tick was a mistake.
Growth: pairs chosen by Anti-Feed unseen status, a walked-trip
postcard, and maintainer notes added per stop over the years.

## Addendum 19 — Diff Poetry

Worked example: today's poem takes one line each from a hosting
project, a chat project, and a SaaS site in the same category.
Read together they accidentally tell the story of trying to put
things on the internet. You keep it. A month later your album
holds twenty small true things the repo said about itself, chosen
by nobody's algorithm but your own taste. Numbers: 3 lines, 1
category, 120 characters per line with cuts shown; new poem draws
from the day's fetched pool only, so poems never repeat a line
within a day. Failure modes: three dull lines make a dull poem,
and the honest answer is the New poem button, not editing lines
into beauty; lines containing links or badges are skipped like
bad ghost lines. Growth: poem postcards, a printed yearly
anthology page, and poems read aloud as the weather step of the
One Button ceremony.

## Addendum 20 — OS Picker Shell Skins

Worked example: you choose a chunky retro OS. The feed grows window
frames, your segments become desktop icons, and a small boot sound
plays once. It is funny for ten seconds and then simply pleasant:
your app, wearing your childhood. A week later the wardrobe shows
two systems lived in, and completing the set becomes a quiet goal.
Numbers: 2 skins first; boot sound under 1 second; skin class on
the shell root only, so tool internals are never restyled by
accident. Failure modes: skins that fight readability lose — text
contrast and tap size are checked against the classic skin before
a skin ships, and the check is part of done, not taste; sound never
autoplays on load, only on the tap that chose it. Growth: one new
skin per OS in the picker over time, seasonal skins, and skin
postcards that dress the card to match.

## Addendum 21 — Audio-Driven Shell

Worked example: you put an album on and open the visualizer. With
listening on, the rail breathes almost below notice. A loud chorus
lifts the trending bars a pixel. You switch to reading the feed and
forget the motion entirely until the quiet track, when the room
settles. Software rarely knows how to be background. This does.
Numbers: level written a few times a second, smoothed so no single
spike moves anything; motion capped at 2 pixels and one glow step;
ease-back to rest takes about 1 second after the page closes.
Failure modes: motion that distracts is a bug by the spec's own
words, so every opted-in element must pass a simple test — text on
it stays readable at peak level; sharing one variable means two
writers would fight, so only the mounted visualizer may write.
Growth: per-surface opt-ins, a calm mode that only moves on song
changes, and skins (idea 20) whose windows sway instead of cards.

## Addendum 22 — Internet Boss Fight

Worked example: Monday's test is bad, so Monday's boss is a
pushover and you beat it in Snake before coffee. Friday fibre
returns, the boss grows armor, and it beats you twice. The cabinet
shows both days honestly. In a month the cabinet reads like a
diary of your street's infrastructure, written in trophies.
Numbers: targets derive from the day's ping, download, and upload
by fixed formulas printed on the boss card; one boss per day
unless replaced by choice; cabinet keeps every trophy, oldest
scrollable, none deleted. Failure modes: an unmeasurable upload
uses the stated stand-in and says so, carrying the speed test
port's honesty into the game; sandbagging a test to farm an easy
boss is allowed and harmless, because the trophy prints the real
numbers it was won against. Growth: weekly boss rush of the last
seven days, game-specific titles, and cabinet postcards.

## Addendum 23 — SessionLock Escape Room

Worked example: you start the room after dinner. Tools lock behind
a CCNA question you answer wrong once, then right. Play locks
behind a fraction that takes two tries. Minecraft's own door
wants a repo word, and solving it feels like the building letting
you back into its oldest room. The ceremony names SessionLock's
Minecraft birth, and you close the app having toured three tools
without opening any of them directly. Numbers: 1 room per day, 3
locks, unlimited tries with no penalty beyond time, give-up
always one tap away. Failure modes: a lock whose clue source has
no fresh question that day swaps to the stated spare source
instead of repeating yesterday's clue and calling it new; the
room never locks Profile or the give-up path. Growth: rooms
written from Parliament laws, two-player pass-and-play rooms,
and a monthly room built from the user's most-avoided tools.

## Addendum 24 — d5lang Quest Book

Worked example: quest three shows a program that should print a
metro fare and prints the wrong one because one line adds where
it should multiply. You have used the Tokyo tool, so your hands
know before your head does. The runner prints, the stamp lands,
and the next quest opens on a line that reads a value computed
above it — your first real program, disguised as homework for a
calculator. Numbers: 6 quests, 1 broken line each, 1 hint each,
unlimited runs; expected values are rechecked against the logic
helpers at load. Failure modes: a helper that legitimately
changes will make a quest unpassable under the old expectation,
so the load check flags stale quests on screen instead of
letting players blame themselves; hints name the idea and never
the characters to type. Growth: quest packs per category, user-
written quests checked against tools, and a final quest whose
program operates the One Button ceremony in miniature.

## Addendum 25 — One Button, Whole App

Worked example: 7 in the morning, one press. Weather: sunshine,
rain over one category. The die had already chosen NoteNest, so
the ceremony says so instead of rolling again. A ghost signs its
line. Pip crosses the screen. Two buttons wait: open NoteNest,
or close. Ninety seconds after waking, the app has told you its
health, its past, its pet, and its plan for you, in that order.
Numbers: under 1 minute end to end; 3 steps first, 5 when ghosts
and pets join; second press the same day is a pure status view
and writes nothing new. Failure modes: any step that would need
to invent content shows its honest closed line instead, because
a ritual built on made-up weather teaches people to ignore the
ritual; the ceremony never auto-opens a tool, since the last
choice of the morning belongs to the person. Growth: spoken
ceremony using the visualizer's tones as chapter marks, seasonal
openings, and a yearly ceremony that reads the whole year in the
same five breaths.

## Final word

Twenty-five doors, all cut between rooms this house already has.
Build the cheap doors first, live with them, and let the house
tell you which hallway it wants next. That is how the pile became
an app in the first place: one honest connection at a time,
nothing deleted, everything somewhat connected.
