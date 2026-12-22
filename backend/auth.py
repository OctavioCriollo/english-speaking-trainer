import os
import secrets
from fastapi import Header, HTTPException

def owner(authorization: str = Header(default="")):
    token = os.environ.get("ISE_LAB_TOKEN")
    if not token or not secrets.compare_digest(authorization, "Bearer "+token):
        raise HTTPException(status_code=401, detail="Unauthorized")
    return "lab-owner"
