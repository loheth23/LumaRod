import json
from io import BytesIO
from unittest.mock import MagicMock
from uuid import uuid4

import psycopg
import pytest
from PIL import Image

from app import create_app, reports, services


@pytest.fixture
def client(monkeypatch):
    app = create_app()
    app.config.update(DATABASE_URL="", SUPABASE_URL="")
    db = MagicMock()
    monkeypatch.setattr(reports, "database", lambda: db)
    db.__enter__.return_value = db
    client = app.test_client()
    client.db = db
    return client


def form():
    return dict(request_id=str(uuid4()), latitude="13", longitude="80", category="path",
                severity="high", title="Obstruction", description="Footpath blocked")


def test_health(client):
    assert client.get("/api/health").json["success"]
    assert client.get("/api/health/database").status_code == 200
    assert client.post("/api/reports").status_code == 401


@pytest.mark.parametrize("change", [dict(latitude="nan"),dict(longitude="181"),dict(category="bad"),
                                    dict(severity=""),dict(title=" "),dict(request_id="1")])
def test_validation(client, monkeypatch, change):
    monkeypatch.setattr(reports, "user", uuid4)
    assert client.post("/api/reports", data=form() | change).status_code == 400
    client.db.execute.assert_not_called()


def test_access(client, monkeypatch):
    monkeypatch.setattr(reports, "user", uuid4)
    client.db.execute.return_value.fetchone.return_value = {"role":"citizen"}
    assert client.get("/api/dashboard/statistics").status_code == 403
    client.db.execute.return_value.fetchone.return_value = None
    assert client.get(f"/api/reports/{uuid4()}/images").status_code == 404


def test_map(client):
    assert client.get("/api/map/hazards?bbox=0,0,2,100").status_code == 400
    client.db.execute.return_value.fetchall.return_value = []
    assert client.get("/api/map/hazards?bbox=79,12,81,14").json["data"] == []
    assert "reporter_id" not in client.db.execute.call_args.args[0]
    sql, params = client.db.execute.call_args.args
    assert "OPERATOR(extensions.&&) extensions.st_makeenvelope" in sql
    assert sql.count("%s") == 5
    assert params == (79, 12, 81, 14, 0)


@pytest.mark.parametrize("prefix", ["", "DATABASE_URL="])
def test_database_uri(monkeypatch, prefix):
    uri = "postgresql://example.invalid/postgres"
    monkeypatch.setenv("DATABASE_URL", prefix + uri)
    connect = MagicMock()
    monkeypatch.setattr(services.psycopg, "connect", connect)
    with create_app().app_context():
        services.database()
    assert connect.call_args.args == (uri,)
    assert connect.call_args.kwargs["sslmode"] == "require"


@pytest.mark.parametrize("error,state,label", [
    (psycopg.errors.UndefinedFunction("private"), "42883", "UndefinedFunction"),
    (psycopg.ProgrammingError("invalid connection option private"), None,
     "Invalid database connection option"),
    (psycopg.OperationalError("password authentication failed for private"), None,
     "Database authentication failed"),
])
def test_database_error_privacy(client, caplog, error, state, label):
    client.db.execute.side_effect = error
    response = client.get("/api/map/hazards?bbox=80.19,13.04,80.35,13.12")
    assert response.status_code == 503
    assert response.json == {"success": False, "error": {
        "code": "HTTP_503", "message": "Service unavailable. Please retry."}}
    assert "private" not in caplog.text
    event = json.loads(caplog.messages[-1])
    assert event["sqlstate"] == state and event["diagnostic"] == label


@pytest.mark.parametrize("fmt", ["JPEG","PNG","WEBP"])
def test_create(client, monkeypatch, fmt):
    monkeypatch.setattr(reports, "user", uuid4)
    cloud = MagicMock()
    monkeypatch.setattr(reports, "cloud", cloud)
    raw = BytesIO()
    exif = Image.Exif()
    exif[315] = "private"
    Image.new("RGB",(32,32)).save(raw, fmt, exif=exif)
    raw.seek(0)
    client.db.execute.return_value.fetchone.return_value = {"id":str(uuid4())}
    res = client.post("/api/reports",data=dict(form(),photo=(raw,"../../a."+fmt.lower())))
    assert res.status_code == 201
    assert ".." not in cloud.call_args.args[1]
    clean = Image.open(BytesIO(cloud.call_args.kwargs["content"]))
    assert clean.format == "JPEG" and not clean.getexif()


def test_corrupt(client, monkeypatch):
    monkeypatch.setattr(reports, "user", uuid4)
    assert client.post("/api/reports",data=dict(form(),photo=(BytesIO(b"bad"),"a.png"))).status_code == 415
    client.application.config["PHOTO_LIMIT"] = 1
    assert client.post("/api/reports",data=dict(form(),photo=(BytesIO(b"bad"),"a.png"))).status_code == 413
