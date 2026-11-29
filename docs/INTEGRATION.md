# d5 - Integration status

`app/src/` is the single-page super-app shell (SolidJS + Vite, Twitter-like 3-column layout) with hash routing (`#/`, `#/explore`, `#/segments`, `#/segment/<slug>`, `#/tools`, `#/tool/<id>`, `#/play`, `#/minecraft`, `#/profile`, `#/more`, `#/following`, `#/go/<code>`; `#/catalog`, `#/library` and `#/project/<slug>` still work as aliases). The dev server (`npm run dev`) and the production server (`app/server.py`) both serve `app/segments/` at `/segments`, so embeds and README fetches resolve.

## Runtime layout (what actually runs now)

152 segments are catalogued in the single registry `app/public/catalog.json`: 76 merged git repos, 73 non-git folders copied from `!Coding-Enviroment` into `app/segments/`, plus later additions (ai-chat-website-ai, browser-game-open-world-minigame, volcan-chico). Nothing was deleted; originals stay in `app/segments/`, grouped as `app/segments/<category>/<slug>/` (12 categories, see `docs/UNIFICATION.md`).

- **9 static web segments run inside d5**, embedded via iframe with a standalone fallback link (see `RUNNABLE` in `app/src/App.jsx`, value = entry file). Every entry file is verified to exist by `app/tools/check.py`:
  - `games/browser-game` → `index.html`
  - `games/color-cascade-browser-video-game` → `color-cascade/index.html`
  - `archive/cascadeprojects` → `windsurf-project/index.html`
  - `github/stranded-horizons` → `game.html`
  - `cloud/uptime-site` → `public/index.html`
  - `utilities/clearcall` → `client/index.html`
  - `business/securestream-vpn` → `client/index.html`
  - `business/zapfile-html-css-javascript` → `indexs.html`
  - `websites/volcan-chico` → `index.html`

  React/Vite/Next sources (talkativecloud, d5niel, portfolio, PhotoShare, …) are NOT embedded — their `index.html` files are unbuilt stubs that render blank.
- **57 working in-browser tools** served under `#/tools` (see `TOOLS` in `app/src/App.jsx`): Calculator (25 ops), BMI Rechner, Klasse Bruch, Tokyo Metro Pricing, Kilometerzähler, Wetter Daten Analyse (`app/src/tools/CalcTools.jsx` + `app/src/logic.js`); Snake, Tic-Tac-Toe (human X vs random bot + tally), Ping Pong with points shop, Hangman, Guess the Number, 2048, TankBlaster, Tamagotchi, Audio Visualizer, Theme Park Tycoon (`app/src/tools/Games.jsx`); Trip to the Makers (`app/src/tools/Trip.jsx` + `app/src/trip-data.js`); Stream Studio (`app/src/tools/Stream.jsx`); BedWars, BuildFFA, ClanWars (`app/src/tools/McGames.jsx`); Guestbook (BBCode + validation, localStorage instead of PHP/MySQL), Login Demo (local auth instead of the PHP stub), Link Shortener (base62 + visit counter) (`app/src/tools/Apps.jsx`); Splitwise (equal splits, balances, settle-up), Speedtest (live ping + download; upload reported honestly when the host rejects POST), Sortier-Planer (same extension map, exports `.ps1`/`.sh` move scripts since the browser cannot move user files), ToDo, NoteNest (AES-GCM notes, per-note random salt), Edge-Payload-Decoder (`app/src/tools/Apps2.jsx`); 21 server-system rewrites — SessionLock, Tablist, Autosaver, BroadcastRestart, ChestSpawner, RandomItem, QuestSystem, Lobby+ConnectHub, DirectServerConnect, Elytra, Horden, MinigameTemplate, AntiCheat, RoleSync, SandstoneRemover, ArenaAutoReset, LocateStructure, TNTRemover, VoiceChat, HelloWorld, Pseudocode Runner (`app/src/tools/McTools.jsx`); PillarsOfFortune, ApocalypseUnleashed, Hearthrift, RealmOfWonders, Challenges, Streuland invites (`app/src/tools/McMisc.jsx`). Where the originals used MySQL/SQLite or a server backend, the ports use localStorage.
- Faithful-port notes: Calculator ops 22/23 were dead code in the original (listed but never dispatched) and are implemented in the port; BMI thresholds are copied verbatim including the 24.9–25 gap that falls through to Adipositas; Bruch reduce uses gcd instead of the original trial-division loop. Per-tool port notes live in the archived originals under `archive/app-static/`.
- **The rest are source-only with an in-app source view** (README preview + a per-segment reason via `sourceWhy()` in `app/src/App.jsx`): Flutter/Dart, C/TraumaLang, server-backed Flask/Django/Next apps, Discord bots, PHP backends without a static frontend, desktop/OS-level tools (pyautogui, keyboard automation, PowerShell scripts), shell setup scripts, empty or corrupted sources (llama-coder, katzen-python), and data dumps. Each page states plainly why it cannot run in the browser.

## Previous rules (kept for per-project history below)

d5 is one repository and one launcher/catalog app. Not every merged project can run inside that app yet. This file says, per project, what it is and what is planned. Nothing here claims a project is integrated when it is not.

## Rules

- Web/JS projects: candidates to integrate into the d5 web app.
- Java / Minecraft plugins: standalone for now. Planned: rewrite them to work in the browser game.
- Python apps: standalone for now. Planned: port them to work in the app.
- Websites: planned to integrate into the app instead of staying separate sites.
- Everything else: standalone module in `app/segments/`, runnable on its own terms if at all.
- History note: project histories were merged with `git subtree` (original commits preserved, combined via merge commits on one `main`). Four repos had no readable history (`ai assistant (flask)`, `chat`, `chat app`, `ClearCall`) and were imported as file snapshots only.

## ai assistant html, css, javascript, python (flask) for openai api

- Category: AI & LLM
- Stack: Python, Web/JS
- Folder: `app/segments/ai/ai-assistant-html-css-javascript-python-flask-for-openai-api`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## chat

- Category: AI & LLM
- Stack: Python, Web/JS
- Folder: `app/segments/ai/ai-chat-website-chat`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## super-fast-ai-chat

- Category: AI & LLM
- Stack: Web/JS
- Folder: `app/segments/ai/ai-chat-website-super-fast-ai-chat`
- Status: Web project: candidate to integrate into the d5 web app.

## talkativecloud

- Category: AI & LLM
- Stack: Web/JS
- Folder: `app/segments/ai/ai-chat-website-talkativecloud`
- Status: Web project: candidate to integrate into the d5 web app.

## gpt-5-mini-game

- Category: AI & LLM
- Stack: Web/JS
- Folder: `app/segments/ai/gpt-5-mini-game`
- Status: Web project: candidate to integrate into the d5 web app.

## web-scraping-chatbot

- Category: AI & LLM
- Stack: Python, Web/JS
- Folder: `app/segments/ai/web-scraping-chatbot`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## bodymassindex

- Category: Archive
- Stack: Python
- Folder: `app/segments/archive/bodymassindex`
- Status: Native port: #/tool/bmi (BMI Rechner). Original kept as source below.

## calculator

- Category: Archive
- Stack: Python
- Folder: `app/segments/archive/calculator`
- Status: Native port: #/tool/calc (Calculator). Original kept as source below.

## chat app

- Category: Archive
- Stack: Web/JS
- Folder: `app/segments/archive/chat-app`
- Status: Web project: candidate to integrate into the d5 web app.

## die_klasse_bruch

- Category: Archive
- Stack: Python
- Folder: `app/segments/archive/die-klasse-bruch`
- Status: Native port: #/tool/bruch (Klasse Bruch). Original kept as source below.

## drachen-im-asphalt

- Category: Archive
- Stack: Python
- Folder: `app/segments/archive/drachen-im-asphalt`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## goose-desktop-companion

- Category: Archive
- Stack: Python
- Folder: `app/segments/archive/goose-desktop-companion`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## Kilometerzähler

- Category: Archive
- Stack: Python
- Folder: `app/segments/archive/kilometerzaehler`
- Status: Native port: #/tool/verbrauch (Kilometerzähler). Original kept as source below.

## Kilometerz-hler

- Category: Archive
- Stack: Python
- Folder: `app/segments/archive/kilometerz-hler`
- Status: Native port: #/tool/verbrauch (Kilometerzähler). Original kept as source below.

## modernize-website-design

- Category: Archive
- Stack: Web/JS
- Folder: `app/segments/archive/modernize-website-design`
- Status: Web project: candidate to integrate into the d5 web app.

## Rebioot

- Category: Archive
- Stack: Web/JS
- Folder: `app/segments/archive/rebioot`
- Status: Web project: candidate to integrate into the d5 web app.

## tokyo-metro-pricing

- Category: Archive
- Stack: Python
- Folder: `app/segments/archive/tokyo-metro-pricing`
- Status: Native port: #/tool/tokyo (Tokyo Metro Pricing). Original kept as source below.

## wetter-daten-analyse

- Category: Archive
- Stack: Python
- Folder: `app/segments/archive/wetter-daten-analyse`
- Status: Native port: #/tool/wetter (Wetter Daten Analyse). Original kept as source below.

## browser game

- Category: Browser Games
- Stack: Java, Web/JS
- Folder: `app/segments/games/browser-game`
- Status: Embedded: index.html via iframe, with standalone fallback link.

## online-game-backend

- Category: Browser Games
- Stack: Other
- Folder: `app/segments/games/browser-game-online-game-backend`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## tamagotchi-game

- Category: Browser Games
- Stack: Web/JS
- Folder: `app/segments/games/tamagotchi-game`
- Status: Native port: #/tool/tama (Tamagotchi). Original kept as source below.

## aktienwerk

- Category: Cloud & SaaS
- Stack: Python
- Folder: `app/segments/cloud/aktienwerk`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## hosting-club-discord-bot

- Category: Cloud & SaaS
- Stack: Web/JS
- Folder: `app/segments/cloud/hosting-club-discord-bot`
- Status: Web project: candidate to integrate into the d5 web app.

## hosting-club-redesign

- Category: Cloud & SaaS
- Stack: Web/JS
- Folder: `app/segments/cloud/hosting-club-redesign`
- Status: Web project: candidate to integrate into the d5 web app.

## hosting-club-site

- Category: Cloud & SaaS
- Stack: Web/JS
- Folder: `app/segments/cloud/hosting-club-site`
- Status: Web project: candidate to integrate into the d5 web app.

## hosting-club-redesign

- Category: Cloud & SaaS
- Stack: Web/JS
- Folder: `app/segments/cloud/hosting-software-hosting-club-redesign`
- Status: Web project: candidate to integrate into the d5 web app.

## hosting-club-site

- Category: Cloud & SaaS
- Stack: Web/JS
- Folder: `app/segments/cloud/hosting-software-hosting-club-site`
- Status: Web project: candidate to integrate into the d5 web app.

## minisaas

- Category: Cloud & SaaS
- Stack: Web/JS
- Folder: `app/segments/cloud/minisaas`
- Status: Web project: candidate to integrate into the d5 web app.

## secure-vps-setup

- Category: Cloud & SaaS
- Stack: Other
- Folder: `app/segments/cloud/secure-vps-setup`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## uptime-site

- Category: Cloud & SaaS
- Stack: Web/JS
- Folder: `app/segments/cloud/uptime-site`
- Status: Embedded: public/index.html via iframe, with standalone fallback link.

## ai-chat-webui

- Category: GitHub
- Stack: Web/JS
- Folder: `app/segments/github/ai-chat-webui`
- Status: Web project: candidate to integrate into the d5 web app.

## cooperating-screen

- Category: GitHub
- Stack: Web/JS
- Folder: `app/segments/github/cooperating-screen`
- Status: Web project: candidate to integrate into the d5 web app.

## drosemann

- Category: GitHub
- Stack: Other
- Folder: `app/segments/github/drosemann`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## ed-docs

- Category: GitHub
- Stack: Web/JS
- Folder: `app/segments/github/ed-docs`
- Status: Web project: candidate to integrate into the d5 web app.

## forgecms

- Category: GitHub
- Stack: Python, Web/JS
- Folder: `app/segments/github/forgecms`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## forum-for-nerds

- Category: GitHub
- Stack: Python, Web/JS, PHP
- Folder: `app/segments/github/forum-for-nerds`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## blog

- Category: GitHub
- Stack: Web/JS
- Folder: `app/segments/github/forum-for-nerds-blog-cms-and-community-platforms-blog`
- Status: Web project: candidate to integrate into the d5 web app.

## BlogForge

- Category: GitHub
- Stack: Python, Web/JS
- Folder: `app/segments/github/forum-for-nerds-blog-cms-and-community-platforms-blogforge`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## blog-forum-with-z.ai

- Category: GitHub
- Stack: Web/JS
- Folder: `app/segments/github/forum-for-nerds-blog-cms-and-community-platforms-blog-forum-with-z-ai`
- Status: Web project: candidate to integrate into the d5 web app.

## blog-website-frontend---backend

- Category: GitHub
- Stack: Web/JS, PHP
- Folder: `app/segments/github/forum-for-nerds-blog-cms-and-community-platforms-blog-website-frontend-backend`
- Status: Web project: candidate to integrate into the d5 web app.

## Forumino

- Category: GitHub
- Stack: Web/JS
- Folder: `app/segments/github/forum-for-nerds-blog-cms-and-community-platforms-forumino`
- Status: Web project: candidate to integrate into the d5 web app.

## infra-pilot

- Category: GitHub
- Stack: Python, Web/JS
- Folder: `app/segments/github/infra-pilot`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## stranded-horizons

- Category: GitHub
- Stack: Python, Web/JS
- Folder: `app/segments/github/stranded-horizons`
- Status: Embedded: game.html via iframe, with standalone fallback link.

## streuland

- Category: GitHub
- Stack: Java, Web/JS
- Folder: `app/segments/github/streuland`
- Status: Native port: #/tool/streuland (Streuland Invites). Original kept as source below.

## fun_ccna_learning

- Category: Learning
- Stack: Web/JS
- Folder: `app/segments/learning/fun-ccna-learning`
- Status: Web project: candidate to integrate into the d5 web app.

## it-security-learning-platform

- Category: Learning
- Stack: Web/JS
- Folder: `app/segments/learning/it-security-learning-platform`
- Status: Web project: candidate to integrate into the d5 web app.

## katzen_python

- Category: Learning
- Stack: Python
- Folder: `app/segments/learning/katzen-python`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## pseudocode

- Category: Learning
- Stack: Java, Python
- Folder: `app/segments/learning/pseudocode`
- Status: Native port: #/tool/pseudo (Pseudocode Runner). Original kept as source below.

## python

- Category: Learning
- Stack: Python
- Folder: `app/segments/learning/python`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## python-code

- Category: Learning
- Stack: Python
- Folder: `app/segments/learning/python-code`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## TraumaLang

- Category: Learning
- Stack: Python
- Folder: `app/segments/learning/traumalang`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## arena-auto-reset

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/arena-auto-reset`
- Status: Native port: #/tool/arena (ArenaAutoReset). Original kept as source below.

## bedwars

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/bedwars`
- Status: Native port: #/tool/bedwars (BedWars (web)). Original kept as source below.

## buildffa-revamp

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/buildffa-revamp`
- Status: Native port: #/tool/buildffa (BuildFFA (web)). Original kept as source below.

## clan-wars

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/clan-wars`
- Status: Native port: #/tool/clanwars (ClanWars (web)). Original kept as source below.

## locate-structure-minecraft

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/locate-structure-minecraft`
- Status: Native port: #/tool/locate (LocateStructure). Original kept as source below.

## tnt-remover

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/tnt-remover`
- Status: Native port: #/tool/tnt (TNTRemover). Original kept as source below.

## d5niel

- Category: Websites
- Stack: Web/JS
- Folder: `app/segments/websites/d5niel`
- Status: Web project: candidate to integrate into the d5 web app.

## jonathan-site

- Category: Websites
- Stack: Web/JS
- Folder: `app/segments/websites/jonathan-site`
- Status: Web project: candidate to integrate into the d5 web app.

## portfolio

- Category: Websites
- Stack: Web/JS
- Folder: `app/segments/websites/portfolio`
- Status: Web project: candidate to integrate into the d5 web app.

## link shortener

- Category: Productivity
- Stack: PHP
- Folder: `app/segments/productivity/link-shortener`
- Status: Native port: #/tool/shortener (Link Shortener). Original kept as source below.

## NoteNest

- Category: Productivity
- Stack: Web/JS
- Folder: `app/segments/productivity/notenest`
- Status: Web project: candidate to integrate into the d5 web app.

## PhotoShare

- Category: Productivity
- Stack: Web/JS
- Folder: `app/segments/productivity/photoshare`
- Status: Web project: candidate to integrate into the d5 web app.

## ShareBox

- Category: Productivity
- Stack: Web/JS
- Folder: `app/segments/productivity/sharebox`
- Status: Web project: candidate to integrate into the d5 web app.

## Shortify

- Category: Productivity
- Stack: PHP
- Folder: `app/segments/productivity/shortify`
- Status: Native port: #/tool/shortener (Link Shortener). Original kept as source below.

## OLD-party-planner

- Category: Business
- Stack: Web/JS
- Folder: `app/segments/business/old-party-planner`
- Status: Web project: candidate to integrate into the d5 web app.

## online-game-backend

- Category: Business
- Stack: Other
- Folder: `app/segments/business/online-game-backend`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## online-game-frontend

- Category: Business
- Stack: Web/JS
- Folder: `app/segments/business/online-game-frontend`
- Status: Web project: candidate to integrate into the d5 web app.

## Party Planner

- Category: Business
- Stack: Web/JS
- Folder: `app/segments/business/party-planner`
- Status: Web project: candidate to integrate into the d5 web app.

## party-planner

- Category: Business
- Stack: Web/JS
- Folder: `app/segments/business/party-planner-party-planner`
- Status: Web project: candidate to integrate into the d5 web app.

## scalable-ArnoldC-ecommerce

- Category: Business
- Stack: Web/JS
- Folder: `app/segments/business/scalable-arnoldc-ecommerce`
- Status: Web project: candidate to integrate into the d5 web app.

## audio_visualizer

- Category: Utilities
- Stack: Web/JS
- Folder: `app/segments/utilities/audio-visualizer`
- Status: Native port: #/tool/viz (Audio Visualizer). Original kept as source below.

## ClearCall

- Category: Utilities
- Stack: Web/JS
- Folder: `app/segments/utilities/clearcall`
- Status: Embedded: client/index.html via iframe, with standalone fallback link.

## data-optimization

- Category: Utilities
- Stack: Other
- Folder: `app/segments/utilities/data-optimization`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## ui-optimization

- Category: Utilities
- Stack: Web/JS
- Folder: `app/segments/utilities/ui-optimization`
- Status: Web project: candidate to integrate into the d5 web app.

## youtube-downloader

- Category: Utilities
- Stack: Python
- Folder: `app/segments/utilities/youtube-downloader`
- Status: Standalone for now: Python app. Planned port into the d5 app.



<!-- ZIMBU-PORT -->
## AI

- Category: AI & LLM
- Stack: Other
- Folder: `app/segments/ai/ai`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## ai-discord-chatbot

- Category: AI & LLM
- Stack: Web/JS
- Folder: `app/segments/ai/ai-discord-chatbot`
- Status: Web project: candidate to integrate into the d5 web app.

## ai-productivity-dashboard

- Category: AI & LLM
- Stack: Web/JS
- Folder: `app/segments/ai/ai-productivity-dashboard`
- Status: Web project: candidate to integrate into the d5 web app.

## chatbot html, css, javascript and python

- Category: AI & LLM
- Stack: Python, Web/JS
- Folder: `app/segments/ai/chatbot-html-css-javascript-and-python`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## llama coder

- Category: AI & LLM
- Stack: Other
- Folder: `app/segments/ai/llama-coder`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## 10billionvaluation

- Category: Archive
- Stack: Web/JS
- Folder: `app/segments/archive/10billionvaluation`
- Status: Web project: candidate to integrate into the d5 web app.

## CascadeProjects

- Category: Archive
- Stack: Web/JS
- Folder: `app/segments/archive/cascadeprojects`
- Status: Embedded: windsurf-project/index.html via iframe, with standalone fallback link.

## guestbook html,css,javascript

- Category: Archive
- Stack: Web/JS, PHP
- Folder: `app/segments/archive/guestbook-html-css-javascript`
- Status: Native port: #/tool/guestbook (Guestbook). Original kept as source below.

## HelloWorld

- Category: Archive
- Stack: Java
- Folder: `app/segments/archive/helloworld`
- Status: Native port: #/tool/hello (HelloWorld). Original kept as source below.

## landing-page-revamp

- Category: Archive
- Stack: Web/JS
- Folder: `app/segments/archive/landing-page-revamp`
- Status: Web project: candidate to integrate into the d5 web app.

## php-signin

- Category: Archive
- Stack: PHP
- Folder: `app/segments/archive/php-signin`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## pillars-of-fortune

- Category: Archive
- Stack: Java
- Folder: `app/segments/archive/pillars-of-fortune`
- Status: Native port: #/tool/fortune (PillarsOfFortune). Original kept as source below.

## python-spammer

- Category: Archive
- Stack: Python
- Folder: `app/segments/archive/python-spammer`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## WebScrapeMaster

- Category: Archive
- Stack: Python, Web/JS
- Folder: `app/segments/archive/webscrapemaster`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## 2048

- Category: Browser Games
- Stack: Web/JS
- Folder: `app/segments/games/2048`
- Status: Native port: #/tool/play2048 (2048). Original kept as source below.

## color cascade (browser video game)

- Category: Browser Games
- Stack: Web/JS
- Folder: `app/segments/games/color-cascade-browser-video-game`
- Status: Embedded: color-cascade/index.html via iframe, with standalone fallback link.

## guess the number

- Category: Browser Games
- Stack: Python, Web/JS
- Folder: `app/segments/games/guess-the-number`
- Status: Native port: #/tool/guess (Guess the Number). Original kept as source below.

## Hangmen

- Category: Browser Games
- Stack: Python, Web/JS
- Folder: `app/segments/games/hangmen`
- Status: Native port: #/tool/hangman (Hangman). Original kept as source below.

## ping pong

- Category: Browser Games
- Stack: Python
- Folder: `app/segments/games/ping-pong`
- Status: Native port: #/tool/pong (Ping Pong). Original kept as source below.

## shooter html,css,javascript and python

- Category: Browser Games
- Stack: Python, Web/JS
- Folder: `app/segments/games/shooter-html-css-javascript-and-python`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## snake

- Category: Browser Games
- Stack: Python
- Folder: `app/segments/games/snake`
- Status: Native port: #/tool/snake (Snake). Original kept as source below.

## tank shooter (browser)

- Category: Browser Games
- Stack: Web/JS
- Folder: `app/segments/games/tank-shooter-browser`
- Status: Native port: #/tool/tank (TankBlaster). Original kept as source below.

## tic tac toe

- Category: Browser Games
- Stack: Python
- Folder: `app/segments/games/tic-tac-toe`
- Status: Native port: #/tool/tictactoe (Tic-Tac-Toe). Original kept as source below.

## netip.cloud

- Category: Cloud & SaaS
- Stack: Web/JS
- Folder: `app/segments/cloud/netip-cloud`
- Status: Web project: candidate to integrate into the d5 web app.

## vercel-clone

- Category: Cloud & SaaS
- Stack: Python, Web/JS
- Folder: `app/segments/cloud/vercel-clone`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## Vercel-Like LXC Container Platform

- Category: Cloud & SaaS
- Stack: Python, Web/JS
- Folder: `app/segments/cloud/vercel-like-lxc-container-platform`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## CSSundHTML

- Category: Learning
- Stack: Web/JS
- Folder: `app/segments/learning/cssundhtml`
- Status: Web project: candidate to integrate into the d5 web app.

## Programmierenlernen01

- Category: Learning
- Stack: Python
- Folder: `app/segments/learning/programmierenlernen01`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## Python-Programming

- Category: Learning
- Stack: Python
- Folder: `app/segments/learning/python-programming`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## ApocalypseUnleashed

- Category: Minecraft Concepts
- Stack: Java
- Folder: `app/segments/minecraft-concepts/apocalypseunleashed`
- Status: Native port: #/tool/apocalypse (ApocalypseUnleashed). Original kept as source below.

## Challenges_Source

- Category: Minecraft Concepts
- Stack: Java
- Folder: `app/segments/minecraft-concepts/challenges-source`
- Status: Native port: #/tool/chall (Challenges). Original kept as source below.

## NexArena

- Category: Minecraft Concepts
- Stack: Other
- Folder: `app/segments/minecraft-concepts/nexarena`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## old-python-openworldminigame

- Category: Minecraft Concepts
- Stack: Python
- Folder: `app/segments/minecraft-concepts/old-python-openworldminigame`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## open world minigame

- Category: Minecraft Concepts
- Stack: Python
- Folder: `app/segments/minecraft-concepts/open-world-minigame`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## automatic-login-plugin

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/automatic-login-plugin`
- Status: Native port: #/tool/signin (Login Demo). Original kept as source below.

## autosaver minecraft

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/autosaver-minecraft`
- Status: Native port: #/tool/autosave (Autosaver). Original kept as source below.

## broadcast-restart-plugin

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/broadcast-restart-plugin`
- Status: Native port: #/tool/restart (BroadcastRestart). Original kept as source below.

## chestspawner

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/chestspawner`
- Status: Native port: #/tool/chest (ChestSpawner). Original kept as source below.

## connecthub java (mc plugin)

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/connecthub-java-mc-plugin`
- Status: Native port: #/tool/lobby (Lobby + ConnectHub). Original kept as source below.

## DirectServerConnect

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/directserverconnect`
- Status: Native port: #/tool/direct (DirectServerConnect). Original kept as source below.

## elytra-plugin

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/elytra-plugin`
- Status: Native port: #/tool/elytra (Elytra). Original kept as source below.

## horden-plugin

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/horden-plugin`
- Status: Native port: #/tool/horde (Horden). Original kept as source below.

## lobby system minecraft

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/lobby-system-minecraft`
- Status: Native port: #/tool/lobby (Lobby + ConnectHub). Original kept as source below.

## minecraft minigame template

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/minecraft-minigame-template`
- Status: Native port: #/tool/template (MinigameTemplate). Original kept as source below.

## minecraft-anticheat

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/minecraft-anticheat`
- Status: Native port: #/tool/anticheat (AntiCheat). Original kept as source below.

## minigametemplate java

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/minigametemplate-java`
- Status: Native port: #/tool/template (MinigameTemplate). Original kept as source below.

## questsystem

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/questsystem`
- Status: Native port: #/tool/quests (QuestSystem). Original kept as source below.

## RandomItem

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/randomitem`
- Status: Native port: #/tool/randitem (RandomItem). Original kept as source below.

## rolesync

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/rolesync`
- Status: Native port: #/tool/rolesync (RoleSync). Original kept as source below.

## sandstone-remover-pocketmine

- Category: Minecraft Plugins
- Stack: PHP
- Folder: `app/segments/minecraft-plugins/sandstone-remover-pocketmine`
- Status: Native port: #/tool/sandstone (SandstoneRemover). Original kept as source below.

## SessionLockPlugin

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/sessionlockplugin`
- Status: Native port: #/tool/lock (SessionLock). Original kept as source below.

## Tablist

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/tablist`
- Status: Native port: #/tool/tablist (Tablist). Original kept as source below.

## voicechat

- Category: Minecraft Plugins
- Stack: Java
- Folder: `app/segments/minecraft-plugins/voicechat`
- Status: Native port: #/tool/voice (VoiceChat). Original kept as source below.

## Internetwebsite

- Category: Websites
- Stack: Web/JS
- Folder: `app/segments/websites/internetwebsite`
- Status: Web project: candidate to integrate into the d5 web app.

## MinecraftSeite

- Category: Websites
- Stack: Web/JS
- Folder: `app/segments/websites/minecraftseite`
- Status: Web project: candidate to integrate into the d5 web app.

## personal-website

- Category: Websites
- Stack: Web/JS
- Folder: `app/segments/websites/personal-website`
- Status: Web project: candidate to integrate into the d5 web app.

## ShadowUnity Website

- Category: Websites
- Stack: Web/JS
- Folder: `app/segments/websites/shadowunity-website`
- Status: Web project: candidate to integrate into the d5 web app.

## Website

- Category: Websites
- Stack: Web/JS
- Folder: `app/segments/websites/website`
- Status: Web project: candidate to integrate into the d5 web app.

## document-recovery

- Category: Productivity
- Stack: Other
- Folder: `app/segments/productivity/document-recovery`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## picHosty

- Category: Productivity
- Stack: Python, Web/JS
- Folder: `app/segments/productivity/pichosty`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## react-todo

- Category: Productivity
- Stack: Other
- Folder: `app/segments/productivity/react-todo`
- Status: Standalone module: kept as-is, integration not yet planned in detail.

## splitwise

- Category: Productivity
- Stack: Python
- Folder: `app/segments/productivity/splitwise`
- Status: Native port: #/tool/splitwise (Splitwise). Original kept as source below.

## ToDo

- Category: Productivity
- Stack: Python
- Folder: `app/segments/productivity/todo`
- Status: Native port: #/tool/todo (ToDo). Original kept as source below.

## Agentenplattform

- Category: Business
- Stack: Python, Web/JS
- Folder: `app/segments/business/agentenplattform`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## Hearthrift

- Category: Business
- Stack: Java
- Folder: `app/segments/business/hearthrift`
- Status: Native port: #/tool/hearth (Hearthrift). Original kept as source below.

## SecureStream VPN

- Category: Business
- Stack: Python, Web/JS
- Folder: `app/segments/business/securestream-vpn`
- Status: Embedded: client/index.html via iframe, with standalone fallback link.

## video platform

- Category: Business
- Stack: Python, Web/JS
- Folder: `app/segments/business/video-platform`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## zapfile html,css,javascript

- Category: Business
- Stack: Web/JS, PHP
- Folder: `app/segments/business/zapfile-html-css-javascript`
- Status: Embedded: indexs.html via iframe, with standalone fallback link.

## keyboard automation tool python

- Category: Utilities
- Stack: Python
- Folder: `app/segments/utilities/keyboard-automation-tool-python`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## SessionLock

- Category: Utilities
- Stack: Java
- Folder: `app/segments/utilities/sessionlock`
- Status: Native port: #/tool/lock (SessionLock). Original kept as source below.

## sorting-script

- Category: Utilities
- Stack: Python
- Folder: `app/segments/utilities/sorting-script`
- Status: Native port: #/tool/sorting (Sortier-Planer). Original kept as source below.

## SpeedSnap

- Category: Utilities
- Stack: Python, Web/JS
- Folder: `app/segments/utilities/speedsnap`
- Status: Native port: #/tool/speedtest (Speedtest). Original kept as source below.

## speedtest

- Category: Utilities
- Stack: Python, Web/JS
- Folder: `app/segments/utilities/speedtest`
- Status: Native port: #/tool/speedtest (Speedtest). Original kept as source below.

## AI

- Category: AI & LLM
- Stack: Python, Web/JS
- Folder: `app/segments/ai/ai-chat-website-ai`
- Status: Standalone for now: Python app. Planned port into the d5 app.

## open world minigame

- Category: Browser Games
- Stack: Java
- Folder: `app/segments/games/browser-game-open-world-minigame`
- Status: Native port: #/tool/realms (RealmOfWonders). Original kept as source below.

## volcan-chico

- Category: Websites
- Stack: Web/JS
- Folder: `app/segments/websites/volcan-chico`
- Status: Embedded: index.html via iframe, with standalone fallback link.

## Zimbu-Port

Dieses Projekt ist mechanisch nach [Zimbu](https://moolenaar.net/z/zimbu/spec/zimbu.html)
(Bram Moolenaar) gespiegelt: Jede Code-Datei hat eine <name>.<ext>.zimbu-Schwester
mit Zimbu-Modulgeruest (MODULE/FUNC Main) und dem VOLLSTAENDIGEN Original-Code
als #-Inline-Doku. Kein Original-Code wurde geloescht oder veraendert.
Die .zimbu-Dateien sind mechanische Spiegel (80/20: Geruest steht, Logik-Port
per Hand verfeinern). Stand: 2026-11-12.

<!-- GOOSE-PORT -->
## Goose-Port

Dieses Projekt ist mechanisch nach [Goose](https://github.com/aardappel/goose)
(aardappel/goose v2026.4) gespiegelt: Jede Code-Datei hat eine <name>.<ext>.goose-Schwester
mit gueltigem Goose-Programmgeruest (n main()/print, pruefbar mit goose check)
und dem VOLLSTAENDIGEN Original-Code als //-Inline-Doku. Kein Original-Code wurde
geloescht oder veraendert. Die .goose-Dateien sind mechanische Spiegel (Geruest steht
und kompiliert, Logik-Port per Hand verfeinern). Stand: 2026-11-16.
