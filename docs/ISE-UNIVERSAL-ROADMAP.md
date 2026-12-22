# ISE — Universal development direction
Date: 2026-12-22. Decision: user-approved direction. Laboratory implementation started; architecture reconciliation is the active gate.
## Governing principle
Invest in universal, reusable, automated and verifiable generation and validation engines, not manual perfection of temporary demo content. Preserve the existing dashboard, approved UI, seven demo blocks and 84 audio assets as regression fixtures and fallback. Do not manually audit every demo annotation unless needed to validate a general mechanism.
## Product objective
Create arbitrary topics and questions; collect each speaker's ideas through existing image/audio inputs and shared class materials; interpret evidence, plan pedagogically, generate natural balanced dialogues, contextual grammar and GLS v1.0 labels, validate, produce natural audio and actual timestamps, and deliver dynamically to the existing dashboard. No invented personal/class facts. User explicitly initiates generation.
## Universal quality architecture
Generator -> deterministic schema, exact spans, speaker IDs, label length, dependencies and timing checks -> separate linguistic/pedagogical evaluator -> bounded targeted revisions -> acceptance or needs_review. Evaluate grammar explanations, examples, component colouring, naturalness, grounding, speaker balance and configurable exam duration. Validate actual audio duration and timing. Use diverse held-out cases, not only demo topics; human review calibrates evaluator, which is not proof of correctness.
## Resource dependency engine
Stable IDs, versioned schemas, content hashes, persistent jobs and immutable assets. Cache TTS by exact text, speaker voice, provider/model/settings; timestamps bound to audio hash; prosody bound to audio hash and algorithm version. Label-only edits retain audio; text edits invalidate affected turn grammar/audio/timing/prosody; voice edits invalidate affected speaker audio derivatives; UI changes retain content; new topics generate only new assets. Reuse validated assets with tenant isolation. Dynamic content via authenticated backend, not GitHub Pages redeploy. Separately profile Pages packaging/upload/verification before choosing caching; no compilation cache currently required for static UI.
## Roadmap
1. ISE-01 Architecture Reconciliation: audit frontend, map every control to domain/client state, define versioned contracts and relational model, roundtrip existing fixtures, resolve source scope and security, then additive migrations and synthetic HTTPS connectivity. See ISE-FRONTEND-ARCHITECTURE-AUDIT.md and ISE-DOMAIN-CONTRACTS.md. No public deployment until gate passes.
2. ISE-02 Multimodal input: class images, speaker images/audio, source evidence, transcription and uncertainty.
3. ISE-03 Pedagogical generation: arbitrary topics/questions, dialogue, contextual grammar and GLS.
4. ISE-04 Universal quality: deterministic and semantic gates, bounded revisions, generalisation tests.
5. ISE-05 Speech production: natural voices, real timing, selective regeneration and cache.
6. ISE-06 Prosody laboratory: actual audio, alignment, comparative benchmark, confidence/abstention; no fabricated emphasis.
7. ISE-07 Integration: existing Topic Manager, speaker profiles, class materials, Grammar Explorer and playback; no unapproved UI redesign.
8. ISE-08 System validation: diverse topics/levels, Android, themes, speeds, privacy, failure recovery, rollback.
## Execution strategy
Deliver a thin vertical MVP across steps 1–5 and 7 before expanding; prosody research can run independently. FastAPI/Docker, persistent jobs, PostgreSQL/private media storage proposed; provider selection after benchmark. No secrets or personal media in Git/Pages. Auth, authorization, consent, retention, deletion, rate limits, input validation and prompt injection protection. Existing demo stays available behind fallback. Record baseline commit, test evidence, decisions and deployment status; isolate development and roll back on regressions.
## Planning estimate (not a promise)
Assuming available repo write access, backend hosting, provider credentials and prompt user acceptance: MVP 3–5 focused development days; integrated robust beta 8–15 focused days total; validated prosody adds roughly 5–15 days depending on corpus and human annotations. Production hardening may add 3–7 days. These are engineering effort estimates, not unattended execution or guaranteed calendar delivery. Human/device testing and provider access can extend them.
## References
ISE-IMPLEMENTATION.md, ISE-ARCHITECTURE.md, PROSODY-RESEARCH.md, TOPIC-MANAGER-SPEC.md, GRAMMAR-LABEL-STANDARD.md. This decision supersedes the earlier manual demo-perfection priority, not the approved UI or security requirements.

## Current authoritative execution order
ISE-01A initial validator and PostgreSQL lab verified (CI 51041358603); ISE-01B frontend audit saved; ISE-01C domain contract/traceability candidate saved; ISE-01D fixture exporter and roundtrip next; ISE-01E resolve open decisions and implement secure migrations; ISE-01F synthetic HTTPS and Android connectivity; then ISE-02 onward. Earlier connectivity-first order is superseded. See ISE-STATUS.md and ISE-HANDOFF.md. Preserve main.
