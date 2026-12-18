# Flask API
See [setup](../API_SETUP.md). Run pytest from backend using the project virtual environment. For Linux Gunicorn use gunicorn --workers 2 --threads 2 --timeout 60 wsgi:app from backend.

Public GET /api/health, /api/health/database, /api/reports/<uuid> and /api/map/hazards?bbox=80,13,81,14 (alias /api/reports). Coordinates are west,south,east,north. Lists accept zero-based page and return up to 100 newest rows. Rejected reports are excluded from public queries.
~~~powershell
Invoke-RestMethod 'http://localhost:5000/api/map/hazards?bbox=80,13,81,14'
~~~
Example empty response
~~~json
{"success":true,"data":[],"message":"Operation completed"}
~~~
All other endpoints require Authorization Bearer access tokens verified through Supabase Auth. GET /api/profile returns the current profile and PATCH accepts display_name as form data. GET /api/reports/my lists personal reports. GET /api/dashboard/statistics requires an authority and returns counts and reports. GET /api/reports/<uuid>/images returns a 120-second signed URL for the owner or authority.

POST /api/reports accepts multipart request_id (fresh UUID for each submission, reuse only for the same retry), title, description, latitude, longitude, category (see migration), severity (low, medium or high), optional photo. Returns 201 with public fields or 200 for replay. Example for a disposable test project using a locally supplied token
~~~powershell
curl.exe http://localhost:5000/api/reports -H "Authorization: Bearer $env:TEST_CITIZEN_TOKEN" -F "request_id=$(New-Guid)" -F title=DEMO -F description=Fixture -F category=lighting -F severity=medium -F latitude=13.08 -F longitude=80.27 -F photo=@road.jpg
~~~

Profiles link auth.users to roles. Hazard reports use a generated indexed EPSG:4326 point and default observation time to submission time. A unique reporter/request pair prevents retry duplicates. Hazard images reference reports and store a generated object path. Audit logs record creation. Flask uses direct parameterized psycopg transactions and HTTPX for Auth and Storage. Storage failures roll back SQL. Storage is outside PostgreSQL transactions. After interrupted commits use migrations/orphan_review.txt to review older unreferenced objects before any manual cleanup. Rate limits are per process. Configure a shared limiter and trusted proxy handling before scaling.
