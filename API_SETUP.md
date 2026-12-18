# Development setup on Windows
Use PowerShell from E:\project\iit hackathon\lumarod with Node 24 and Python 3.13. The dependencies are already installed in this workspace. For a fresh checkout run

~~~powershell
npm.cmd ci
python -m venv .venv
.\.venv\Scripts\python -m pip install -r backend/requirements.txt
~~~

## Configure a disposable Supabase development project
1. Create a project at [Supabase](https://supabase.com/dashboard). Keep credentials in ignored files only. Never send keys or passwords in chat. Create the files once.
~~~powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
~~~
2. From project settings and [API keys](https://supabase.com/docs/guides/api/api-keys), put the project HTTPS origin in VITE_SUPABASE_URL in .env and SUPABASE_URL in backend/.env. Set VITE_SUPABASE_PUBLISHABLE_KEY in .env. Set SUPABASE_SECRET_KEY only in backend/.env using the current sb_secret key. This implementation sends the key in apikey and does not require a legacy service_role JWT.
3. From Connect, copy the direct PostgreSQL URI or IPv4 session pooler URI (port 5432) into backend/.env as DATABASE_URL. Percent-encode the database password. Flask requires SSL. Use a trusted backend connection with RLS bypass and public,extensions in its search path. Keep ports and bucket defaults in the templates. Routing keys are unnecessary for P0.
4. In SQL Editor on a fresh development project execute [001_p0.sql](backend/migrations/001_p0.sql) once, then review and apply [002_inspection_notes.sql](backend/migrations/002_inspection_notes.sql) in development. The first migration creates PostGIS, four RLS-protected tables and the private hazard-images bucket. Check that Storage has no broad object policies. Do not grant client roles bucket access. A bucket or table conflict rolls back the transaction. Inspect conflicts before retrying. Do not apply to production without approval.
5. Enable email/password under Authentication. Set Site URL to http://localhost:5173 and allow http://localhost:5173/auth/callback and http://localhost:5173/reset-password for confirmation and reset. Register and confirm two development accounts. Save a display name under My reports / Profile settings for each account so Flask creates the profiles. In SQL Editor an administrator can promote only the designated reviewer after checking their UUID in Authentication Users.
~~~sql
update public.profiles set role='authority' where id='REPLACE_WITH_REVIEWER_UUID';
~~~
6. Run in separate terminals from the project root.
~~~powershell
.\.venv\Scripts\python -m flask --app backend/wsgi:app run --port 5000
~~~
~~~powershell
npm.cmd run dev -- --port 5173 --strictPort
~~~
7. Open http://localhost:5000/api/health and http://localhost:5000/api/health/database then http://localhost:5173/app/live. Follow [the demo](DEMO_GUIDE.md). Restart Vite and Flask after editing environment files.

## Troubleshooting
A 503 on database health suggests a missing migration, password encoding, search path or IPv6 issue. Try the session pooler. A 401 means sign in again and check that both URLs refer to the same project. A 403 on statistics requires the authority profile. For upload errors check the secret key, bucket and 10 MB limit. Keep the frontend file limit, bucket cap and MAX_UPLOAD_MB aligned. For CORS use localhost consistently and match ALLOWED_ORIGINS exactly. GPS requires localhost or HTTPS.

## Optional hosted smoke test
Only on a disposable project, set TEST_CITIZEN_TOKEN and TEST_AUTHORITY_TOKEN to short-lived access tokens in backend/.env locally. From backend run the following. The test writes one marked synthetic demonstration report and a synthetic image. It leaves these in that isolated project. Remove test tokens after use.
~~~powershell
$env:RUN_DEV_SUPABASE='1'
..\.venv\Scripts\python -m pytest tests/test_cloud.py -q --tb=no
Remove-Item Env:RUN_DEV_SUPABASE
~~~
