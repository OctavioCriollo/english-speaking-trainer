from pydantic import BaseModel, Field, model_validator
from typing import Literal

class FixtureGrammar(BaseModel):
    phrase: str
    name: str
    rule: str
    use: str
    why: str
    examples: list[str]
    bad: str
    good: str
    parts: list[tuple[str, Literal["subject","aux","verb","modifier","plain"]]]
    exampleMarks: list[str]
    start_utf16: int = Field(ge=0)
    end_utf16: int = Field(gt=0)
    exact_text: str

class FixtureTurn(BaseModel):
    id: str
    block: int = Field(ge=0)
    ordinal: int = Field(ge=0)
    text: str
    speaker: Literal["Octavio","Julia"]
    text_sha256: str
    grammar: list[FixtureGrammar]
    speech: dict

    @model_validator(mode="after")
    def integrity(self):
        import hashlib
        if hashlib.sha256(self.text.encode()).hexdigest() != self.text_sha256:
            raise ValueError("text hash mismatch")
        if self.speech.get("text") != self.text or self.speech.get("speaker") != self.speaker:
            raise ValueError("speech identity mismatch")
        raw = self.text.encode("utf-16-le")
        for g in self.grammar:
            if not 0 <= g.start_utf16 < g.end_utf16 <= len(raw)//2:
                raise ValueError("invalid grammar bounds")
            if raw[g.start_utf16*2:g.end_utf16*2].decode("utf-16-le") != g.exact_text:
                raise ValueError("grammar span mismatch")
        return self

class FixtureBundle(BaseModel):
    schema_version: Literal["fixture-0.1"]
    source_sha256: str
    manifest_sha256: str
    turns: list[FixtureTurn]
    legacy_catalog: dict
    explicit_catalog: dict

    @model_validator(mode="after")
    def unique_turns(self):
        if len({t.id for t in self.turns}) != len(self.turns):
            raise ValueError("duplicate turn id")
        return self
