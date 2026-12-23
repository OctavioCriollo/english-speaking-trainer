from fastapi.testclient import TestClient
from main import app
from auth import owner
from uuid import uuid4
import main
import pytest

@pytest.fixture
def client(monkeypatch):
    app.dependency_overrides[owner] = lambda: "test-owner"
    try:
        yield TestClient(app)
    finally:
        app.dependency_overrides.clear()

def test_disabled_fixture_route(client, monkeypatch):
    monkeypatch.delenv("ISE_FIXTURE_LAB_ENABLED", raising=False)
    assert client.get("/v1/lab/fixtures/"+str(uuid4())).status_code == 404

def test_fixture_route_missing(client, monkeypatch):
    from contextlib import nullcontext
    monkeypatch.setenv("ISE_FIXTURE_LAB_ENABLED", "1")
    monkeypatch.setattr(main, "connect", lambda: nullcontext(object()))
    def missing(conn, owner_id, bundle_id):
        assert owner_id == "test-owner"
        return None
    monkeypatch.setattr(main, "load_bundle", missing)
    assert client.get("/v1/lab/fixtures/"+str(uuid4())).status_code == 404
