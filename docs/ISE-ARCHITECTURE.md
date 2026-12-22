# Intelligent Speaking Engine (ISE) — Architecture proposal
Date: 2026-12-22. Status: proposed, not implemented. UI baseline V3.3.17 (commit 35d53865ed6f7be1af4c955487f8d26034860f65); deployment not verified in this interaction.

## Product objective
Generate natural, balanced, personalised speaking-test dialogues grounded in actual class grammar, vocabulary, expressions, selected topic, and each speaker's personal ideas. Exam duration baseline 4–6 minutes, configurable. Preserve approved English-only UI; no unrelated visual changes.

## Existing implementation history
V3.3.13 restored Octavio #087E8B, Julia #8951BD unchanged, primary #4682B4. V3.3.14 removed visible version. V3.3.15 Classic custom topic selector, dynamic labels without topic-specific icons. V3.3.16 shared Grammar & Class Materials popup below speakers, camera and multiple images only, thumbnails, shared viewer, white title, 8px topic label spacing. V3.3.17 removed routine playback status and Learning context label, preserved errors. Captures currently session-local; no AI processing. Android end-to-end validation remains necessary.

## Conceptual architecture
```mermaid
flowchart TD
 A[Speaker 1: images and audio ideas] --> E[Multimodal AI engine]
 B[Speaker 2: images and audio ideas] --> E
 C[Shared class materials: images] --> E
 D[Selected topic and exam constraints] --> E
 E --> P[Pedagogical plan]
 P --> G[Dialogue generation]
 G --> Q[Quality evaluation]
 Q -->|Revise if necessary| G
 Q -->|Approved| T[Speech production and word timestamps]
 T --> U[Existing trainer interface]
```
## Logical responsibilities
1. Class Material Interpreter: extract grammar, vocabulary, expressions and examples with image source IDs and uncertainty.
2. Speaker Context Analyzer: transcribe audio, interpret images, distinguish each speaker, never invent personal facts.
3. Pedagogical Planner: choose target structures, level, coverage and natural contexts.
4. Dialogue Generator: structured turns with stable speaker IDs, topic, target duration, balanced participation and grammar annotations.
5. Quality Evaluator: validate schema, grammar coverage, factual grounding, duration estimate, naturalness, balance; bounded revision loop, report uncertainty.
6. Speech Production: natural role voices, actual word timestamps, cache audio by text/voice/settings hash.

## Deployment architecture
```mermaid
flowchart TD
 F[GitHub Pages frontend] -->|Authenticated HTTPS| API[FastAPI backend]
 API --> V[Multimodal LLM adapter]
 API --> S[STT adapter]
 API --> T[TTS adapter]
 API --> D[Structured data and media storage]
```
Proposed initial stack: FastAPI, Docker, one multimodal provider; candidate OpenAI, Gemini, Claude; Whisper/Groq STT and OpenAI TTS/ElevenLabs candidates. No vendor or model version finalized. Benchmark on real class material before choosing. No fine tuning, vector DB or distributed multi-agent system required for MVP.
Never expose API keys in GitHub Pages, public repository or client code. Authenticate backend, restrict CORS, rate limit, validate MIME/size, set retention and deletion controls, isolate untrusted uploaded text from instructions, prevent prompt injection, require explicit user generation action. Do not commit personal images/audio. No external upload until user initiates processing and understands provider use.

## Data contracts (proposed)
AcademicProfile: source IDs, grammar targets with evidence and confidence, vocabulary, expressions, level, unresolved items.
SpeakerProfile: stable ID, display name, source IDs, transcribed ideas, confirmed facts, uncertainties.
DialogueRequest: topic, question, academic profile, speaker profiles, target duration, level.
Dialogue: ordered turns {speaker_id,text,grammar_annotations}, coverage, duration estimate, validation report.
SpeechAsset: turn ID, audio reference, voice, word timing, duration, hash.

## Roadmap
ISE-0: document requirements and freeze approved UI; verify baseline deployment and Android.
ISE-1: local backend prototype, image interpretation to validated academic profile with evidence, user review.
ISE-2: speaker image/audio interpretation, structured context and privacy.
ISE-3: plan, generate and evaluate dialogue; test against actual class images and exam rubric; bounded retries.
ISE-4: speech assets and word timestamps, validate playback and fallback.
ISE-5: authenticated frontend integration, generation progress, errors, cost and privacy controls, Android acceptance.
Acceptance: no invented class content, target grammar covered naturally, balanced speaker turns, 4–6 minute target configurable and measured using generated audio, valid schema, no secrets in client, no unintended UI changes.

## Contingency
Keep existing prebuilt dialogues and playback working without AI. Use feature flag for new generation; separate backend from frontend. Record decisions, test results, commits and deployment state in repository. Roll back to approved baseline if regression. No UI changes authorized by this architecture proposal.

## Approved direction — simplified execution
Architecture accepted by Octavio. Keep logical stages as internal responsibilities, not separate mandatory laboratories. Deliver one vertical MVP: class images + speaker inputs + topic -> structured analysis -> dialogue + contextual grammar explanations -> existing playback. Add speech improvements and hardening incrementally. Wait for Octavio's next implementation instruction; no frontend changes authorized here.

## Visual archive
![Conceptual architecture](diagrams/ise-concept.svg)
![Deployment architecture](diagrams/ise-deployment.svg)
![Shared learning context](diagrams/ise-shared-context.svg)
These are standalone vector reconstructions of the conversation diagrams, not screenshots or Mermaid renders.

## Grammar Explorer — proposed interaction
Both highlighted grammar spans and grammar labels open the same contextual explanation popup. Preserve approved card styling and speaker colours; yellow active-word playback highlight takes priority. Explanation in English: grammar name, usage, exact sentence, structure, why it applies here, additional examples, common mistake and correction, source image reference when available. Model output should include stable annotation ID, exact span offsets, grammar target ID, explanation, examples, evidence references and uncertainty. Validate span offsets against original text; no invented source references. Prototype only, no UI implementation yet.

## Current architecture authority
Historical proposal above is retained for context. Current execution and domain design are governed by ISE-UNIVERSAL-ROADMAP.md, ISE-FRONTEND-ARCHITECTURE-AUDIT.md and ISE-DOMAIN-CONTRACTS.md. Initial backend lab exists; full generation remains unimplemented.
