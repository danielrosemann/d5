# d5 — the super-app

SolidJS shell (fine-grained reactivity, no virtual DOM), built with Vite +
`vite-plugin-solid`. Twitter-like 3-column layout: left nav, center timeline,
right rail. This is the only shell; the retired framework-free version lives
in `archive/app-static/`.

## What lives here

- `src/App.jsx` — hash router (`#/`, `#/explore`, `#/segments`, `#/segment/<slug>`,
  `#/tools`, `#/tool/<id>/<arg>`, `#/play`, `#/minecraft`, `#/profile`, `#/more`,
  `#/following`, `#/go/<code>`), feed home, composer, rails, library shelf,
  project detail with embed/README, tool pages.
- `src/tools/CalcTools.jsx` — Calculator, BMI Rechner, Klasse Bruch,
  Tokyo Metro Pricing, Kilometerzähler, Wetter Daten Analyse.
- `src/tools/Games.jsx` — Snake, Tic-Tac-Toe, Ping Pong, Hangman,
  Guess the Number, 2048, TankBlaster, Tamagotchi, Audio Visualizer,
  Theme Park Tycoon.
- `src/tools/McGames.jsx` — BedWars, BuildFFA, ClanWars (native web rewrites).
- `src/tools/Apps.jsx` — Guestbook (BBCode), Login Demo, Link Shortener
  + `#/go` resolver.
- `src/tools/Apps2.jsx` — Splitwise, Speedtest, Sortier-Planer, ToDo,
  NoteNest (AES-GCM), Edge-Payload-Decoder.
- `src/tools/McTools.jsx` — SessionLock, Tablist, Autosaver, BroadcastRestart,
  ChestSpawner, RandomItem, QuestSystem, Lobby, DirectServerConnect, Elytra,
  Horden, MinigameTemplate, AntiCheat, RoleSync, SandstoneRemover, ArenaAutoReset,
  LocateStructure, TNTRemover, VoiceChat, HelloWorld, Pseudocode Runner.
- `src/tools/McMisc.jsx` — PillarsOfFortune, ApocalypseUnleashed, Hearthrift,
  RealmOfWonders, Challenges, Streuland Invites.
- `src/tools/Trip.jsx` + `src/trip-data.js` — Trip to the Makers, all 7 tabs,
  EN/DE, checklist state in localStorage.
- `src/tools/Stream.jsx` — Stream Studio (channel, live chat, predictions,
  polls, clips, VODs).
- `src/logic.js` — pure tool logic (calc/bmi/fractions/tokyo/verbrauch/
  wetter/pseudo).
- `src/store.js` — shared localStorage helpers (`d5:` prefix).
- `src/catalog.js` — gone; the registry is `public/catalog.json`, fetched once
  at startup. Same file the speedtest probes and `tools/check.py` validate.
- `public/trip-assets/` — the 4 trip images (single copy).
- `public/launch/d5-launch-1x1.html` — the 1:1 launch film, linked from More.
- `vite.config.js` — dev middleware serves `/segments/...` from the repo root
  so embeds and README fetches work.
- `server.py` — dependency-free production server: `dist/` at `/`,
  `segments/` at `/segments`. Used by `npm run preview` and the Dockerfile.

## Run

Requires Node.js 18+:

```powershell
npm run dev
```

Then open http://localhost:5173/ in your browser.

Production build served the same way the Dockerfile serves it:

```powershell
npm run build
npm run preview
```

## Notes

- Timers, intervals, `requestAnimationFrame` loops and keyboard listeners are
  cleaned up with `onCleanup`, so leaving a tool page never leaks a loop.
- All persistence keys match the retired shell (`d5:*`, `d5_fav`, `d5_recent`,
  `d5-trip-checklist`, …), so existing favorites, recents and posts survive
  the unification.
- `#/go/<code>` shortlinks resolve the same way (visit counter + redirect).
