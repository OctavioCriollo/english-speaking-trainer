import os
import psycopg
from psycopg.types.json import Jsonb
from uuid import uuid4

def connect():
    return psycopg.connect(os.environ["DATABASE_URL"], connect_timeout=5)

def create_session(owner, request):
    session_id = uuid4()
    with connect() as conn:
        conn.execute("INSERT INTO learning_sessions(id,owner_id,topic_id,request) VALUES (%s,%s,%s,%s)", (session_id,owner,request.topic_id,Jsonb(request.model_dump(mode="json"))))
    return str(session_id)

def get_session(owner, session_id):
    with connect() as conn:
        row = conn.execute("SELECT request FROM learning_sessions WHERE id=%s AND owner_id=%s",(session_id,owner)).fetchone()
    return row[0] if row else None
