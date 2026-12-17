# d5 — Vision

I tinkedered the last few weeks on this. Thats why no other commits were made :D

## Why d5 exists

Years of experiments, tools, games, dashboards, bots, plugins, and sites —
each started alone, each with its own repo, README, and license — should
be one living app, not a folder of silos. d5 is a super-app ecosystem in
the Twitter/WeChat sense: one connected app whose surfaces are the merged
projects, so a guestbook post, a shared link, a split bill, a note, and a
game score all live in the same place and can reference each other.

## Principles

1. **One app, many surfaces.** The SolidJS shell in `app/src/` is the
   app; `app/segments/` supplies its surfaces — embedded web segments,
   native features under `#/tools`, and source-view surfaces for the
   rest. The catalog is the registry that ties them into one ecosystem,
   not a directory of links.
2. **Everything somewhat connected.** Native features already share
   state through `localStorage` keys under the `d5:` prefix
   (`app/src/App.jsx` and `app/src/store.js` `storeGet`/`storeSet`).
   The direction is toward real shared layers — profiles, feed, graph,
   sharing — on top of that current single-device glue.
3. **Preserve everything.** Nothing is deleted to make room for the new.
   Original commits, authors, and dates stay in `git log`; side branches
   live on under `refs/projects/<project>/`. Porting adds a new runnable
   form; it never deletes the original.
4. **Honest status.** `docs/INTEGRATION.md` says per project what runs,
   what was ported, and what is still standalone (planned rewrites: Java
   plugins → browser game, Python apps → the app, websites → the app).
   “Integrated” means verified, not assumed.
5. **Dogfood the language.** `app/d5lang/` exists because porting kept
   hitting the same pain. The early D5 port of the app is preserved
   under `archive/d5lang-port/` — the language and the super-app grow
   together.

## Where it is going

- Finish the per-project rewrites listed in `docs/INTEGRATION.md` so the
  “standalone for now” backlog keeps shrinking and more surfaces become
  first-class features.
- Deepen the connective tissue: shared profile over the existing login
  demo, cross-feature references over the `d5:` store, then a server-backed
  layer (feed, graph, sync) when that becomes the constraint.
- Keep the single shell honest: one registry (`app/public/catalog.json`),
  one toolset, status claims verified by `app/tools/check.py`.
- Keep `README.MD` as the concatenated project index and `ALL-LICENSES.md`
  as the license collection, so a fresh clone answers “what is this, who
  wrote it, under what terms?” without archaeology.

## Open ideas nobody else can build

These only work because d5 already owns all the pieces at once: 140
preserved projects, 57 native tools, one shared `d5:` store, the feed
shell, and its own language. Another app would have to build the whole
pile first.

### Cross-tool collisions

- **1. One fake Minecraft server.** Run BedWars, QuestSystem, AntiCheat,
  Horden, VoiceChat, and SessionLock together in one persistent browser
  server instead of as separate simulations. AntiCheat can kick you from
  BedWars. A quest reward is RandomItem loot. Horden waves attack your
  ClanWars base while you are offline.
- **2. One cross-tool economy.** One currency earned everywhere and spent
  everywhere. Snake points buy Pong shop upgrades. Theme Park Tycoon
  profit funds Stream Studio predictions. A Splitwise debt spawns a Horden
  enemy named after the person who owes you money.
- **3. Ghost multiplayer.** Every game records your inputs. Tomorrow your
  Pong, TankBlaster, or BuildFFA opponent is yesterday's you. The
  leaderboard is just you, getting older and better.
- **4. Feed posts that are programs.** A post can be a tiny `d5lang`
  script. Scrolling past it runs it: it can feed your Tamagotchi, move
  money in Splitwise, or change the next game. Posts do things, not just
  say things.

### Preservation as gameplay

- **5. Repo archaeology dungeon.** The 140 segments as a playable map.
  Embedded segments are open rooms, native ports are cleared rooms, and
  source-only segments are locked doors that show their `sourceWhy()`
  reason. `check.py` is the final boss. The save file is the catalog
  itself.
- **6. Time machine for the whole app.** One global rewind, not per-tool
  undo. Every `d5:` write is versioned like git, so the entire super-app
  — feed, notes, game states, trip checklist — can be scrubbed back to
  last Tuesday and branched from there.
- **7. Follow segments, not people.** Follow `calculator` or `bedwars` and
  their source changes appear in your Following feed as posts. The repo
  history becomes the social network.

### Faithful-port quirks as features

- **8. The dead ops grimoire.** Calculator ops 22/23 were dead code in the
  original and BMI has the 24.9–25 gap. Make the preserved bugs collectible
  spells and hidden rooms. Only d5 kept the bugs on purpose, so only d5 can
  gamify them.
- **9. Commute simulator from spare parts.** Tokyo Metro Pricing,
  Kilometerzähler, and Wetter Daten Analyse were never meant to meet. Plan
  a fictional Tokyo commute where the weather changes the price and your
  real car consumption judges you.
- **10. Goose and Zimbu mirror dimension.** The archived `.goose` and
  `.zimbu` mirrors become a toggle on any segment: read the same project
  in its parallel-universe language. A "what if this had been written in
  Zimbu" button.

### d5lang everywhere

- **11. One script automates the whole app.** A `d5lang` script can span
  tools: when the ToDo "Buy milk" is completed, feed the Tamagotchi, post
  it to the Guestbook, and shorten the receipt link. Automation inside one
  app, in a language the app itself invented.
- **12. A Tamagotchi that lives in the shell.** It does not live on its
  tool page. It wanders the left nav, sleeps on your Profile, steals Stream
  Studio chat messages to eat, and dies if you ignore the app itself, not
  just its page.

First to build: the one fake Minecraft server, the cross-tool economy, and
the repo archaeology dungeon.

## Non-goals

- Not a rewritten history: project commits keep their original hashes; the
  combined timeline is a mirror of branches, not a re-timestamped squash.
- Not slimming the repo for its own sake. Size is the cost of preservation;
  see `memory.md` § “Gotchas” before proposing deletions.
