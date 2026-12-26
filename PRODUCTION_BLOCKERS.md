# Production Blockers — DENHUB V1.0 Commercial Release

Do **not** promote to live clinical/commercial patient traffic until every blocker below is cleared:

1. **Supabase Auth & MFA (`BLOCKED`)**: Provision project, configure email verification & MFA, disable demo accounts in Production.
2. **PostgreSQL Migrations & RLS Negative Tests (`BLOCKED`)**: Execute `001–006` migrations + `seed_master_only.sql` (keeping business rows at `0` on fresh production DB), then verify cross-tenant/branch/patient RLS blocks unauthorized reads/writes.
3. **Private Medical Storage & Signed URLs (`BLOCKED`)**: Apply bucket policies in `006_denhub_v1_storage_onboarding.sql`, verify unauthenticated requests return `403`, and issue short-lived signed URLs (`300s`).
4. **Live PayOS Server Webhook (`BLOCKED`)**: Deploy server-side `/api/webhooks/payos` using `PAYOS_CHECKSUM_KEY` (HMAC) before enabling real payments.
5. **SMTP / SMS / Zalo ZNS (`BLOCKED`)**: Configure provider credentials for live account verification, password resets, and reminders.
6. **Playwright E2E & Mobile Browser QA (`NOT RUN`)**: Run automated TEST 01–08 specs across Chromium/mobile viewports.
7. **Live Vercel Deployment Verification (`NOT RUN`)**: Import `.env.vercel.import.example`, populate Encrypted secrets, redeploy `https://denhub-iota.vercel.app/`, verify deep links & headers.
8. **Independent Security & Legal Sign-off (`BLOCKED`)**: Third-party pentest, WAF/rate-limiting, backup/restore drill, statutory e-Invoice, DICOM regulatory validation, and personal data protection compliance review.
