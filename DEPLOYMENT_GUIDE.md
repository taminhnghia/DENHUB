# Deployment Guide (Vercel)

DENHUB V1.0 is configured for zero-friction Vercel demo deployment.

1. Push this repository (`DENHUB`) to GitHub.
2. Import the repository in Vercel.
3. Build settings (auto-detected):
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. `vercel.json` handles SPA rewrites so direct navigation to `/clinics`, `/map`, `/workspace/odontogram`, etc. works without 404 errors.
5. Set `VITE_APP_ENV=DEMO` for preview deployments.
6. **Important**: Do **not** deploy real patient medical workflows to production until Supabase Auth, PostgreSQL RLS, private medical storage, and live payment webhooks are configured and independently audited.
