from io import BytesIO
from uuid import UUID

import httpx
import psycopg
from flask import abort, current_app, request
from PIL import Image, ImageOps
from psycopg.rows import dict_row


def database():
    url = current_app.config["DATABASE_URL"].removeprefix("DATABASE_URL=")
    return psycopg.connect(url, row_factory=dict_row,
                           connect_timeout=6, prepare_threshold=None, sslmode="require")


def cloud(method, path, **kwargs):
    config = current_app.config
    headers = {"apikey": config["SUPABASE_SECRET_KEY"]}
    if path.startswith("/auth/"):
        headers["Authorization"] = request.headers["Authorization"]
    if "content" in kwargs:
        headers["Content-Type"] = "image/jpeg"
    result = httpx.request(method, config["SUPABASE_URL"].rstrip("/") + path,
                           timeout=10, headers=headers, **kwargs)
    if path.startswith("/auth/") and result.status_code in (400, 401, 403):
        abort(401)
    return result.raise_for_status()


def user():
    if not request.headers.get("Authorization", "").startswith("Bearer "):
        abort(401)
    return UUID(cloud("GET", "/auth/v1/user").json()["id"])


def bucket():
    return current_app.config.get("SUPABASE_STORAGE_BUCKET", "hazard-images")


def photo(file):
    if file is None:
        return None
    limit = current_app.config["PHOTO_LIMIT"]
    raw = file.read(limit + 1)
    if len(raw) > limit:
        abort(413)
    try:
        with Image.open(BytesIO(raw), formats=["JPEG", "PNG", "WEBP"]) as image:
            if (image.width * image.height > 25000000 or getattr(image, "is_animated", False)
                    or Image.MIME.get(image.format) != file.mimetype):
                abort(415)
            image.load()
            image.thumbnail((1920, 1920))
            clean = ImageOps.exif_transpose(image).convert("RGB")
            clean.info.clear()
            output = BytesIO()
            clean.save(output, "JPEG", quality=85)
    except (ValueError, OSError, SyntaxError, Image.DecompressionBombError):
        abort(415)
    if output.tell() > limit:
        abort(413)
    return output.getvalue()
