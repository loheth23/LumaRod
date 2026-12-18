from uuid import UUID, uuid4

from flask import Blueprint, abort, current_app, request

from .services import bucket, cloud, database, photo, user

api = Blueprint("api", __name__)
FIELDS = """id,title,description,latitude,longitude,category,severity,
verification_status,resolution_status,observed_at,created_at,
exists(select 1 from hazard_images i where i.report_id=hazard_reports.id) as has_image"""


def ok(data):
    return dict(success=True, data=data, message="Operation completed")


@api.get("/health")
def health():
    return ok({"status": "up"})


@api.get("/health/database")
def db_health():
    with database() as db:
        db.execute("select geospatial_point from hazard_reports limit 0")
    return ok({"status": "ready"})


def validate(form):
    try:
        values = {key: form[key].strip() for key in ("title", "description", "category", "severity")}
        lat, lng = float(form["latitude"]), float(form["longitude"])
        key = UUID(form["request_id"])
    except (KeyError, ValueError):
        abort(400)
    if (not -90 <= lat <= 90 or not -180 <= lng <= 180
            or not 1 <= len(values["title"]) <= 120 or not 1 <= len(values["description"]) <= 2000
            or any("\x00" in v for v in values.values())
            or values["category"] not in "lighting streetlight crossing waterlogging flood pothole surface path other".split()
            or values["severity"] not in ("low", "medium", "high")):
        abort(400)
    return dict(values, latitude=lat, longitude=lng, request_id=key)


def profile(db, uid):
    db.execute("insert into profiles(id) values (%s) on conflict do nothing", (uid,))
    return db.execute("select role,display_name from profiles where id=%s", (uid,)).fetchone()


@api.route("/profile", methods=["GET", "PATCH"])
def account():
    uid = user()
    with database() as db:
        info = profile(db, uid)
        if request.method == "PATCH":
            name = request.form.get("display_name", "").strip()
            if not 1 <= len(name) <= 80:
                abort(400)
            db.execute("update profiles set display_name=%s where id=%s", (name, uid))
            info["display_name"] = name
        return ok(info)


@api.post("/reports")
def create():
    uid = user()
    values = validate(request.form)
    image = photo(request.files.get("photo"))
    with database() as db:
        profile(db, uid)
        row = db.execute("""insert into hazard_reports
            (reporter_id,request_id,title,description,latitude,longitude,category,severity)
            values (%(uid)s,%(request_id)s,%(title)s,%(description)s,%(latitude)s,
            %(longitude)s,%(category)s,%(severity)s)
            on conflict (reporter_id,request_id) do nothing returning id""",
                         dict(values, uid=uid)).fetchone()
        if not row:
            return ok(db.execute(f"select {FIELDS} from hazard_reports where reporter_id=%s and request_id=%s",
                                 (uid, values["request_id"])).fetchone())
        rid = row["id"]
        db.execute("""insert into audit_logs(actor_id,action_type,target_entity,target_id)
                      values (%s,'create','hazard_reports',%s)""", (uid, rid))
        if image:
            path = f"{uuid4()}.jpg"
            db.execute("""insert into hazard_images(report_id,storage_path,mime_type,file_size)
                          values (%s,%s,'image/jpeg',%s)""", (rid, path, len(image)))
            cloud("POST", f"/storage/v1/object/{bucket()}/{path}", content=image)
        result = db.execute(f"select {FIELDS} from hazard_reports where id=%s", (rid,)).fetchone()
    return ok(result), 201


def offset():
    page = request.args.get("page", "0")
    if not page.isdecimal() or len(page) > 5:
        abort(400)
    return int(page) * 100


@api.get("/reports/my")
def mine():
    uid = user()
    with database() as db:
        return ok(db.execute(f"""select {FIELDS} from hazard_reports where reporter_id=%s
            order by created_at desc,id limit 100 offset %s""", (uid, offset())).fetchall())


@api.get("/reports/<uuid:rid>")
def detail(rid):
    with database() as db:
        row = db.execute(f"select {FIELDS} from hazard_reports where id=%s and verification_status!='rejected'",
                         (rid,)).fetchone()
        return ok(row) if row else abort(404)


@api.get("/reports")
@api.get("/map/hazards")
def hazards():
    try:
        w, s, e, n = map(float, request.args["bbox"].split(","))
    except (ValueError, KeyError):
        abort(400)
    if not -180 <= w < e <= 180 or not -90 <= s < n <= 90:
        abort(400)
    with database() as db:
        rows = db.execute(f"""select {FIELDS} from hazard_reports
            where verification_status!='rejected'
            and geospatial_point OPERATOR(extensions.&&) extensions.st_makeenvelope(%s,%s,%s,%s,4326)
            order by created_at desc,id limit 100 offset %s""", (w,s,e,n,offset())).fetchall()
        return ok(rows)


@api.get("/reports/<uuid:rid>/images")
def signed(rid):
    uid = user()
    with database() as db:
        row = db.execute("""select storage_path from hazard_images join hazard_reports r on r.id=report_id
            where report_id=%s and (reporter_id=%s or exists
            (select 1 from profiles where id=%s and role='authority'))""", (rid,uid,uid)).fetchone()
    if not row:
        abort(404)
    link = cloud("POST", f"/storage/v1/object/sign/{bucket()}/{row['storage_path']}",
                 json={"expiresIn": 120}).json()["signedURL"]
    return ok(current_app.config["SUPABASE_URL"].rstrip("/") + "/storage/v1" + link)


@api.get("/dashboard/statistics")
def dashboard():
    uid = user()
    with database() as db:
        if profile(db, uid)["role"] != "authority":
            abort(403)
        counts = db.execute("""select count(*) total,
            count(*) filter(where verification_status='pending') pending,
            count(*) filter(where verification_status='verified') verified,
            count(*) filter(where verification_status='rejected') rejected,
            count(*) filter(where resolution_status='resolved') resolved,
            count(*) filter(where resolution_status='open') unresolved,
            count(*) filter(where category in ('lighting','streetlight','crossing')) lighting,
            count(*) filter(where category in ('waterlogging','flood')) flooding from hazard_reports""").fetchone()
        reports = db.execute(f"select {FIELDS} from hazard_reports order by created_at desc,id limit 100 offset %s",
                             (offset(),)).fetchall()
        return ok(dict(counts=counts, reports=reports))
