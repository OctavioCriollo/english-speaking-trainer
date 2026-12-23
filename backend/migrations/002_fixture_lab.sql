BEGIN;
-- Experimental fixture persistence only; not the production identity/media schema.
CREATE SCHEMA IF NOT EXISTS ise_fixture;
CREATE TABLE IF NOT EXISTS ise_fixture.bundles (
 owner_id text NOT NULL, bundle_id uuid NOT NULL, schema_version text NOT NULL,
 metadata jsonb NOT NULL, PRIMARY KEY(owner_id,bundle_id)
);
CREATE TABLE IF NOT EXISTS ise_fixture.turns (
 owner_id text NOT NULL, bundle_id uuid NOT NULL, turn_id text NOT NULL,
 block integer NOT NULL CHECK(block>=0), ordinal integer NOT NULL CHECK(ordinal>=0),
 payload jsonb NOT NULL,
 PRIMARY KEY(owner_id,bundle_id,turn_id),
 UNIQUE(owner_id,bundle_id,block,ordinal),
 FOREIGN KEY(owner_id,bundle_id) REFERENCES ise_fixture.bundles(owner_id,bundle_id) ON DELETE CASCADE
);
COMMIT;
