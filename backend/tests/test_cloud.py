"""Explicitly opt in only for a disposable development project. Writes one report."""
import os
from io import BytesIO
from uuid import uuid4

import httpx
import pytest
from PIL import Image

from app import create_app


@pytest.mark.skipif(os.getenv("RUN_DEV_SUPABASE") != "1", reason="requires disposable Supabase")
def test_dev_supabase():
    app = create_app()
    citizen = {"Authorization": "Bearer " + os.environ["TEST_CITIZEN_TOKEN"]}
    authority = {"Authorization": "Bearer " + os.environ["TEST_AUTHORITY_TOKEN"]}
    client = app.test_client()
    assert client.get("/api/health/database").status_code == 200
    assert client.get("/api/dashboard/statistics", headers=citizen).status_code == 403
    assert client.get("/api/dashboard/statistics", headers=authority).status_code == 200
    data = dict(request_id=str(uuid4()), latitude="13.0827", longitude="80.2707",
                title="DEMONSTRATION ONLY", description="Automated integration test",
                category="lighting", severity="medium")
    raw = BytesIO()
    Image.new("RGB", (20, 20)).save(raw, "PNG")
    raw.seek(0)
    result = client.post("/api/reports", headers=citizen, data=dict(data,photo=(raw,"test.png")))
    assert result.status_code == 201
    rid = result.json["data"]["id"]
    client = create_app().test_client()
    retry = client.post("/api/reports", headers=citizen, data=data)
    assert retry.json["data"]["id"] == rid
    rows = client.get("/api/map/hazards?bbox=80.26,13.08,80.28,13.09").json["data"]
    assert any(r["id"] == rid and "reporter_id" not in r for r in rows)
    stats = client.get("/api/dashboard/statistics", headers=authority).json["data"]
    assert any(r["id"] == rid for r in stats["reports"])
    for headers in (citizen, authority):
        url = client.get(f"/api/reports/{rid}/images", headers=headers).json["data"]
        response = httpx.get(url, timeout=10)
        assert response.status_code == 200
        Image.open(BytesIO(response.content)).verify()
