# d5 Enhancement Proposals

25 ten-pager enhancement proposals (5 workers x 5 ideas), each 3000+ words
with Title, TL;DR, and sections 1-5. All word counts verified 2026-12-18.

## Worker 1 — Architecture and tree repair

| # | Idea | File | Summary |
|---|------|------|---------|
| 1 | Split the App.jsx God-File into Registry, Router, and Shell Layers | [idea-1](worker-1/idea-1-registry-router-shell-split.md) | Decompose 678-line App.jsx into generated registry, pure router, shell chrome, and route views. |
| 2 | A Unified Storage and State Layer for the Super-App | [idea-2](worker-1/idea-2-unified-storage-state-layer.md) | Unify 4 storage conventions into one versioned slice store with migration and cross-tab sync. |
| 3 | Per-Tool Modules, Shared Primitives, and Route-Level Code Splitting | [idea-3](worker-1/idea-3-per-tool-modules-shared-primitives.md) | Restructure tools into one directory per tool with shared primitives and lazy chunks. |
| 4 | A Data Layer and Content Pipeline for Quiz Banks, Trip Content, and Segments | [idea-4](worker-1/idea-4-data-layer-content-pipeline.md) | Move datasets out of JS into validated JSON content with lazy loader, cache, and pipeline. |
| 5 | Server Consolidation, Catalog Generation, and a Coherent Tooling Gate | [idea-5](worker-1/idea-5-server-tooling-consolidation.md) | Consolidate dev/prod servers, add catalog generator, decompose check.py into d5tool. |

## Worker 2 — Testing and resilience

| # | Idea | File | Summary |
|---|------|------|---------|
| 1 | A Vitest Unit and Contract Test Suite for the d5 Shell Core | [idea-1](worker-2/idea-1-vitest-unit-contract-suite.md) | Table-driven tests pinning logic.js/store.js plus catalog/CCNA contracts with a coverage floor. |
| 2 | Resilient Catalog Loading, Error Boundaries, and Graceful Degraded Mode | [idea-2](worker-2/idea-2-catalog-resilience-degraded-mode.md) | Retry-with-backoff catalog loader, stale cache, per-route error boundaries, inline validation. |
| 3 | Hardening check.py and Building a Real CI Gate Matrix | [idea-3](worker-2/idea-3-check-hardening-ci-gates.md) | Modular skip-aware checker with JSON output, pytest tooling suite, required-gate CI matrix. |
| 4 | Game-Logic Correctness Harness: Extraction, Property Tests, and Fuzzing | [idea-4](worker-2/idea-4-game-logic-correctness-harness.md) | Extract pure game rules into testable modules, property-test with fast-check, fix bugs one per PR. |
| 5 | End-to-End Smoke Suite and Client Error Telemetry | [idea-5](worker-2/idea-5-playwright-smoke-telemetry.md) | Playwright data-driven route sweep plus focused flows and dependency-free error reporting. |

## Worker 3 — Performance

| # | Idea | File | Summary |
|---|------|------|---------|
| 1 | Measured Lazy Route Delivery with Enforced Bundle Budgets | [idea-1](worker-3/idea-1-lazy-routes-bundle-budgets.md) | Per-view Solid lazy map, prefetch runtime, manualChunks, budgets.json plus check-bundle.py gate. |
| 2 | Virtualized Lists and Indexed Search at Catalog Scale | [idea-2](worker-3/idea-2-virtualized-lists-indexed-search.md) | Dependency-free VirtualList, trigram+prefix search index, debounced inputs, pagination contracts. |
| 3 | A Shared Game Loop and Canvas Performance Budget | [idea-3](worker-3/idea-3-shared-game-loop-canvas-budget.md) | Fixed-timestep createLoop, DPR-capped canvas fit, input queue, dev FPS overlay, CI frame budgets. |
| 4 | HTTP Cache Hierarchy and Repeat-Visit Performance | [idea-4](worker-3/idea-4-http-cache-hierarchy-repeat-visits.md) | Header policy table, server validators/gzip/ranges, versioned service worker, dev parity. |
| 5 | Quota-Aware Client Storage with IndexedDB for Large Data | [idea-5](worker-3/idea-5-quota-aware-storage-indexeddb.md) | Budgeted Tier-1 localStorage, blob-native Tier-2 IDB with LRU eviction, lossless migration. |

## Worker 4 — Contributor experience

| # | Idea | File | Summary |
|---|------|------|---------|
| 1 | Zero-to-Running Onboarding: One-Command Setup and Doctor Diagnostics | [idea-1](worker-4/idea-1-zero-to-running-onboarding-setup-doctor.md) | One-command setup plus doctor diagnostics with 12 probes, toolchain pins, devcontainer. |
| 2 | The new-tool Scaffolding Generator | [idea-2](worker-4/idea-2-new-tool-scaffold-generator.md) | Interactive wizard with 4 kind-templates, diff-first registry patching, layout adapter. |
| 3 | Docs as Code: Contributor Handbook, ADRs, and Generated References | [idea-3](worker-4/idea-3-contributor-handbook-adr-docs-system.md) | Handbook, ADR process with first 5 records, generated references, link and prose lint in CI. |
| 4 | The Ten-Second Local Loop: Editor Defaults, Pre-Commit Hooks, Dev Inspector | [idea-4](worker-4/idea-4-local-loop-editor-precommit-inspector.md) | Editor defaults plus big-bang format, pre-commit hooks, dev inspector overlay, watch-mode checks. |
| 5 | The Contribution Highway: PR Templates, Changesets, Releases, Ladder | [idea-5](worker-4/idea-5-pr-release-changelog-contributor-workflow.md) | Kind-specific PR templates, changeset changelogs, curated release-PR flow, contributor ladder. |

## Worker 5 — UX, i18n, and offline

| # | Idea | File | Summary |
|---|------|------|---------|
| 1 | A Real Design System for d5: Tokens, Light/Dark Themes, Shared Primitives | [idea-1](worker-5/idea-1-design-system-light-dark-theme.md) | Design tokens, light/dark themes, and shared tool UI primitives for visual coherence. |
| 2 | One App, Two Languages: A Real Locale System with EN/DE Switching | [idea-2](worker-5/idea-2-locale-i18n-language-switch.md) | EN/DE locale system with persistent switching, catalogs, and locale-aware formatting. |
| 3 | Never Lose a Win Again: Quiz Persistence and the d5 Progress Hub | [idea-3](worker-5/idea-3-progress-hub-scores-achievements.md) | Unified progress store with quiz resume, Progress Hub dashboard, streaks, achievements. |
| 4 | Playable by Everyone: Touch Controls and the Accessibility Pass | [idea-4](worker-5/idea-4-touch-accessibility-inclusive-play.md) | Touch controls plus keyboard, screen reader, reduced-motion, and contrast support. |
| 5 | Take d5 Anywhere: Offline PWA, Share Cards, and Data Portability | [idea-5](worker-5/idea-5-offline-pwa-share-export.md) | Offline installable PWA with share cards, deep links, and file-based export/import. |
