# LumaRoad workspace verification

December 19, 2026 · Windows · Local checks

## Results

| Check | Outcome | Evidence and limits |
| --- | --- | --- |
| npm.cmd run build | Passed | TypeScript and Vite. Entry bundle 290.32 kB, Supabase 232.72 kB and lazy Leaflet page 165.23 kB before compression. Baseline entry was 541.59 kB. Splitting changes caching and request boundaries. |
| node tests/auth.mjs | Passed | Chrome with intercepted Supabase calls. Sign up, confirmation callback, resend, recovery, sign in, sign out, protected routes, session loading and mobile widths. |
| node tests/live.mjs | Passed | Chrome with fixture Auth and API responses. Empty counts, denied access, retry after failure, location selection, image preview, multipart upload failure and retry, marker, personal history after reload, review and audit rendering, lighting and flood views, denied GPS, mobile navigation, 320/390/768/1024/1440 layouts. Fixture history persists in the test process only. |
| node tests/local-report.mjs | Passed | Chrome mobile emulation with one browser GPS fix, pin centering and correction, photo replacement/removal and preview. API calls blocked. |
| node tests/schema.mjs | Passed | Real in-memory PostgreSQL/PostGIS via PGlite with isolated Supabase schema stubs. Both migrations, spatial predicates, coordinate order, role restrictions, private notes, empty and populated production aggregate, rejected exclusion, categories, daily counts and repeated cells. |
| Python pytest from backend | 30 passed, 1 skipped | Baseline 21 passed and 1 skipped. Flask with mocked Auth, database or Storage calls. Includes owner scoping, authority gates, transition conflicts, review audit parameters, filters, upload rollback and sanitized errors. Hosted write test disabled. |
| git diff --check | Passed | Whitespace validation. |

The PostGIS test caught a daily alias syntax error during development. Quoting the alias fixed it. Tile delivery depends on external OSM availability. Earlier runs loaded nine real tiles and a desktop capture showed the Chennai map. The last run counted zero tiles at the sampling instant. The test asserts Leaflet interaction and marker rendering independently of the external tile count.

## Repeat locally

Run from the repository root after following API_SETUP.md.

~~~powershell
npm.cmd run build
node tests/auth.mjs
node tests/live.mjs
node tests/local-report.mjs
node tests/schema.mjs
Set-Location backend
$env:RUN_DEV_SUPABASE='0'
python -B -m pytest -q -p no:cacheprovider
~~~

## Hosted verification outstanding

Read-only GET requests to the supplied Render host for /api/health/database and /api/map/hazards?bbox=80.19,13.04,80.35,13.12 returned HTTP 502 HTML in this environment. This does not diagnose the origin of the failure. No deployment, hosted migration or production write was performed.

Use DEMO_GUIDE.md on a disposable project to confirm real email delivery, Postgres persistence, private Storage upload and URL expiry, separate citizen access, review transitions and audit history. Check a physical phone's camera and GPS, real tile availability, direct Vercel route refreshes and Render health separately. No production load benchmark was run.
