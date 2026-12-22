from fastapi import FastAPI
from schemas import ValidationRequest
from validation import validate

app = FastAPI(title="ISE Backend Laboratory", version="0.1.0")

@app.get("/health")
def health():
    return {"status": "ok", "mode": "laboratory", "generation_enabled": False}

@app.post("/v1/validate/structure")
def validate_structure(data: ValidationRequest):
    return validate(data)
