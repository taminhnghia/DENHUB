# Service Setup Guide — DENHUB V6.0.0-RC1

Strategy: **Code First – Services Last – One-Time Setup – Go Live**.

## Service Configuration Table

| Service | Purpose | Required / Optional | Free Tier | Environment Variable(s) | Configuration Location | Verification Procedure | Production Readiness |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Supabase PostgreSQL | Multi-tenant relational DB, booking exclusion, RLS | **Required** (Prod) | Yes | `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Supabase Console + Vercel Server Env | Apply `001–005` migrations; run negative cross-tenant RLS test | `BLOCKED` (awaiting project) |
| Supabase Auth | Real authentication, session expiry & MFA | **Required** (Prod) | Yes | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Auth + Vercel Env | Sign in/out, enforce MFA for clinicians/admins, verify JWT claims | `BLOCKED` (awaiting project) |
| Supabase Storage | Private bucket for X-ray, DSD & STL files | **Required** (Prod) | Yes (1 GB) | `SUPABASE_STORAGE_BUCKET_MEDICAL`, `STORAGE_SIGNED_URL_TTL_SECONDS` | Supabase Storage (Private) | Verify unauthenticated URL returns 403 and signed URL expires | `BLOCKED` (awaiting bucket) |
| PostGIS | Geospatial radius queries for Smart Map | Recommended | Yes (Extension) | Enabled inside `DATABASE_URL` | Migration `002_denhub_geo_postgis.sql` | Run `SELECT PostGIS_Version();` and spatial radius query | `BLOCKED` (awaiting DB) |
| PayOS | Payment requests, HMAC webhook & reconciliation | **Required** (Billing) | Sandbox available | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `PAYOS_WEBHOOK_URL` | PayOS Dashboard + Server API | Test valid/invalid HMAC, duplicate webhook replay, cancel flow | `BLOCKED` (adapter ready) |
| SMTP / Resend | Appointment confirmations & reminders (PII-redacted) | Recommended | Yes (Resend tier) | `SMTP_*` / `RESEND_API_KEY`, `MAIL_FROM` | Mail provider + Server Env | Send test reminder; confirm ICD-10/allergy redacted | `BLOCKED` (simulated in DEMO) |
| SMS / Zalo ZNS | OTP & appointment SMS reminders | Optional | Trial/Quota | `SMS_*`, `ZALO_OA_*` | Telco/Zalo OA + Server Env | Deliver OTP to test number without clinical details | `BLOCKED` (simulated in DEMO) |
| OpenFreeMap / Routing | Vector tiles (keyless) & directions | Default keyless | Yes (Fair-use) | `MAP_STYLE_URL`, `MAP_TILE_API_KEY`, `ROUTING_API_URL` | Client Env / Routing Server | Confirm MapLibre Liberty loads + Leaflet/OSM fallback works | `READY (DEMO)` |
| Sentry Monitoring | Runtime error tracking (redact PHI/PII) | Recommended | Yes (Dev tier) | `SENTRY_DSN` | Sentry + Vercel Env | Trigger test error and confirm zero patient PII in payload | `BLOCKED` (optional) |
| Analytics | Aggregate non-PII usage metrics | Optional | Provider dep. | `ANALYTICS_WRITE_KEY` | Analytics Console | Verify no patient names, IDs, or diagnoses sent | `BLOCKED` (optional) |
| Vercel Hosting | Preview/production builds & security headers | **Required** | Yes (Hobby) | `APP_URL`, `VITE_APP_ENV` | Vercel Project Settings | Confirm SPA rewrites, deep links, security headers, 404 handling | `NOT RUN` (from sandbox) |
| DICOM Viewer / e-Invoice | Diagnostic imaging & statutory tax invoices | Optional (Commercial) | No | `DICOM_VIEWER_ENDPOINT`, `EINVOICE_*`, `TAX_CODE` | Vendor portals + Server Env | Vendor certification & accounting review | `BLOCKED` (out of demo scope) |

## One-Time Migration Order
1. `supabase/migrations/001_denhub_schema.sql`
2. `supabase/migrations/002_denhub_geo_postgis.sql`
3. `supabase/migrations/003_denhub_v2_workflows.sql`
4. `supabase/migrations/004_denhub_v3_clinical_tools.sql`
5. `supabase/migrations/005_denhub_v6_supply_loyalty.sql`
