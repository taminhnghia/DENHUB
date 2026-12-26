# Deployment Guide — Vercel (V5.0.0-BETA)

Target Vercel URL: `https://denhub-iota.vercel.app`

## Demo Preview Deployment
1. Push this repository to GitHub.
2. Import the repository in Vercel.
3. Verify build settings:
   - Install Command: `npm install`
   - Test Gate (optional CI check): `npm test && npm run lint`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. `vercel.json` handles SPA rewrites and security headers so direct navigation to `/clinics`, `/map`, `/marketplace`, `/tools`, `/workspace/customer-zero`, `/workspace/odontogram`, etc. resolves cleanly without 404 errors.
5. Set `VITE_APP_ENV=DEMO` and `APP_URL=https://denhub-iota.vercel.app` in Vercel Environment Variables.

## Live Production Status
- Live deployment to `https://denhub-iota.vercel.app`: **NOT RUN** from this sandbox environment.
- **Important**: Do **not** deploy real patient medical workflows to production until Supabase Auth/MFA, PostgreSQL RLS (`001–004` + planned `005` for RFQ/PO), private medical storage, PayOS HMAC webhooks, SMTP/SMS gateways, and independent security/legal audits are completed.
