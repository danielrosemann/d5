# d5 — the super-app

SolidJS shell (fine-grained reactivity, no virtual DOM), built with Vite +
`vite-plugin-solid`. Twitter-like 3-column layout: left nav, center timeline,
right rail. This is the only shell; the retired framework-free version lives
in `archive/app-static/`.

## What lives here

- `app/src/App.jsx` — hash router (`#/`, `#/explore`, `#/segments`, `#/segment/<slug>`,
  `#/tools`, `#/tool/<id>/<arg>`, `#/play`, `#/minecraft`, `#/profile`, `#/more`,
  `#/following`, `#/go/<code>`), feed home, composer, rails, library shelf,
  project detail with embed/README, tool pages.
- `app/src/tools/CalcTools.jsx` — Calculator, BMI Rechner, Klasse Bruch,
  Tokyo Metro Pricing, Kilometerzähler, Wetter Daten Analyse.
- `app/src/tools/Games.jsx` — Snake, Tic-Tac-Toe, Ping Pong, Hangman,
  Guess the Number, 2048, TankBlaster, Tamagotchi, Audio Visualizer,
  Theme Park Tycoon, Orb Runner, OS Picker, Action Shooter, CCNA Quiz, Dice.
- `app/src/tools/McGames.jsx` — BedWars, BuildFFA, ClanWars (native web rewrites).
- `app/src/tools/Apps.jsx` — Guestbook (BBCode), Login Demo, Link Shortener
  - `#/go` resolver.
- `app/src/tools/Apps2.jsx` — Splitwise, Speedtest, Sortier-Planer, ToDo,
  NoteNest (AES-GCM), Edge-Payload-Decoder.
- `app/src/tools/McTools.jsx` — SessionLock, Tablist, Autosaver, BroadcastRestart,
  ChestSpawner, RandomItem, QuestSystem, Lobby, DirectServerConnect, Elytra,
  Horden, MinigameTemplate, AntiCheat, RoleSync, SandstoneRemover, ArenaAutoReset,
  LocateStructure, TNTRemover, VoiceChat, HelloWorld, Pseudocode Runner.
- `app/src/tools/McMisc.jsx` — PillarsOfFortune, ApocalypseUnleashed, Hearthrift,
  RealmOfWonders, Challenges, Streuland Invites.
- `app/src/tools/Trip.jsx` + `app/src/trip-data.js` — Trip to the Makers, all 7 tabs,
  EN/DE, checklist state in localStorage.
- `app/src/tools/Stream.jsx` — Stream Studio (channel, live chat, predictions,
  polls, clips, VODs).
- `app/src/logic.js` — pure tool logic (calc/bmi/fractions/tokyo/verbrauch/
  wetter/pseudo/dice).
- `app/src/store.js` — shared localStorage helpers (`d5:` prefix).
- `app/src/catalog.js` — gone; the registry is `app/public/catalog.json`, fetched once
  at startup. Same file the speedtest probes and `app/tools/check.py` validate.
- `app/public/trip-assets/` — the 4 trip images (single copy).
- `app/public/launch/d5-launch-1x1.html` — the 1:1 launch film, linked from More.
- `app/vite.config.js` — dev middleware serves `/segments/...` from `app/`
  so embeds and README fetches work.
- `app/server.py` — dependency-free production server: `app/dist/` at `/`,
  `app/segments/` at `/segments`. Used by `npm run preview` and the Dockerfile.

## Run

Requires Node.js 18+:

```powershell
cd app
npm run dev
```

Then open <http://localhost:5173/> in your browser.

Production build served the same way the Dockerfile serves it:

```powershell
npm run build
npm run preview
```

## Notes

- Timers, intervals, `requestAnimationFrame` loops and keyboard listeners are
  cleaned up with `onCleanup`, so leaving a tool page never leaks a loop.
- All persistence goes through `app/src/store.js` under one `d5:` prefix, and
  all session state goes through `app/src/identity.js`. Legacy keys from the
  retired shell (`d5_fav`, `d5_recent`, `d5_feed`, `d5-events`, `d5-trip-*`,
  `d5stream_*`) are migrated once on startup so existing data survives; see
  `docs/superapp-slices.md`.
- `#/go/<code>` shortlinks resolve the same way (visit counter + redirect).
