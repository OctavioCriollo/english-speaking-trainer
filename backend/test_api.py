from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def payload():
    return {"request":{"topic_id":"existing-1","topic":"Time management","questions":["Why plan?"]},
            "turns":[{"id":"a","speaker_id":"octavio","text":"I have planned."},{"id":"b","speaker_id":"julia","text":"That helps."}],
            "annotations":[{"turn_id":"a","start":2,"end":14,"phrase":"have planned","grammar":"Present Perfect","function":"Past experience"}]}

def test_health():
    assert client.get("/health").json()["generation_enabled"] is False

def test_valid():
    result = client.post("/v1/validate/structure",json=payload()).json()
    assert result["structural_valid"] and not result["publishable"]

def test_wrong_span():
    p = payload()
    p["annotations"][0]["phrase"] = "invented"
    assert "span_mismatch" in client.post("/v1/validate/structure",json=p).json()["errors"]

def test_wrong_speaker():
    p = payload()
    p["turns"][1]["speaker_id"] = "unknown"
    assert "speaker_mismatch" in client.post("/v1/validate/structure",json=p).json()["errors"]

def test_utf16():
    p = payload()
    p["turns"][0]["text"] = "😀 I have planned."
    p["annotations"][0].update(start=5,end=17)
    assert client.post("/v1/validate/structure",json=p).json()["structural_valid"]
