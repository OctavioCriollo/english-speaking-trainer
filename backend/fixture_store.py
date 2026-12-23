from psycopg.types.json import Jsonb
from fixture_contracts import FixtureBundle

def store_bundle(conn, owner, bundle_id, bundle: FixtureBundle):
    data = bundle.model_dump(mode="json")
    turns = data.pop("turns")
    with conn.transaction():
        conn.execute("INSERT INTO ise_fixture.bundles VALUES (%s,%s,%s,%s)", (owner,bundle_id,bundle.schema_version,Jsonb(data)))
        for t in turns:
            conn.execute("INSERT INTO ise_fixture.turns VALUES (%s,%s,%s,%s,%s,%s)", (owner,bundle_id,t["id"],t["block"],t["ordinal"],Jsonb(t)))

def load_bundle(conn, owner, bundle_id):
    row = conn.execute("SELECT metadata FROM ise_fixture.bundles WHERE owner_id=%s AND bundle_id=%s",(owner,bundle_id)).fetchone()
    if row is None:
        return None
    data = dict(row[0])
    data["turns"] = [r[0] for r in conn.execute("SELECT payload FROM ise_fixture.turns WHERE owner_id=%s AND bundle_id=%s ORDER BY block,ordinal",(owner,bundle_id))]
    return FixtureBundle.model_validate(data)
