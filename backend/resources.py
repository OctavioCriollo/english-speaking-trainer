import hashlib
import json

def resource_key(kind: str, inputs: dict, version: str = "1") -> str:
    payload = json.dumps({"kind":kind,"version":version,"inputs":inputs}, sort_keys=True, ensure_ascii=False, separators=(",",":"), allow_nan=False)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()
