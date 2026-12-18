from unittest.mock import MagicMock
from uuid import uuid4

import pytest

from app import create_app, reports


@pytest.fixture
def workspace(monkeypatch):
    uid = uuid4()
    db = MagicMock()
    db.__enter__.return_value = db
    monkeypatch.setattr(reports, "user", lambda: uid)
    monkeypatch.setattr(reports, "database", lambda: db)
    db.execute.return_value.fetchone.return_value = {"role": "citizen"}
    db.execute.return_value.fetchall.return_value = []
    return create_app().test_client(), db, uid


def test_private_scope(workspace):
    client, db, uid = workspace
    for path in ("reports/my", "reports/feed/hazards"):
        assert client.get("/api/" + path).status_code == 200
        sql, values = db.execute.call_args.args
        assert "reporter_id=%s" in sql and values == (uid, 0)
    assert client.get("/api/audit").status_code == 403
    assert client.get("/api/reports/feed/dispatch").status_code == 403
    assert client.post(f"/api/reports/{uuid4()}/review",
                       data={"action": "verify", "role": "authority"}).status_code == 403
    assert not any("update hazard_reports" in c.args[0] for c in db.execute.call_args_list)


@pytest.mark.parametrize("action,status,code", [
    ("verify", "pending", 200), ("reject", "pending", 200),
    ("resolve", "verified", 200), ("inspect", "pending", 200),
    ("resolve", "pending", 409), ("reject", "verified", 409),
])
def test_review(workspace, action, status, code):
    client, db, uid = workspace
    rid = uuid4()
    db.execute.return_value.fetchone.side_effect = [
        {"role": "authority"}, {"verification_status": status, "resolution_status": "open"}]
    response = client.post(f"/api/reports/{rid}/review", data={"action": action, "note": "private"})
    assert response.status_code == code
    sql, values = db.execute.call_args.args
    if code == 200:
        assert "insert into audit_logs" in sql and values == (uid, action, rid, "private")
    else:
        assert "for update" in sql


def test_filters(workspace):
    client, db, _ = workspace
    for kind, category in [("flood", "waterlogging"), ("lighting", "crossing")]:
        assert client.get("/api/reports/feed/" + kind).status_code == 200
        assert category in db.execute.call_args.args[0]
    assert client.get("/api/map/hazards?bbox=80,12,81,14&category=flood&days=7").status_code == 200
    assert db.execute.call_args.args[1] == (80, 12, 81, 14, "flood", 7, 0)
    assert client.get("/api/reports/feed/area?x=1").status_code == 400
    assert client.get("/api/map/hazards?bbox=80,12,81,14&days=-1").status_code == 400


def test_audit_and_photo_scope(workspace):
    client, db, uid = workspace
    db.execute.return_value.fetchone.return_value = None
    rid = uuid4()
    assert client.get(f"/api/reports/{rid}/images").status_code == 404
    sql, args = db.execute.call_args.args
    assert "reporter_id=%s" in sql and "role='authority'" in sql
    assert args == (rid, uid, uid)
    db.execute.return_value.fetchone.return_value = {"role": "authority"}
    db.execute.return_value.fetchall.return_value = [{"action_type": "inspect", "inspection_note": "checked"}]
    response = client.get("/api/audit?page=1")
    assert response.json["data"] == [{"action_type": "inspect", "inspection_note": "checked"}]
    assert db.execute.call_args.args[1] == (100,)
