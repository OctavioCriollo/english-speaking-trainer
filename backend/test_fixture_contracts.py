import json
import subprocess
from pathlib import Path
from fixture_contracts import FixtureBundle
from pydantic import ValidationError
import pytest

def test_real_fixture_roundtrip(tmp_path):
    root = Path(__file__).resolve().parents[1]
    out = tmp_path / "fixture.json"
    subprocess.run(["node","tools/export-fixtures.mjs",str(out)],cwd=root,check=True)
    original = json.loads(out.read_text())
    bundle = FixtureBundle.model_validate(original)
    assert len(bundle.turns) == 84
    assert bundle.model_dump(mode="json") == original
    original["turns"][0]["text_sha256"] = "invalid"
    with pytest.raises(ValidationError):
        FixtureBundle.model_validate(original)
