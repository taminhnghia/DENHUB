# Go-Live Checklist — DENHUB V6.0.0-RC1

Repository: `https://github.com/taminhnghia/DENHUB.git`  
Target Production URL: `https://denhub-iota.vercel.app/`

Status legend: `PASS` (verified in sandbox), `NOT RUN` (requires CI/browser/Vercel access), `BLOCKED` (requires external credentials, infra, or independent review).

## Codebase Release Gate (CODE FIRST)
- [x] `PASS` — 12 unified pillars wired under one React + TypeScript app with route-level `React.lazy` code splitting.
- [x] `PASS` — SMP05 deterministic master data targets verified via `npm test` (30/60/150/1,000/2,000/500/200/500/30/20/50).
- [x] `PASS` — `checkoutCart` custom-product bug fixed; `switchActiveRole` escalation guard added.
- [x] `PASS` — Unified workspace controls added (pinned routes, recent activities, safe session lock/logout screen).
- [x] `PASS` — Append-only Loyalty Transaction Ledger wired on `/membership`.
- [x] `PASS` — Clinic A/B, Branch A/B, Patient A/B, RBAC, PayOS adapter, zero-PII Lab masking, notification redaction, VND math, booking conflicts, and Academy compliance verified (**17 PASS, 0 FAIL**).
- [x] `PASS` — SQL migration `005_denhub_v6_supply_loyalty.sql` authored; `.env.demo.example` & `.env.production.example` added.
- [x] `PASS` — TypeScript (`tsc --noEmit`) and Vite production build (`vite build`) passed with zero errors.
- [x] `PASS` — Static scan clean (zero `eval`, `dangerouslySetInnerHTML`, `alert`, `TODO`, `FIXME`, `console.log`).
- [ ] `NOT RUN` — Automated Playwright E2E suite in headless Chromium covering journeys A–E and mobile viewports.
- [ ] `NOT RUN` — Live Vercel deployment & HTTP deep-link verification at `https://denhub-iota.vercel.app/`.

## Services Last & Commercial Readiness
- [ ] `BLOCKED` — Provision Supabase PostgreSQL, apply `001–005` migrations, and run negative automated RLS tests.
- [ ] `BLOCKED` — Enable Supabase Auth + MFA and remove demo role switcher / synthetic seed data in production.
- [ ] `BLOCKED` — Configure private medical storage bucket with short-lived signed URLs.
- [ ] `BLOCKED` — Configure live PayOS HMAC webhook endpoint & reconciliation monitoring.
- [ ] `BLOCKED` — Configure SMTP/Resend, SMS/Zalo ZNS, Sentry monitoring, and optional PostGIS routing API.
- [ ] `BLOCKED` — Independent security audit/pentest, backup/restore drill, and legal review for healthcare & personal data compliance.
- [ ] `BLOCKED` — Validate statutory e-Invoice and DICOM/STL diagnostic requirements before commercial clinical use.
