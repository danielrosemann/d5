# d5 — the super-app

Vanilla-JS shell (no framework, no build step, zero dependencies), served
directly by `d5stack/server.py`. Twitter-like 3-column layout: left nav, center
timeline, right rail. This is the only shell; the retired framework-free
prototype lives in `archive/app-static/`, and the SolidJS+Vite generation
before this one survives only in git history.

## What lives here

- `d5stack/src/App.js` — hash router (`#/`, `#/explore`, `#/segments`, `#/segment/<slug>`,
  `#/tools`, `#/tool/<id>/<arg>`, `#/play`, `#/minecraft`, `#/profile`, `#/more`,
  `#/following`, `#/go/<code>`), feed home, composer, rails, library shelf,
  project detail with embed/README, tool pages.
- `d5stack/src/tools/CalcTools.js` — Calculator, BMI Rechner, Klasse Bruch,
  Tokyo Metro Pricing, Kilometerzähler, Wetter Daten Analyse.
- `d5stack/src/tools/Games.js` — Snake, Tic-Tac-Toe, Ping Pong, Hangman,
  Guess the Number, 2048, TankBlaster, Tamagotchi, Audio Visualizer,
  Theme Park Tycoon, Orb Runner, OS Picker, Action Shooter, CCNA Quiz, Dice.
- `d5stack/src/tools/McGames.js` — BedWars, BuildFFA, ClanWars (native web rewrites).
- `d5stack/src/tools/Apps.js` — Guestbook (BBCode), Login Demo, Link Shortener
  + `#/go` resolver.
- `d5stack/src/tools/Apps2.js` — Splitwise, Speedtest, Sortier-Planer, ToDo,
  NoteNest (AES-GCM), Edge-Payload-Decoder.
- `d5stack/src/tools/McTools.js` — SessionLock, Tablist, Autosaver, BroadcastRestart,
  ChestSpawner, RandomItem, QuestSystem, Lobby, DirectServerConnect, Elytra,
  Horden, MinigameTemplate, AntiCheat, RoleSync, SandstoneRemover, ArenaAutoReset,
  LocateStructure, TNTRemover, VoiceChat, HelloWorld, Pseudocode Runner.
- `d5stack/src/tools/McMisc.js` — PillarsOfFortune, ApocalypseUnleashed, Hearthrift,
  RealmOfWonders, Challenges, Streuland Invites.
- `d5stack/src/tools/Trip.js` + `d5stack/src/trip-data.js` — Trip to the Makers, all 7 tabs,
  EN/DE, checklist state in localStorage.
- `d5stack/src/tools/Stream.js` — Stream Studio (channel, live chat, predictions,
  polls, clips, VODs).
- `d5stack/src/logic.js` — pure tool logic (calc/bmi/fractions/tokyo/verbrauch/
  wetter/pseudo/dice).
- `d5stack/src/store.js` — shared localStorage helpers (`d5:` prefix) + HTML escaping.
- `d5stack/src/catalog.js` — gone; the registry is `d5stack/public/catalog.json`, fetched once
  at startup. Same file the speedtest probes and `d5stack/tools/check.py` validate.
- `d5stack/public/trip-assets/` — the 4 trip images (single copy).
- `d5stack/public/launch/d5-launch-1x1.html` — the 1:1 launch film, linked from More.
- `d5stack/server.py` — dependency-free server: `d5stack/index.html` + `d5stack/src/` for the
  shell, `d5stack/public/` at `/`, `d5stack/segments/` at `/segments`. Used locally and
  by the Dockerfile (single Python stage, no Node).

## Run

Requires only Python 3:

```powershell
cd d5stack
python server.py
```

Then open http://localhost:3000/ in your browser. There is no build step:
the browser loads `src/*.js` ES modules directly. `$env:PORT=4000; python
server.py` serves on another port.

## Notes

- Every tool view mounts into a container and returns a cleanup function, so
  timers, intervals, `requestAnimationFrame` loops and keyboard listeners are
  torn down on navigation — leaving a tool page never leaks a loop.
- All persistence keys match the previous shells (`d5:*`, `d5_fav`, `d5_recent`,
  `d5-trip-checklist`, …), so existing favorites, recents and posts survive
  the unification.
- `#/go/<code>` shortlinks resolve the same way (visit counter + redirect).
