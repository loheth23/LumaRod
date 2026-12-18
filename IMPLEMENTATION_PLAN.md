# P0 implementation
React 19, Router 7, TS 5 and Vite 6 serve / and /app with corridor, hazards, lighting, signals, dispatch and reports modules. Local simulation arrays drive KPIs, schematic map, tickets and exports. No backend, service configuration or API client found. Preserve simulations and add /app/live inside AppShell using the existing navigation, surfaces and tokens.
1. Flask factory, validation, CORS, rate limits and psycopg transactions. Supabase Auth verifies bearer sessions. PostGIS indexed viewport reads and private Storage through HTTP. Restrict direct table access.
2. Supabase JS sessions, React Leaflet 5 for React 19, OSM, report preview and submission, personal history, authority totals.
3. Pytest, typecheck, production build and browser checks. Verify persistence, signed photos and permissions with a disposable Supabase project when configured. P1 analysis and review follow P0.
