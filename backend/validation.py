from schemas import ValidationRequest

def validate(data: ValidationRequest):
    errors = []
    turns = {t.id: t for t in data.turns}
    if len(turns) != len(data.turns):
        errors.append("duplicate_turn_id")
    speakers = {t.speaker_id for t in data.turns}
    if speakers != set(data.request.speaker_ids):
        errors.append("speaker_mismatch")
    for a in data.annotations:
        t = turns.get(a.turn_id)
        if t is None:
            errors.append("unknown_turn")
            continue
        try:
            raw = t.text.encode("utf-16-le")
            if not 0 <= a.start < a.end <= len(raw)//2:
                raise ValueError("bounds")
            if raw[a.start*2:a.end*2].decode("utf-16-le") != a.phrase:
                errors.append("span_mismatch")
        except (ValueError, UnicodeError):
            errors.append("invalid_span")
        if len(a.function.split()) > 3:
            errors.append("label_too_long")
    return {"structural_valid": not errors, "errors": errors,
            "semantic_status": "not_evaluated", "publishable": False}
