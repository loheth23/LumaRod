import os
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, request
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from werkzeug.exceptions import HTTPException

from .reports import api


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
                   415: "Select a valid JPEG, PNG or WebP photo.", 429: "Please retry later."}
        app.logger.warning('{"route":"%s","status":%s,"error":"%s"}',
                           request.endpoint, status, type(exc).__name__)
        return dict(success=False, error=dict(code=f"HTTP_{status}",
                    message=message.get(status, "Service unavailable. Please retry."))), status

    return app
