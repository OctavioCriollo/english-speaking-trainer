#!/usr/bin/env python3
"""Generate first-topic ElevenLabs audio + precise word marks, safely in GitHub Actions.
No API key is ever written to website assets or logged. Other topics remain unchanged."""
import base64
import json
import os
import re
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

OUT = Path("pilot-output")
PUBLIC = OUT / "elevenlabs-pilot"
PUBLIC.mkdir(parents=True, exist_ok=True)
KEY = os.getenv("ELEVENLABS_API_KEY", "").strip()
if not KEY:
    raise SystemExit("Missing GitHub Actions secret ELEVENLABS_API_KEY")

def request(url, payload=None):
    headers = {"xi-api-key": KEY, "Accept": "application/json"}
    if payload is not None:
        headers["Content-Type"] = "application/json"
    req = Request(url, data=json.dumps(payload).encode() if payload is not None else None, headers=headers)
    try:
        with urlopen(req, timeout=90) as response:
            return json.load(response)
    except HTTPError as exc:
        raise SystemExit(f"ElevenLabs API HTTP {exc.code} (response body suppressed)") from None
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
print(f"Voice inventory saved: {len(inventory)} voices.")

def auto_voice(gender):
    candidates = [v for v in inventory if "austral" in str(v.get("accent") or "").lower()
                  and gender == str(v.get("gender") or "").lower()]
    if candidates:
        return candidates[0]["voice_id"], True
    if gender == "female":
        candidates = [v for v in inventory if "female" in str(v.get("gender") or "").lower()]
        if candidates:
            print("WARNING: Julia uses a provisional female voice; Australian accent NOT verified.")
            return candidates[0]["voice_id"], False
    return None, False

selected = {}
is_au = {}
for speaker, gender in [("Octavio", "male"), ("Julia", "female")]:
    var = speaker.upper() + "_VOICE_ID"
    proposed, verified = auto_voice(gender)
    selected[speaker] = (os.getenv(var, "").strip() or proposed)
    is_au[speaker] = verified if selected[speaker] == proposed else False
    if not selected[speaker]:
        raise SystemExit(f"No available voice for {speaker}; supply {var} workflow input.")
    if selected[speaker] not in {v["voice_id"] for v in inventory}:
        raise SystemExit(f"{speaker} voice ID is not in account voice inventory.")

# Read the live app's dialogue text so no trial audio can be paired with outdated words.
page = Path("index.html").read_text(encoding="utf-8")
marker = "const dialogues="
if marker not in page:
    raise SystemExit("Dialogue data not found in dashboard.")
dialogues, _ = json.JSONDecoder().raw_decode(page.split(marker, 1)[1])
first_topic = dialogues[0]
if len(first_topic) != 12:
    raise SystemExit(f"Expected 12 pilot lines, found {len(first_topic)}.")

def word_marks(text, alignment):
    chars = alignment.get("characters") or []
    times = alignment.get("character_start_times_seconds") or []
    if len(chars) != len(times):
        raise ValueError("Character timestamps length mismatch")
    if "".join(chars) != text:
        raise ValueError("Audio alignment text differs from dashboard text. Refusing incorrect word timing.")
    marks = [[round(float(times[m.start()]), 4), m.group(0)] for m in re.finditer(r"\S+", text)]
    if not marks or any(marks[i][0] > marks[i + 1][0] for i in range(len(marks)-1)):
        raise ValueError("Word timestamps missing or out of order")
    return marks

manifest = json.loads(Path("elevenlabs-pilot.js").read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";"))
if len(dialogues) != 7 or any(len(t) != 12 for t in dialogues):
    raise SystemExit("Expected seven topics with twelve turns each.")
for n, item in enumerate(first_topic):
    asset = manifest.get(f"0-{n}", {})
    if asset.get("text") != item[0] or asset.get("speaker") != item[1] or not asset.get("marks") or not Path(asset["url"]).is_file():
        raise SystemExit("Existing first-topic asset invalid")
for topic, turns in enumerate(dialogues[1:], 1):
  for n, item in enumerate(turns):
    sentence, speaker = item
    if speaker not in selected:
        raise SystemExit("Unknown speaker in dialogue.")
    response = request("https://api.elevenlabs.io/v1/text-to-speech/"
                       + selected[speaker] + "/with-timestamps",
                       {"text": sentence, "model_id": "eleven_multilingual_v2",
                        "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}})
    alignment = response.get("alignment") or response.get("normalized_alignment") or {}
    try:
        marks = word_marks(sentence, alignment)
    except ValueError as exc:
        raise SystemExit(f"Line {n + 1}: {exc}") from None
    audio = base64.b64decode(response["audio_base64"], validate=True)
    if len(audio) < 1024:
        raise SystemExit(f"Line {n + 1}: audio unexpectedly small.")
    filename = f"elevenlabs-pilot/{topic}-{n}.mp3"
    (OUT / filename).write_bytes(audio)
    manifest[f"{topic}-{n}"] = {
        "text": sentence, "speaker": speaker, "url": filename,
        "marks": marks, "australianVerified": is_au[speaker]
    }
    print(f"Generated topic {topic + 1} line {n + 1}/12: {speaker}, {len(marks)} word marks.")
(OUT / "elevenlabs-pilot.js").write_text(
    "window.ELEVENLABS_PILOT=" + json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8")
print("Validated 72 new MP3s plus 12 existing assets and aligned word marks.")
