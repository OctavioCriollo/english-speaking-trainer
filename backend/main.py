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

from fastapi import Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from schemas import DialogueRequest
from auth import owner
from db import create_session, get_session
from uuid import UUID
import os

app.add_middleware(CORSMiddleware, allow_origins=[os.environ.get("ISE_FRONTEND_ORIGIN","https://octaviocriollo.github.io")], allow_methods=["GET","POST"], allow_headers=["Authorization","Content-Type"])

@app.post("/v1/sessions", status_code=201)
def new_session(data: DialogueRequest, user: str = Depends(owner)):
    return {"id":create_session(user,data)}

@app.get("/v1/sessions/{session_id}")
def read_session(session_id: UUID, user: str = Depends(owner)):
    data = get_session(user,session_id)
    if data is None:
        raise HTTPException(404,"Session not found")
    return data
