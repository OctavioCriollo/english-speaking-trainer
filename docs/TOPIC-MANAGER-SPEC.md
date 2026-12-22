# Custom Topic Manager — functional specification (pending UI/icon approval)

Date: 2026-12-22
Status: **implemented as initial frontend topic manager; browser-level validation pending**
Scope: English Speaking Trainer dashboard, topic selector only.
Source: user request to manage 1–10 topics and explicit approval to document the content-dependency problem.

## Requested behaviour

- Add **one square management button**, immediately to the right of the existing topic selector. Approved by user: **Edit** (notebook and pencil) icon, **Outlined** styling. Respect and test the pre-existing dark and light themes.
- Manage **1 to 10 user-selected topics**: create, rename/edit, replace, select, and delete topics. The user may remove unwanted predefined topics from their active selection. Prevent deletion of the last remaining active topic.
- Preserve the current styling and approved behaviour of dialogue cards, playback controls, Grammar Explorer, class material capture, participant profiles, and other components. No additional badges, texts, icons, banners or layout redesigns without explicit approval.
- The manager and all user-visible labels should be in **English**, consistent with the existing app. Avoid exposing implementation notes, placeholder status, and development warnings in the dashboard.

## Critical content integrity constraint

A topic is **not merely a display label**. It must be backed by a coherent set of:
1. Topic identity and title.
2. Questions/learning objectives for that topic (including the intended structure/count).
3. Speaker-tagged dialogue turns associated with each question.
4. Grammar annotations and contextual explanations bound to exact dialogue text.
5. Corresponding audio assets for both speakers and genuine word timing metadata where available.

Do **not** map a newly named topic onto a different topic's old questions or dialogues. Do **not** play stale audio when text, speaker, or timing no longer matches. The UI must distinguish content that is ready from content awaiting authoring/generation, with approved user-facing copy rather than development status.

## Suggested data contract (proposal, not yet built)

```json
{
  "id": "stable-topic-id",
  "title": "Job Interviews",
  "origin": "custom",
  "questionIds": ["question-id"],
  "state": "draft",
  "questions": [
    {
      "id": "question-id",
      "prompt": "Tell me about yourself.",
      "dialogueId": "dialogue-id"
    }
  ],
  "dialogues": [
    {
      "id": "dialogue-id",
      "turns": [
        {
          "id": "turn-id",
          "speakerId": "octavio",
          "text": "Example dialogue text.",
          "grammarAnnotations": [],
          "audioAssetId": null
        }
      ]
    }
  ]
}
```

The contract is illustrative. Persistent content must have stable IDs rather than relying only on topic array indexes, because editing or reordering topics must not corrupt audio/grammar associations.

## Content authoring and persistence — decisions to implement

- Permit the user to enter a topic name without silently inventing questions or dialogue. Provide an explicit flow to supply or generate associated questions and dialogue; AI generation requires separate user action/consent, following the ISE architecture.
- **Preserve existing predefined topic material** even when a topic is removed from the user's active list. Prefer deactivation/archiving over irreversible deletion of existing assets. Confirm destructive actions involving user-created content.
- Persist customized topic selection and content across browser reloads, accounting for the existing GitHub Pages static deployment. Choose local or authenticated storage deliberately; browser-only local storage does **not** sync across devices and can be cleared. Do not promise cross-device sync without a backend.
- Topic replacement must invalidate and/or regenerate text-dependent grammar and audio assets. Audio timestamps must match the actual words. Fall back to existing playback where safe.
- Do not place ElevenLabs API keys or any AI provider secrets in static GitHub Pages code. Generate audio via an authorized backend/Actions pipeline; do not automatically call paid services just because a topic title was added.
- Migration: preserve existing predefined topics and active selection during upgrade. Support rollback, export/backup of user-authored content before destructive migrations.

## Current implementation observations (2026-12-22)

- `index.html` currently declares **7** data topics and 7 dialogue sets with **12 turns each** (84 turns total).
- The visible topic selector label still says **"6 topics / 7 questions"**, a mismatch that requires a separate product decision; do not change the label casually.
- `index.html`, `neural-audio.js`, and `elevenlabs-pilot.js` use content indexed by topic and turn. A topic manager will require safe stable-ID mapping or a compatibility adapter. Current ElevenLabs generated assets are associated with the first topic; the older audio path covers other topics.
- An initial scoped implementation is now in `index.html`. User approved Edit / Outlined, and explicitly reminded that both dark and light themes must be supported. The editor uses localStorage: saves only within the current browser, not across devices. A custom topic can have a title, question and speaker-labelled dialogue; device TTS is used until matching generated audio exists. Existing predefined content is retained in the code even when deactivated from the active selection. Real-device acceptance testing remains necessary.

## Acceptance tests (implementation gate)

1. Select from 1, 2, 3, through 10 active topics; block 0 and 11.
2. Create, rename, replace, archive/delete and reorder only when explicitly approved; persist correctly after reload.
3. Never show a topic with mismatched questions, dialogues or old audio; check speaker and text identity, word timings, and grammar offsets.
4. Maintain existing audio, highlighted words, grammar explanations, participant profiles, captures and topic switching for all predefined topics.
5. Verify desktop and Android Chrome/Brave accessibility, touch targets, focus, labels, overflow, and state across refresh.
6. Do not expose developer notes, AI implementation messages or API keys on user-facing screens.
7. Test rollback and migration with existing preferences and assets.

## Non-goals for this note

This file **does not authorize** code edits to the dashboard, topic manager implementation, AI dialogue generation, new visible badges or any UI redesign. Implementation should follow explicit icon/style approval and incremental verification.

## Related

See `docs/ISE-ARCHITECTURE.md` for the already-discussed content generation and audio architecture. Follow the project's backup/contingency principle before modifying the data model.

## Approval and implementation log (2026-12-22)
- User selected **Edit icon** and **Outlined** button style, with explicit requirement to accommodate both dark and light themes.
- UI implemented in `index.html`, next to the existing selector, with scoped theme-aware CSS; existing dialogue card markup and the audio integration were not intentionally altered.
- Default predefined topic numbering `1A`/`1B` retained.
- Not yet verified on Android Chrome/Brave; don't mark device acceptance complete before hands-on test.
- Custom topics store title, question, two-speaker dialogue; prebuilt content stays intact. No new AI content is silently generated, and no API keys are sent to the frontend.
- Follow-up: evaluate safer cross-device persistence and restoration/backup before enabling destructive content workflows.
