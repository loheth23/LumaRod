from io import BytesIO
from unittest.mock import MagicMock
from uuid import uuid4

from PIL import Image

from app import create_app, reports


def test_storage_failure_rolls_back(monkeypatch):
    db = MagicMock()
    db.__enter__.return_value = db
    monkeypatch.setattr(reports, "database", lambda: db)
    monkeypatch.setattr(reports, "user", uuid4)
    monkeypatch.setattr(reports, "cloud", MagicMock(side_effect=RuntimeError("private")))
    raw = BytesIO()
    Image.new("RGB",(20,20)).save(raw,"PNG")
    raw.seek(0)
    data = dict(request_id=str(uuid4()),latitude="13",longitude="80",severity="high",
                category="path",title="Test",description="Test",photo=(raw,"road.png"))
    result = create_app().test_client().post("/api/reports", data=data)
    assert result.status_code == 503 and b"private" not in result.data
    assert db.__exit__.call_args.args[0] is RuntimeError


def test_invalid_token(monkeypatch):
    from app import services
    response = MagicMock(status_code=401)
    monkeypatch.setattr(services.httpx, "request", MagicMock(return_value=response))
    app = create_app()
    app.config.update(SUPABASE_SECRET_KEY="test",SUPABASE_URL="https://example.invalid")
    assert app.test_client().get("/api/profile",headers={"Authorization":"Bearer invalid"}).status_code == 401


def test_authority_summary(monkeypatch):
    db = MagicMock()
    db.__enter__.return_value = db
    db.execute.return_value.fetchone.side_effect = [{"role":"authority"}, {"total":0}]
    db.execute.return_value.fetchall.return_value = []
    monkeypatch.setattr(reports, "database", lambda: db)
    monkeypatch.setattr(reports, "user", uuid4)
    res = create_app().test_client().get("/api/dashboard/statistics")
    assert res.json["data"] == {"counts":{"total":0},"reports":[]}
