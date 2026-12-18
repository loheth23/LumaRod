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
    params = [w, s, e, n]
    conditions = []
    for column in ("category", "severity", "verification_status", "resolution_status"):
        value = request.args.get(column)
        if value:
            conditions.append(f"and {column}=%s")
            params.append(value)
    days = request.args.get("days")
    if days:
        if days not in ("1", "7", "30"):
            abort(400)
        conditions.append("and created_at >= now() - %s * interval '1 day'")
        params.append(int(days))
    with database() as db:
        rows = db.execute(f"""select {FIELDS} from hazard_reports
            where verification_status!='rejected'
            and geospatial_point OPERATOR(extensions.&&) extensions.st_makeenvelope(%s,%s,%s,%s,4326)
            {' '.join(conditions)}
            order by created_at desc,id limit 100 offset %s""", (*params, offset())).fetchall()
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


def require_authority(db, uid):
    if profile(db, uid)["role"] != "authority":
        abort(403)


@api.get("/dashboard/overview")
def overview():
    user()
    with database() as db:
        # A single snapshot for counts, distributions, area cells and recent reports.
        return ok(db.execute(f"""
            with visible as (
                select * from hazard_reports where verification_status!='rejected'
            ), daily as (
                select (created_at at time zone 'Asia/Kolkata')::date as "day", count(*) total
                from visible group by 1 order by 1 desc limit 30
            ), areas as (
                select floor(latitude*100)::int y, floor(longitude*100)::int x,
                    count(*) total, count(*) filter(where resolution_status='open') unresolved,
                    count(*) filter(where category in ('lighting','crossing','streetlight')) lighting,
                    count(*) filter(where category in ('flood','waterlogging')) flooding
                from visible group by 1,2 order by unresolved desc,total desc,y,x limit 50
            )
            select count(*) total,
                count(*) filter(where verification_status='pending') pending,
                count(*) filter(where verification_status='verified') verified,
                count(*) filter(where resolution_status='resolved') resolved,
                (select json_agg(daily order by "day" desc) from daily) daily,
                (select json_agg(areas order by unresolved desc,total desc,y,x) from areas) areas,
                (select json_object_agg(category,n) from
                    (select category,count(*) n from visible group by category) c) categories,
                (select json_agg(r order by created_at desc) from
                    (select {FIELDS} from visible hazard_reports order by created_at desc,id limit 5) r) recent
            from visible""").fetchone())


@api.get("/reports/feed/<kind>")
def feed(kind):
    uid = user()
    filters = {
        "lighting": "category in ('lighting','streetlight','crossing')",
        "flood": "category in ('waterlogging','flood')",
        "dispatch": "resolution_status='open'",
        "hazards": "exists(select 1 from hazard_images where report_id=hazard_reports.id)",
        "area": "floor(latitude*100)=%s and floor(longitude*100)=%s",
    }
    if kind not in filters:
        abort(404)
    params = []
    with database() as db:
        condition = filters[kind]
        if kind == "dispatch":
            require_authority(db, uid)
        if kind == "hazards" and profile(db, uid)["role"] != "authority":
            condition += " and reporter_id=%s"
            params.append(uid)
        if kind == "area":
            params = [request.args.get(key, type=int) for key in ("y", "x")]
            if None in params or any(abs(n) > 18000 for n in params):
                abort(400)
        return ok(db.execute(f"""select {FIELDS} from hazard_reports
            where verification_status!='rejected' and {condition}
            order by created_at desc,id limit 100 offset %s""", (*params, offset())).fetchall())


@api.get("/audit")
def audit():
    uid = user()
    with database() as db:
        require_authority(db, uid)
        return ok(db.execute("""select id,action_type,target_entity,target_id,created_at,inspection_note
            from audit_logs order by created_at desc,id limit 100 offset %s""", (offset(),)).fetchall())


@api.post("/reports/<uuid:rid>/review")
def review(rid):
    uid = user()
    action = request.form.get("action")
    note = request.form.get("note", "").strip()
    if (action not in ("verify", "reject", "resolve", "inspect") or len(note) > 1000
            or "\x00" in note or (action == "inspect" and not note)):
        abort(400)
    with database() as db:
        require_authority(db, uid)
        row = db.execute("""select verification_status,resolution_status from hazard_reports
            where id=%s for update""", (rid,)).fetchone()
        if not row:
            abort(404)
        status = row["verification_status"]
        if (row["resolution_status"] != "open" or status == "rejected"
                or (action in ("verify", "reject") and status != "pending")
                or (action == "resolve" and status != "verified")):
            abort(409)
        if action == "resolve":
            db.execute("update hazard_reports set resolution_status='resolved' where id=%s", (rid,))
        elif action != "inspect":
            db.execute("update hazard_reports set verification_status=%s where id=%s",
                       ("verified" if action == "verify" else "rejected", rid))
        db.execute("""insert into audit_logs(actor_id,action_type,target_entity,target_id,inspection_note)
            values (%s,%s,'hazard_reports',%s,%s)""", (uid, action, rid, note or None))
    return ok({"action": action})
