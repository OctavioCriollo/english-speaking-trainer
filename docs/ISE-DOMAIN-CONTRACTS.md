# ISE-01 — Architecture reconciliation: contract and traceability v0.1
Status: design candidate; execution authorized 2026-12-22. No production migration approved yet.
## Domain mapping
| Frontend feature | Persistent domain | API operation | Acceptance |
|---|---|---|---|
| Topic picker and manager | topic, topic_revision, active ordering | list/read/create/update/archive topics | 1–10 active, title <=100, question <=300, stable IDs, no stale dialogue after question edit |
| Participant name | participant, session_participant | update participant snapshot | rename preserves role and voice |
| Participant images/audio | media_asset, session_source | upload/list/delete source | owner, role, order, MIME, size, duration, checksum, consent |
| Class images | media_asset, session_source | same source API, shared scope | no speaker attribution |
| Gallery/zoom/waveform | client state | signed media read | existing controls unchanged |
| Dialogue cards | dialogue_revision, dialogue_turn | approved bundle read | ordered exact text, two stable roles |
| Grammar Explorer | grammar_annotation | approved bundle read | all ten legacy fields preserved, exact UTF-16 spans, semantic gate |
| Audio and yellow words | speech_asset, word_timings | approved bundle read, signed media | exact text/voice/audio identity, timing provenance |
| Playback controls/theme | client state | none | 12 rates, repeat, previous/next, individual play |
| Generation | job, validation_report, source_interpretation | generate/status/retry/cancel | idempotency, immutable input snapshot, atomic approval |
| Prosody | prosody_result | optional bundle extension | audio hash, algorithm version, confidence; absent until validated |
## Relational design candidate
All owned records carry workspace_id; composite foreign keys enforce same-workspace links. UUID IDs except legacy seed mapping. Account identity comes from verified auth subject, never client claims. Topics have immutable revisions (unique topic_id, revision), active order unique per workspace; topic revision holds title/question. Sessions reference topic revision and approved dialogue revision; session_participants unique(session,role), snapshot display name and voice configuration. Media assets store private object key, MIME, bytes, SHA256, duration_ms, state; session_sources link media to session and optional participant, purpose, order, consent and source revision. Shared academic source has null participant. Interpretations reference source and input hash, provider/model/schema version, evidence/confidence JSONB. Dialogue revisions reference session and immutable input snapshot/hash; turns unique(revision,ordinal), role FK to session participant, exact text/hash. Grammar annotations reference turn, start/end UTF-16, full explanation JSONB with typed formula/parts/example spans. Speech assets reference turn and resource, exact text hash, voice/settings/provider/model, audio hash, duration_ms, timing provenance; word timings may be validated JSONB with ordered text offsets and start/end ms. Prosody results reference speech audio hash and algorithm version. Jobs reference session/input revision, stage/state, idempotency key, lease, attempts, progress, error; validation reports reference candidate revision and stage. Resources are owner-scoped immutable cache entries with dependency hashes and lifecycle. Preferences optional, not MVP. No media bytes in SQL or Git. Use transactional publication and explicit retention/deletion; do not cascade-delete shared media while referenced.
## Bundle contract v0.1
Envelope: schema_version, session_id, topic_revision_id, dialogue_revision_id, participants[], turns[], validation_state. Each turn: id, ordinal, role_id, text, grammar[], speech|null, prosody|null. Grammar: id,start_utf16,end_utf16,phrase,name,rule,use,why,examples,bad,good,parts,exampleMarks, optional evidence; legacy parts/marks retained losslessly, typed spans introduced alongside. Speech: asset_id,text_sha256,audio_sha256,voice_id,provider,model,settings,duration_ms,url,marks,timing_provenance; unknown legacy metadata explicitly null, never invented. Legacy marks [seconds,word] preserved; normalized offsets/end times only when measured or deterministically aligned with explicit provenance. No estimated timing labeled real. Fixture import is not semantic approval. Stable role IDs independent of names.
## Migration and acceptance gate
1. Build read-only fixture exporter and roundtrip validator from main (7 x 12 turns, 84 audio entries, legacy and per-sentence grammar). Verify exact text, role, all grammar fields and marks; distinguish unknown metadata. No manual rewrite or audio regeneration.
2. Resolve source scope/save-cancel semantics and auth boundary. Recommended session snapshots with explicit reuse; not silently approved.
3. Implement versioned Pydantic contracts and additive migrations; test fresh and existing DB, tenant isolation, deletion, idempotency, rollback.
4. Adapter test against existing dashboard without UI redesign; synthetic HTTPS lab only after security gate.
5. Continue universal roadmap vertical MVP. No public personal data or deployment before approval and tests.
