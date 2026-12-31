# Phase 5: Deepen the shared layers

Step 1 (this PR): one shared local identity (app/src/identity.js) for profile,
feed and guestbook, replacing separate demo state. No server, no new deps.
Step 1b (this session): unified `d5:` storage contract, legacy-key migration and verified local session in `app/src/store.js` + `app/src/identity.js`; decisions for all slices in `docs/superapp-slices.md`.
Step 2: server-backed profiles/feed over the d5: store (needs hosting decision).
Step 3: native-port backlog (44 Python standalones, 48 web candidates),
smallest first, one per PR, archive/merge never delete.
