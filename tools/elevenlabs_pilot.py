#!/usr/bin/env python3
"""Isolated ElevenLabs voice inventory / two-line TTS alignment pilot.
Never prints or persists API credentials. No dependency on the website."""
import json
import os
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

OUT = Path("pilot-output")
OUT.mkdir(exist_ok=True)
KEY = os.getenv("ELEVENLABS_API_KEY", "").strip()
if not KEY:
    raise SystemExit("Missing GitHub Actions secret ELEVENLABS_API_KEY")

def request(url, payload=None):
    headers = {"xi-api-key": KEY, "Accept": "application/json"}
    if payload is not None:
        headers["Content-Type"] = "application/json"
    req = Request(url, data=json.dumps(payload).encode() if payload is not None else None, headers=headers)
    try:
        with urlopen(req, timeout=60) as response:
            return json.load(response)
    except HTTPError as exc:
        raise SystemExit(f"ElevenLabs API request failed: HTTP {exc.code} (response body suppressed)") from None
    except URLError:
        raise SystemExit("ElevenLabs API connection failed") from None

voices = request("https://api.elevenlabs.io/v1/voices").get("voices", [])
inventory = []
for v in voices:
    labels = v.get("labels") or {}
    inventory.append({"name": v.get("name"), "voice_id": v.get("voice_id"),
                      "gender": labels.get("gender"), "accent": labels.get("accent"),
                      "language": labels.get("language"), "category": v.get("category")})
(OUT / "voice-inventory.json").write_text(json.dumps(inventory, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"Voice inventory saved: {len(inventory)} voices; no API key exported.")
print("Review voice-inventory.json artifact for accent/gender and voice IDs.")

lines = {
    "octavio": ("OCTAVIO_VOICE_ID", "I try to plan my day carefully, but sometimes unexpected tasks change my schedule."),
    "julia": ("JULIA_VOICE_ID", "That makes sense. How do you decide which tasks are the most important?"),
}
# Auto-select only when the account explicitly labels Australian-accent voices.
# Never silently use US/UK voices as substitutes for the requested en-AU accent.
def australian_voice(gender):
    candidates = [v for v in inventory
                  if "austral" in str(v.get("accent") or "").lower()
                  and gender in str(v.get("gender") or "").lower()]
    if candidates:
        return candidates[0]["voice_id"]
    if gender == "female":
        # Provisional female English voice only; accent not verified as Australian.
        alternatives = [v for v in inventory if "female" in str(v.get("gender") or "").lower()
                        and ("english" in str(v.get("language") or "").lower()
                             or not v.get("language"))]
        if alternatives:
            print("WARNING: Julia's provisional female voice is NOT verified Australian.")
            return alternatives[0]["voice_id"]
    return ""

for speaker, (var, _) in lines.items():
    if not os.getenv(var, "").strip():
        os.environ[var] = australian_voice("male" if speaker == "octavio" else "female")
        if os.environ[var]:
            print(f"Auto-selected Australian voice for {speaker}.")
if not all(os.getenv(var, "").strip() for var, _ in lines.values()):
    print("No synthesis performed. Supply BOTH voice IDs as workflow inputs to generate the pilot.")
else:
    for speaker, (var, sentence) in lines.items():
        voice_id = os.environ[var].strip()
        if voice_id not in {v.get("voice_id") for v in voices}:
            raise SystemExit(f"Voice ID for {speaker} not present in account voice inventory.")
        data = request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps",
                       {"text": sentence, "model_id": "eleven_multilingual_v2",
                        "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}})
        import base64
        (OUT / f"{speaker}.mp3").write_bytes(base64.b64decode(data["audio_base64"]))
        alignment = data.get("alignment") or data.get("normalized_alignment")
        if not alignment:
            raise SystemExit(f"No alignment returned for {speaker}")
        (OUT / f"{speaker}-alignment.json").write_text(
            json.dumps({"text": sentence, "alignment": alignment}, ensure_ascii=False, indent=2),
            encoding="utf-8")
        print(f"Created {speaker} sample and character timestamps.")
