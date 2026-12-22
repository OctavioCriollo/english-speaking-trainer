BEGIN;
CREATE TABLE IF NOT EXISTS learning_sessions (
 id uuid PRIMARY KEY, owner_id text NOT NULL, topic_id text NOT NULL,
 request jsonb NOT NULL, revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS jobs (
 id uuid PRIMARY KEY, session_id uuid NOT NULL REFERENCES learning_sessions(id) ON DELETE CASCADE,
 stage text NOT NULL, state text NOT NULL CHECK (state IN ('queued','running','needs_review','succeeded','failed')),
 idempotency_key text NOT NULL, attempts integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(session_id,stage,idempotency_key)
);
CREATE TABLE IF NOT EXISTS resources (
 owner_id text NOT NULL, resource_key text NOT NULL, kind text NOT NULL,
 storage_key text NOT NULL, metadata jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(owner_id,resource_key)
);
COMMIT;
