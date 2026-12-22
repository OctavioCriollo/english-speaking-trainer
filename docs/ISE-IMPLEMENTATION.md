# Intelligent Speaking Engine — Implementation architecture
2026-12-22. Proposed architecture accepted for further investigation; not implemented. Preserve existing approved UI. See ISE-ARCHITECTURE.md and PROSODY-RESEARCH.md.

## Current baseline
index.html inspected through V3.3.38 comments. Seven fixed dialogue blocks, twelve turns each. Static grammarSamples and annotateGrammar/openGrammarExplanation. Word spans use UTF-16 offsets. neuralStart uses audio.currentTime and marks; browser speech synthesis fallback uses boundaries or estimated timing. Profiles and grammar images are session-local. First ElevenLabs pilot has 12 MP3s. Australian verification flag is metadata, not independent accent assessment. No real PCM analysis yet. Prior architecture baseline V3.3.17 is historical.

## Architecture
GitHub Pages frontend -> authenticated HTTPS reverse proxy (Traefik/Caddy) -> FastAPI/Pydantic API -> persistent job queue -> ISE worker and separate prosody worker -> PostgreSQL metadata and private object storage. Docker Compose, Redis/Celery/RQ or simpler persistent queue; CPU initially, optional GPU after benchmarks. No Kubernetes or distributed agents needed for MVP.
Logical modules: Class Material Interpreter (image source IDs, uncertainty), Speaker Context Analyzer (STT and image/idea extraction, stable speaker IDs), Pedagogical Planner (level, objectives, coverage), Dialogue Generator (natural balanced turns), Quality Evaluator (bounded revision), Grammar Explanation Engine (exact spans, rules, contextual why, examples, common errors), Speech Production Engine (natural role voices, actual timestamps), Prosody Analysis Engine (validated acoustic metadata).
Capture -> interpretation -> uncertainty confirmation -> plan -> dialogue -> QA -> TTS -> prosody -> session. Keep prebuilt dialogue fallback. Never invent class or personal facts. Treat uploaded content as data, not instructions.

## Provider evaluation
OpenAI/Gemini/Claude multimodal structured output candidates; benchmark on actual class images, speaker ideas, grammatical correctness, grounding, latency, cost. One provider adapter initially, no final selection. Groq/Whisper STT; ElevenLabs/OpenAI TTS candidates. Verify Australian voices and real timestamp availability. Cache by exact text, voice, settings and provider version hash. No fine-tuning/vector database required for MVP.

## Contracts
AcademicProfile: source IDs, grammar/vocabulary objectives, evidence, confidence.
SpeakerProfile: stable ID, supplied ideas, transcription, source references, consent.
DialogueRequest: topic, speaker IDs, level, target duration, constraints.
Dialogue: stable turn IDs, speaker IDs, exact text, revision, source references.
GrammarAnnotation: turn ID, UTF-16 start/end, exact substring, grammar ID, rule, why, examples, bad/good, sources, uncertainty.
SpeechAsset: turn ID, text hash, voice, audio hash, duration, word marks, storage key.
ProsodyAnnotation: see PROSODY-RESEARCH.md.
ValidationReport: checks, failures, coverage, revisions, warnings.
LearningSession: IDs, state, versions, references to all assets.
Use deterministic substring validation; reject invalid offsets and stale audio. Preserve yellow highlight priority and existing Grammar Explorer. No changes to visual layout without explicit approval.

## API and jobs
POST /v1/sessions; POST /v1/sessions/{id}/materials; POST /v1/sessions/{id}/speakers; POST /v1/sessions/{id}/generate; GET /v1/jobs/{id}; GET /v1/sessions/{id}/{dialogue,grammar,speech,prosody}; DELETE /v1/sessions/{id}. Proposed endpoints, not live. Async states queued/running/needs_review/succeeded/failed; retry individual stages idempotently, bounded revisions. Plan 4–6 minute exam by WPM and pauses, then check actual generated audio duration and speaker balance.

## Security and operations
No API keys in Pages or Git; Pages visibility may differ from private repository. Authentication, per-session authorization, CORS allowlist, rate limits, MIME/size checks, signed media URLs, explicit consent, retention/deletion, encrypted transport, provider data policy review, prompt injection defenses, logs without sensitive content, backup/restore and rollback tests. Personal media never committed. Feature flags and prebuilt fallback.
Illustrative cost only: 30 sessions x 4000 characters, ElevenLabs assumed $0.04–0.08/1000 chars, STT 5 minutes/session at $0.04/hour, LLM assumed $0.05/session, server $10/month; roughly $16.40–21.20 before storage, taxes, retries, licenses, alignment or GPU. Not a quote.

## Proposed repository structure
docs/decisions/, research/prosody/{corpus,annotations,experiments,algorithms,reports}, backend/{api,core,academic,speakers,dialogue,grammar,speech,prosody,providers,schemas,tests}, deployment/{Dockerfile,compose.yaml}. These directories are proposals, not existing implementation.

## Roadmap and gates
Demo D1 backup, D2 enrich six remaining dialogue blocks, D3 grammar coverage, D4 72 new real audio assets, D5 QA, D6 Pages deployment. Preserve first pilot, styles and controls. Never ship stale audio with new text.
Prosody P1 obtain actual pilot bytes and corpus audit; P2 alignment; P3 compare methods; P4 calibrate confidence; P5 sidecar prototype. No production integration until evaluation and approval.
ISE I1 contracts/backend; I2 material interpretation; I3 dialogue/grammar; I4 speech; I5 integrated validation. Test source grounding, exact spans, speaker balance, duration, timestamps, privacy, failure recovery, Android, both themes and all 12 speeds. No provider benchmark or acoustic measurement completed yet.
Record actual commit, tests, deployment status and next action after each stage. Do not claim background execution or deployment without evidence.

## Current architecture reconciliation override
The historical baseline above is superseded by 84 audio entries across seven blocks and the verified initial PostgreSQL lab. Use ISE-UNIVERSAL-ROADMAP.md for current sequencing and ISE-DOMAIN-CONTRACTS.md for complete candidate contracts, including all Grammar Explorer fields. No public deployment before reconciliation gate.
