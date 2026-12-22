# Initial fixture inspection
{
  "baseline": "a73a2ccf0e3ca1f4ff6b2e4d03d233f369a79663",
  "manifest": "48135b4d896b6c1ecfcfcf6c4c210bc17755d744",
  "turns": 84,
  "exactRoundtrip": true,
  "audioMatches": 84,
  "explicitGrammarTurns": 72,
  "legacyGrammarTurns": 12
}
In-memory JSON roundtrip only; not a reusable exporter, database test, or complete grammar roundtrip. Legacy first block requires extraction of grammarSamples, grammarParts and example marks. Next implement repeatable exporter and tests; no semantic or acoustic approval.
