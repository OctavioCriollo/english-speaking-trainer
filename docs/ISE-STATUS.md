# ISE status and contingency
2026-12-22. Branch experiment/ise-backend. Baseline lab commit dbd5ebd9da5ecd3d90c55d7171761bb3b1b31a1c; CI run 51040508945 success. Frontend main/Pages unchanged. Existing topics reused; no new topic creation required.
Recovery: open this file, ISE-UNIVERSAL-ROADMAP.md, ISE-BACKEND-LAB.md and ISE-IMPLEMENTATION.md; inspect branch head and latest CI before proceeding. Do not merge or deploy failed changes. Revert experimental commits if needed; preserve main and demo assets. Never store credentials or personal media in Git.
Next: durable session/job storage, authentication, resource dependencies, provider adapters, temporary hosting, integration. No public API yet.

## Next increment
Commit 2076257be528e8a2761f6c576a6e483706feca15 adds initial PostgreSQL migration (sessions, jobs, tenant-scoped resource metadata), canonical SHA-256 resource keys and four cache-key tests. Migration not yet applied; no DB connection or job execution yet. CI pending. Next: run migration in CI, authenticated persistence API and worker.

## Connectivity-first plan
ISE-01A verified; B PostgreSQL persistence, C authentication, D temporary hosting, E HTTPS client connectivity, F Android verification. New code: database session create/read, single-owner lab token (not production authentication), explicit CORS, Compose PostgreSQL and integration smoke test, standalone api-client.js not loaded by dashboard. Local-only credentials are synthetic; replace before hosting. No public deployment or personal data. CI must pass before D. Existing topics only; no UI redesign.

## Frontend-driven architecture gate
CI 51041358603 completed successfully. Audit docs/ISE-FRONTEND-ARCHITECTURE-AUDIT.md committed 8d120aeac8b86c8ccc97a9be7525744be13f95a7. Pause public deployment and further schema implementation until domain contracts and source scope are reconciled. Next: versioned data model, traceability and existing-topic bundle roundtrip. Stable frontend unchanged. Static audit only; browser/audio tests pending.

## Current checkpoint (supersedes earlier next steps)
ISE-01C contract and traceability candidate saved (6379f22); roadmap updated (7b91d0e). Next ISE-01D read-only fixture exporter/roundtrip. No new migrations or hosting yet. See ISE-HANDOFF.md. Open source scope and auth decisions remain. Main unchanged.

ISE-01D started: ISE-FIXTURE-CHECK.md (34e91f1) records 84 exact JSON roundtrip turns, 84 matching audio entries, 72 explicit grammar turns and 12 legacy grammar turns requiring extraction. Repeatable exporter, full grammar roundtrip and DB tests remain pending. No frontend changes.

ISE-01D exporter implemented (4bae061), CI step added (9c1a480). Independent in-memory extraction found 23 legacy samples, 92 visible annotations, 0 turns without grammar. CI execution pending; no DB roundtrip or browser test yet. Next verify CI, implement typed bundle and persistence tests.
Fixture exporter CI step and prior Python tests passed in run 51047543518. Typed fixture contracts and real bundle roundtrip test added (c74eb32, 5c0c6ab); new CI pending. Fixture-only contracts, not production schema; speech/catalog still raw dictionaries for fidelity. Next verify typed roundtrip, design secure additive migrations and DB roundtrip. No Android test needed until actual frontend integration; notify user with specific acceptance steps. Main unchanged.

2026-12-23: CI 51047766560 at 719c490 verified successful including fixture/Pydantic tests and authenticated PostgreSQL persistence. Comprehensive review saved in ISE-COMPREHENSIVE-TECHNICAL-REVIEW.md. Next relational design and full DB roundtrip; no public backend or frontend changes.

ISE-01D/E: isolated fixture schema migration 002, transactional store/load and 84-turn PostgreSQL roundtrip test implemented (e34ba2f, 90c1130, 844161a). CI pending. Lab-only JSONB payloads, not final domain schema or production authentication. Tests cover repeated migration, owner filtering, new connection retrieval, exact equality and cascade deletion. No frontend changes. Next verify CI, resolve source/auth decisions and finalize relational design.

CI 51306848474 verified all steps including full 84-turn PostgreSQL roundtrip. Added gated read-only lab fixture API (4f86f4f) and local Compose flag (5614e86). HTTP roundtrip test update not completed; pending verification. No public hosting or frontend changes. Next complete HTTP test and verify CI, then secure domain design and frontend adapter. Lab owner token remains non-production.

CI 51307374365 completed successfully for prior endpoint code. Added TestClient route tests for disabled gate, missing record and exact real fixture HTTP serialization with mocked DB and identity. New CI pending; these tests are not live authenticated PostgreSQL HTTP roundtrip. That remains pending. No frontend or public deployment changes.

CI 51307842013 passed route serialization tests. Live HTTP test now implemented in verify_fixture_db.py (fd281de), CI configured to exercise real local API with synthetic lab identity, reject unauthenticated request and compare full JSON to original. Await new CI; no frontend changes. Next verify live roundtrip, then secure client adapter and domain decisions before external hosting.
