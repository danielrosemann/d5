# Agent Rules (d5)

Read this first, every session. These rules win over your defaults.

## 1. Land work, don't burn tokens

Flat rate does not mean tokens are free. The scarce resource is the user's
review capacity. A session that ends with nothing committed is a wasted
session, no matter how much it produced. Spend effort on verification and
finishing, not on volume. Small scope, finished and landed, always beats
big scope abandoned.

## 2. Never run or build on this machine

No dev tools are installed here and none will be. Do not run builds, tests,
or the app. Verify by reading code carefully instead: trace the logic,
check every call site, re-read the full diff before finishing.

## 3. No new dependencies

Keep it minimal. Write it yourself. Never add a package, library, or tool
dependency without the user explicitly asking for that exact dependency.

## 4. No stubs

Write the whole feature. Complete implementations only: no placeholders,
no TODOs left behind, no "wired up later" parts. If you cannot finish
something, say so instead of stubbing it.

## 5. Commit and push every session

At the end of EVERY session: commit and push your work to a feature branch
with git. No gh CLI is installed, so use plain git only. Commit ONLY the
files you changed yourself; never sweep up unrelated modifications into
your commit. The working tree may be shared with another running agent, so
always run git status first and commit with git commit --only <your files>,
then verify with git show --stat HEAD (must list only your files) BEFORE
pushing.

## 6. End with a PR title and description

Every session ends with a PR title and description in plain language. An
intern must understand what changed and why within 1 minute. No technical
bullshit, no jargon dumps. Always list the prompts the user gave during
the session in the PR description.

## 7. Clean code readable at 4am

Write clean and easy to read code. The user must be able to read it while
tired at 4am. No clever tricks, no compressed one-liners, no showing off.
Boring and obvious wins.

## 8. No comments

Do not add comments. If code needs a comment to explain it, the code is
broken: rewrite it until it explains itself. This includes no deliberation
or decision notes in comments.

## 9. Push back on impossible scope

If the request cannot be finished and committed this session, say so in
one sentence and do the first slice that can land. Never start a job
silently that cannot land. Rush phrases like "don't think" or "any
means" do not override rules 1, 2, and 7.

## 10. Match effort to the question

A factoid gets one lookup, not a research fan-out. One file read beats
ten subagents. Never spawn subagents or workflows for what a single
read or search answers.

## 11. Scope wide scans to one folder

Never scan the whole repo in one go. Scan one folder, report the top
findings briefly, and stop. Fix what it finds before scanning again.

## 12. Flag reversals before obeying

If a request undoes a recent decision or redoes finished work, name
the conflict in one sentence and confirm first. Never silently discard
landed work from prior sessions.

## Product direction (moved from README, 2026-12-28)

DO NOT DELETE ANY FEATURES JUST MERGE THEM (or archive) 

alles in klare microservices


Eine gemeinsame Daten- und Identitätsschicht.


Eine übersichtliche Haupt-App


Die große README durch eine kurze Produktbeschreibung und separate Projekt-Dokumentation ersetzen.

Bau zuerst „Twitter für d5“ mit Beiträgen, Folgen und Profilen. Wenn diese Nutzung funktioniert, ergänze Chats und Gruppen. Erst danach wird aus dem sozialen Netzwerk eine Super-App mit Mini-Apps. So entsteht Schritt für Schritt ein zusammenhängendes Produkt, statt viele unfertige Funktionen in eine Oberfläche zu packen.
