# Demo expansion — status
2026-12-22
Branch experiment/demo-all-topics. Content commit 9ba31a8ef832aff6030c0c4666cad025d74b780f.

Static verification: seven blocks x twelve turns; every turn contains at least one grammar phrase; 69 additional grammar entries; 36 turns changed compared with main; first topic and speaker order unchanged. Removing dialogue declaration and added grammar pushes yields byte-identical remaining index.html against main. This is static matching, not browser or pedagogical QA. Some grammar explanations remain generic and require contextual review. Eleven redundant additions removed.

Release gate: no new ElevenLabs assets generated; no accessible ElevenLabs tool confirmed. Existing neural assets may not match revised text. Do not merge or deploy until exact text/speaker/audio hashes, actual word timing, natural voice, all 84 cards, Android, themes and 12 speeds are verified. Main remains stable. No background job active. Research and architecture documents are on main. Next: recover authorized TTS generation workflow and credentials without exposing secrets, review dialogue coherence and grammar, generate missing audio, validate and deploy. Rollback: retain main and experimental branch separately.
