# Deployment preparation
No deployment has been performed. Obtain approval before production migrations or deployment. Verify the complete workflow in a disposable project first.

1. Configure a separate Supabase project following API_SETUP.md. Check RLS, Storage policies, SSL connectivity and Auth redirect allowlist for the final HTTPS origin.
2. On [Render](https://dashboard.render.com/) create a Python 3.13 web service rooted at backend. Build with pip install -r requirements.txt and start with gunicorn --bind 0.0.0.0:$PORT --workers 2 --threads 2 --timeout 60 wsgi:app. Use /api/health for liveness and separately check /api/health/database. Set backend template variables in the service environment. Set ALLOWED_ORIGINS to the exact frontend HTTPS origin. Use session pooling for IPv4.
3. On [Vercel](https://vercel.com/dashboard) use the repository root, Vite preset, npm run build and dist. Set only the three frontend variables including the HTTPS Render origin without trailing slash. Rebuild after changes. Verify a direct reload of /app/live and email recovery.
4. Check project limits before use. Free services may sleep or restrict transfer, database size, email delivery and storage. Avoid bulk tile downloads. Review shared rate limiting, moderation, backups and privacy before public rollout.
