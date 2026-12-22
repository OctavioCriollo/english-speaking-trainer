from pydantic import BaseModel, Field, model_validator
from typing import Literal

class DialogueRequest(BaseModel):
    topic_id: str = Field(min_length=1, max_length=128)
    topic: str = Field(min_length=1, max_length=300)
    questions: list[str] = Field(min_length=1, max_length=20)
    speaker_ids: tuple[str, str] = ("octavio", "julia")
    target_seconds: int = Field(default=300, ge=60, le=900)
    @model_validator(mode="after")
    def distinct_speakers(self):
        if len(set(self.speaker_ids)) != 2:
            raise ValueError("Speakers must be distinct")
        return self

class Turn(BaseModel):
    id: str
    speaker_id: str
    text: str = Field(min_length=1)

class GrammarSpan(BaseModel):
    turn_id: str
    start: int = Field(ge=0)
    end: int = Field(gt=0)
    phrase: str = Field(min_length=1)
    grammar: str = Field(min_length=1)
    function: str = Field(min_length=1)

class ValidationRequest(BaseModel):
    request: DialogueRequest
    turns: list[Turn] = Field(min_length=2, max_length=100)
    annotations: list[GrammarSpan] = Field(max_length=500)
