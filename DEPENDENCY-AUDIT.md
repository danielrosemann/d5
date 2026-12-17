# Dependency audit

Every third party package in this repo, what it is for,
and what removing it would cost versus gain.

## How this audit was done

All 73 manifests were listed by file scan. Eight of them
live under `muse-code` plugin caches. They are tool data,
not project code, so they are out of scope below.

The remaining 65 manifests split into two tiers:

- Tier 1 is installed by CI or by the build. That is the
  super-app shell plus the infra-pilot lanes. 7 manifests.
- Tier 2 is never installed by any build. Each segment
  keeps its own manifest for humans who open that segment
  on its own. 58 manifests.

Usage was checked by searching imports in each package
that declares the dependency. Tier 1 was mapped fully.
Tier 2 was grouped by template and spot checked, one
representative segment per group.

Effort scale: trivial, small, medium, large, huge.
Benefit scale: none, tiny, small, medium, large.

## Removal ranking

Sorted by removal effort versus benefit. Best ratio first.

### Rank 1: canvas in discord-service: REMOVED

- Manifest: `app/segments/github/infra-pilot`
  `/services/discord-service/package.json`
- Used anywhere: no. Zero imports in any JS file.
  Only the manifest and the lockfile name it.
- Used surface: none.
- Replace with own code: nothing to replace.
- Effort: trivial plus lockfile surgery.
- Benefit: large. It is a native module. It dragged
  a C++ toolchain and cairo dev packages into the
  Docker build for zero gain.
- Decision: removed, lockfile pruned, Dockerfile
  slimmed. See the decisions log.

### Rank 2: axios in discord-service: REMOVED

- Manifest: same package as rank 1.
- Used in 3 files, 8 call sites: plain JSON get and
  post, one call with a 10 second timeout.
- Used surface: a small slice. No interceptors,
  no custom agents, no cancel tokens.
- Replace with own code: yes, about 40 lines on top
  of the Node fetch builtin. Same outward contract:
  parsed JSON out, throw on HTTP errors, timeout
  support. New file `modules/http.js`.
- Effort: small.
- Benefit: medium. One less network facing package
  with a history of security advisories, smaller
  install. The runtime already ships fetch.
- Decision: removed and replaced. See decisions log.

### Rank 3: cryptography in orchestrator-agent: REMOVED

- Manifest: `app/segments/github/infra-pilot`
  `/services/orchestrator-agent/requirements.txt`
- Used anywhere: no. Zero imports in any Python file.
- Used surface: none.
- Replace with own code: nothing to replace.
- Effort: trivial. One line deleted.
- Benefit: medium to large. It is a heavy package
  with compiled parts. CI runs pip-audit on this
  exact file, so less surface there too.
- Decision: removed. See the decisions log.

### Rank 4: pretty-bytes in discord-service: follow-up

- Used anywhere: no. Zero imports.
- Effort: trivial plus a small lockfile edit.
- Benefit: tiny. It is one small pure JS file.
- Decision: not removed this session. Same
  trivial shape as rank 1 but almost no gain.
  Good first follow-up.

### Rank 5: fast-xml-parser in discord-service: follow-up

- Used anywhere: no. Zero imports.
- Effort: trivial plus a small lockfile edit.
- Benefit: tiny. Small pure JS, unused.
- Decision: not removed this session, same
  reasoning as rank 4.

### Rank 6: pillow in orchestrator-agent: follow-up

- Used anywhere: no. Zero imports.
- Effort: trivial. One line deleted.
- Benefit: small to medium. Big binary wheel
  for nothing, but pip handles it quietly.
- Decision: not removed this session. Kept
  the session to three landable removals.

### Rank 7: python-dotenv in orchestrator-agent: follow-up

- Used anywhere: no. Zero imports.
- Effort: trivial. One line deleted.
- Benefit: tiny. Small package.
- Decision: not removed this session.

### Rank 8: colorama in orchestrator-agent: follow-up

- Used anywhere: no. Zero imports.
- Effort: trivial. One line deleted.
- Benefit: tiny. Small package.
- Decision: not removed this session.

### Rank 9: croniter in orchestrator-agent: follow-up

- Used anywhere: no. Zero imports.
- Effort: trivial. One line deleted.
- Benefit: tiny. Small package.
- Decision: not removed this session.

### Rank 10: typing-extensions in orchestrator-agent: follow-up

- Used anywhere: no. Zero imports. The service
  runs on Python 3.11, which has it all builtin.
- Effort: trivial. One line deleted.
- Benefit: tiny.
- Decision: not removed this session.

## Kept on purpose in Tier 1

Each of these was checked and kept. Reason given.

### discord.js and builder package

- Used in almost every discord-service module.
  It IS the Discord client. Rewriting it means
  reimplementing the Discord API. Never worth it.

### pg in discord-service

- Used by the database module. A wire protocol
  driver. Never rewrite a database driver.

### node-cron in discord-service

- Used by 3 modules for scheduled jobs. Cron
  parsing plus scheduling has sharp edges.
  Small gain, real risk. Kept.

### dotenv in discord-service

- Used at 2 call sites, both plain config load.
  Rewriting is easy, about 25 lines. But the
  package is tiny, stable, and has no deps of
  its own. Nothing to gain. Kept.

### quickchart-js in discord-service

- Used at 1 call site to build chart image URLs.
  Rewriting is possible but the gain is tiny
  and chart output could shift. Kept.

### systeminformation in discord-service

- Used at 1 call site for OS metrics. Rewriting
  means hundreds of lines plus platform bugs.
  Huge effort, tiny gain. Kept.

### Used packages in orchestrator-agent

Kept: docker, psutil, aiohttp, asyncpg,
psycopg2-binary, requests, aiofiles, alembic,
hvac, pyyaml. Each is imported by service or
migration code. All are protocol, driver, or
framework level. Rewriting any of them is large
to huge effort for no gain.

Side note: the alembic migration setup imports
sqlalchemy without declaring it. It arrives
transitively through alembic. Works today, but
it is undeclared. Left alone as out of scope.

### CLI packages: typer, rich, pyyaml, requests

All four are used across the CLI source. The CLI
lane enforces 100 percent test coverage, so any
rewrite there carries extra proof cost. The gain
would be tiny. Kept.

### Management panel: all 45 packages

Spot checked: avatar icons, class name helpers,
data fetching, and effects are all imported by
panel source. This service builds through npm ci
with a synced lockfile, so every removal needs
lockfile surgery for no functional gain. Kept.

### Pytest stacks

The infra-pilot root requirements and the
orchestrator dev requirements are test runners
only. Rewriting a test runner is out of the
question. Kept.

### solid-js in the super-app shell

Used in 10 shell files through 8 APIs: signals,
effects, memos, cleanup, and control flow. It is
the whole UI layer. Removing it means rewriting
the entire shell by hand. Huge effort, and this
machine cannot run the build to prove sameness.
Kept.

### vite and vite-plugin-solid

They compile the JSX, bundle the shell, and run
the dev server with the segments mapping. Own
replacement means a new build tool. Huge effort
for no user gain. Kept.

## Tier 2: segment manifests

58 manifests. No build installs them. Removing
anything here saves nothing in CI and risks
breaking preserved subprojects. All kept.
Spot check evidence per group.

### Full UI template, 7 manifests

React plus radix plus tailwind plus zod and
friends, 55 to 66 packages each. Spot check:
small helpers are imported across 30 plus
files in the checked segment. Deep use. Kept.

```
segments/ai/ai-chat-website-talkativecloud
segments/ai/ai-productivity-dashboard
segments/archive/modernize-website-design
segments/cloud/hosting-club-redesign
segments/utilities/ui-optimization
segments/websites/d5niel
segments/websites/portfolio
```

### Backend service template, 4 manifests

React plus convex plus helpers, 25 packages
each. Spot check: backend calls across the
convex folder, UI helpers across 5 files.
Deep use. Kept.

```
segments/business/party-planner
segments/github/forum-for-nerds-blog-cms-and-community-platforms-forumino
segments/productivity/photoshare
segments/productivity/sharebox
```

### Mega template twins, 2 manifests

Two identical 83 package manifests. Same
template vendored twice. Never installed
by any build. Kept.

```
segments/github/forum-for-nerds/Blog, CMS & Community Platforms/blog-forum-z.ai
segments/github/forum-for-nerds-blog-cms-and-community-platforms-blog-forum-with-z-ai
```

### Flask apps, 11 manifests

Flask plus login, database, dotenv, server
runner, plus per app extras. Spot check:
imports across models, views, and app setup.
Framework level. Kept.

```
segments/ai/ai-chat-website-chat
segments/archive/webscrapemaster
segments/business/video-platform
segments/cloud/vercel-clone
segments/github/forgecms
segments/github/forum-for-nerds/Blog, CMS & Community Platforms
  blog website (modern ui, admin panel)
segments/github/forum-for-nerds-blog-cms-and-community-platforms-blogforge
segments/productivity/pichosty
segments/productivity/splitwise
segments/utilities/speedtest
segments/utilities/speedtest/speedsnap
```

### Small express APIs, 6 manifests

Express plus a few helpers each. Spot check:
unique id package used at 1 call site, proxy
package used at 1 call site. Easy to rewrite
in theory, zero benefit in practice since no
build installs them. Kept.

```
segments/ai/ai-chat-website-super-fast-ai-chat
segments/github/ai-chat-webui
segments/cloud/netip-cloud
segments/github/cooperating-screen/signaling_server
segments/github/forum-for-nerds-blog-cms-and-community-platforms-blog
segments/github/stranded-horizons/server
```

### Vercel clone set, 5 manifests

Four small node services plus one python file.
Spot check: every small package is used at
exactly 1 call site. Easy but pointless to
remove. Kept.

```
segments/cloud/vercel-clone/api-server
segments/cloud/vercel-clone/build-server
segments/cloud/vercel-clone/frontend-nextjs
segments/cloud/vercel-clone/s3-reverse-proxy
segments/cloud/vercel-clone
```

### Chat app pair, 2 manifests

Client with chat UI stack, server with auth,
database, sockets, logging. Spot check: auth
stack used across server files. Kept.

```
segments/archive/chat-app/client
segments/archive/chat-app/server
```

### Shop backend, 1 manifest

Express plus prisma plus auth plus test stack,
30 packages. Spot check: entry file wires the
stack. Kept.

```
segments/business/scalable-arnoldc-ecommerce/arnold-commerce/backend
```

### Agent platform, 3 manifests

Python backend stack, react frontend, plus one
config only file with no packages. Kept.

```
segments/business/agentenplattform/apps/backend
segments/business/agentenplattform/apps/frontend
```

### Single segments, 12 manifests

Each kept for its own plain reason:

- ML chat site: fastapi plus pandas plus
  sklearn. That IS the app. Kept.
- Discord chatbot: discord client plus http
  plus dotenv. Kept.
- Drawing game client and server: websocket
  plus fastapi. Framework level. Kept.
- Desktop pet UI: Qt across every source
  file. That IS the app. Kept.
- Notebook sample: vscode sample with its
  build chain. Kept.
- VPN client: electron app. Kept.
- Tiny next app: next plus react. Kept.
- Docs site: react plus vite. Kept.
- Forum root: next plus auth plus prisma. Kept.
- Security school: supabase plus react. Kept.
- Keyboard tool: its two packages ARE the
  tool. Nothing else there. Kept.

### Empty or config only, 6 manifests

Four manifests declare zero packages. Two
python config files never listed packages,
only tool settings. Nothing to remove.

```
segments/archive/landing-page-revamp
segments/games/tamagotchi-game/backend
segments/github/forum-for-nerds/Blog, CMS & Community Platforms
  modern-blog-website
segments/github/stranded-horizons
segments/ai/ai-chat-website-chat/pyproject.toml
segments/business/agentenplattform/apps/backend/pyproject.toml
```

## Zero dependency code

These need no audit rows because they declare
nothing at all:

- The production server and all repo tools
  import only the Python standard library.
- The d5lang language builds with plain gcc
  from C99 sources. No packages.
- The four empty manifests listed above.

## Decisions log

D1: Scope is all 73 manifests. The 8 under
`muse-code` are tool plugin caches, not
project code, so they are excluded.

D2: Tier split. Only Tier 1 is installed by
CI or the build, so only Tier 1 removals
have real benefit.

D3: No Tier 2 removals. Those manifests are
never installed. Edits there risk breaking
preserved subprojects for zero build gain.

D4: canvas ranks first. Unused plus heavy
plus native toolchain in Docker. Biggest
benefit for trivial effort.

D5: axios ranks second. Real code replacement
on the Node fetch builtin. Removes a network
facing package with a long advisory history.

D6: cryptography ranks third. Unused plus
heavy, and CI audits that exact file.

D7: Ranks 4 to 10 deferred. Same trivial
shape, smaller gain. Shipped three, listed
the rest as follow-ups.

D8: solid-js, vite, and the build plugin are
kept. Removal means rewriting the whole shell
and build, unprovable on this machine.

D9: Lockfile surgery for ranks 1 and 2 was
computed, not guessed. 64 packages reachable
only from axios and canvas, zero outside
users. All 64 blocks plus 2 root lines go.

D10: Dockerfile slimming is part of the
canvas removal. The cairo toolchain lines
existed only for the canvas native build.

D11: The fetch wrapper copies the axios
contract these call sites rely on: parsed
JSON out, throw on HTTP errors, timeout
support. No call site branches on error
text, so messages may differ.

D12: The undeclared sqlalchemy import stays.
It works through a transitive dep and
fixing it is outside this task.

D13: Nothing here was run. This machine has
no dev tools. Verified by reading: imports
searched, call sites read, diff re-read.
CI is the proof run.
