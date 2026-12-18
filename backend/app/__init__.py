import json
import os
import re
from pathlib import Path

import psycopg
from dotenv import load_dotenv
from flask import Flask, request
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from werkzeug.exceptions import HTTPException

from .reports import api


def database_diagnostic(exc):
    # Primary messages, details and connection errors can contain literals or credentials.
    state = exc.sqlstate
    if state and re.fullmatch(r"[0-9A-Z]{5}", state):
        try:
            label = psycopg.errors.lookup(state).__name__
        except KeyError:
            label = "PostgreSQL error"
        return dict(sqlstate=state, diagnostic=label)
    if isinstance(exc, psycopg.errors.ConnectionTimeout):
        label = "Database connection timed out"
    elif "password authentication failed" in str(exc):
        label = "Database authentication failed"
    elif isinstance(exc, psycopg.ProgrammingError) and "connection option" in str(exc):
        label = "Invalid database connection option"
    else:
        label = "Database driver error"
    return dict(sqlstate=None, diagnostic=label)


def create_app():
    load_dotenv(Path(__file__).resolve().parents[1] / ".env")
    app = Flask(__name__)
    for key in ("SUPABASE_URL", "SUPABASE_SECRET_KEY", "DATABASE_URL", "SUPABASE_STORAGE_BUCKET"):
        if os.getenv(key):
            app.config[key] = os.environ[key]
    app.config["PHOTO_LIMIT"] = int(os.getenv("MAX_UPLOAD_MB", "10")) * 1048576
    app.config["MAX_CONTENT_LENGTH"] = app.config["PHOTO_LIMIT"] + 65536
    CORS(app, origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(","))
    Limiter(get_remote_address, app=app, storage_uri="memory://",
            default_limits=[os.getenv("RATE_LIMIT", "120 per minute")])
    app.register_blueprint(api, url_prefix="/api")

    @app.errorhandler(Exception)
    def error(exc):
        status = exc.code if isinstance(exc, HTTPException) else 503
        message = {400: "Check the report fields and coordinates.", 401: "Sign in again.",
                   403: "Access denied.", 404: "Record unavailable.", 413: "Upload too large.",
                   409: "Report status changed. Refresh and retry.",
                   415: "Select a valid JPEG, PNG or WebP photo.", 429: "Please retry later."}
        event = dict(route=request.endpoint, status=status, error=type(exc).__name__)
        if isinstance(exc, psycopg.Error):
            event.update(database_diagnostic(exc))
        app.logger.warning(json.dumps(event))
        return dict(success=False, error=dict(code=f"HTTP_{status}",
                    message=message.get(status, "Service unavailable. Please retry."))), status

    return app
