# Environment Matrix — DENHUB V6.0.0-RC1

Repository: `https://github.com/taminhnghia/DENHUB.git`  
Target Deployment: `https://denhub-iota.vercel.app/`

| Variable | Purpose | Required | Free Tier | Location | DEMO Template (`.env.demo.example`) | Production Template (`.env.production.example`) |
| --- | --- | --- | --- | --- | --- | --- |
| `VITE_APP_ENV` | Switches DEMO vs fail-closed PRODUCTION mode | Yes | N/A | Client (public) | `DEMO` | `PRODUCTION` |
| `APP_URL` / `NEXT_PUBLIC_SITE_URL` | Canonical URL & webhook return base | Yes | Vercel Hobby | Server / Client | `https://denhub-iota.vercel.app` | `https://denhub-iota.vercel.app` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project API endpoint | Prod only | Yes | Client (public) | Unset | Required placeholder |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public anon key (RLS enforced) | Prod only | Yes | Client (public) | Unset | Required placeholder |
| `DATABASE_URL` | PostgreSQL connection string (`sslmode=require`) | Prod only | Yes (Supabase) | **Server only** | Unset | Required placeholder |
| `SUPABASE_SERVICE_ROLE_KEY` | Privileged admin DB key (never expose to client!) | Prod only | Yes (Supabase) | **Server only** | Unset | Required placeholder |
| `SUPABASE_STORAGE_BUCKET_MEDICAL` | Private encrypted bucket for X-ray / DSD / STL | Prod only | Yes (1GB) | **Server only** | Unset | `denhub-medical-private` |
| `STORAGE_SIGNED_URL_TTL_SECONDS` | Short-lived signed URL lifetime | Prod only | N/A | **Server only** | `300` | `300` |
| `PAYOS_CLIENT_ID` | PayOS merchant client ID | Billing | Sandbox/Free | **Server only** | Empty | Required placeholder |
| `PAYOS_API_KEY` | PayOS API key | Billing | Sandbox/Free | **Server only** | Empty | Required placeholder |
| `PAYOS_CHECKSUM_KEY` | PayOS HMAC webhook verification secret | Billing | Sandbox/Free | **Server only** | Empty | Required placeholder |
| `PAYOS_WEBHOOK_URL` | Public HTTPS webhook receiver | Billing | Vercel | **Server only** | Unset | `.../api/webhooks/payos` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Outbound transactional email | Reminders | Provider dep. | **Server only** | Empty | Placeholder |
| `RESEND_API_KEY` / `MAIL_FROM` | Managed email API alternative | Optional | Yes (Resend) | **Server only** | Empty | Placeholder |
| `SMS_API_URL`, `SMS_API_KEY`, `SMS_SENDER_ID` | Vietnamese Brandname SMS / OTP | Optional | Paid | **Server only** | Empty | Placeholder |
| `ZALO_OA_APP_ID`, `ZALO_OA_SECRET_KEY` | Zalo ZNS reminders | Optional | Paid/quota | **Server only** | Empty | Placeholder |
| `MAP_STYLE_URL` | Vector map style URL | Default set | Yes (OpenFreeMap) | Client (public) | OpenFreeMap Liberty | OpenFreeMap or licensed |
| `MAP_TILE_API_KEY` / `ROUTING_API_URL` | Licensed tiles / live turn-by-turn routing | Optional | Limited | Server / Client | Unset | Placeholder |
| `SENTRY_DSN` | Error & crash monitoring | Recommended | Yes (Dev tier) | Server / Client | Unset | Placeholder |
| `ANALYTICS_WRITE_KEY` | Non-PII product analytics | Optional | Provider dep. | Client | Unset | Placeholder |
| `DICOM_VIEWER_ENDPOINT` | Validated medical imaging viewer | Optional | No | **Server only** | Unset | Placeholder |
| `EINVOICE_PROVIDER`, `EINVOICE_API_KEY`, `TAX_CODE` | Statutory e-Invoice issuance | Commercial | No | **Server only** | Unset | Placeholder |
| `GEMINI_API_KEY` | Administrative AI summarization (no patient PII) | Optional | Quota | **Server only** | Empty | Placeholder |
