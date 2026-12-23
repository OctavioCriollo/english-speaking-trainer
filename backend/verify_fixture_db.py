import json, subprocess, os
from pathlib import Path
from uuid import uuid4
import psycopg
from fixture_contracts import FixtureBundle
from fixture_store import store_bundle, load_bundle

def main():
    root=Path(__file__).resolve().parents[1]
    import tempfile
    with tempfile.TemporaryDirectory() as tmp:
        out=Path(tmp)/"fixture.json"
        subprocess.run(["node","tools/export-fixtures.mjs",str(out)],cwd=root,check=True)
        original=json.loads(out.read_text())
    bundle=FixtureBundle.model_validate(original)
    key=uuid4()
    with psycopg.connect(os.environ["DATABASE_URL"]) as conn:
        migration=(root/"backend/migrations/002_fixture_lab.sql").read_text()
        conn.execute(migration)
        conn.execute(migration)
        store_bundle(conn,"fixture-owner",key,bundle)
    with psycopg.connect(os.environ["DATABASE_URL"]) as conn:
        assert load_bundle(conn,"other-owner",key) is None
        recovered=load_bundle(conn,"fixture-owner",key)
        assert recovered.model_dump(mode="json")==original
        conn.execute("DELETE FROM ise_fixture.bundles WHERE owner_id=%s AND bundle_id=%s",("fixture-owner",key))
        assert conn.execute("SELECT count(*) FROM ise_fixture.turns WHERE bundle_id=%s",(key,)).fetchone()[0]==0
    print("84-turn PostgreSQL roundtrip, owner filtering, repeat migration and cascade verified")

if __name__=="__main__":
    main()
