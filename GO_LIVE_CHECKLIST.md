# Go-Live Checklist — DENHUB V5.0.0-BETA

Target Production URL: `https://denhub-iota.vercel.app`

Status legend: `PASS` (verified in sandbox), `NOT RUN` (requires CI/browser/Vercel access), `BLOCKED` (requires external credentials, infra, or independent review).

## Codebase Readiness (CODE FIRST)
- [x] `PASS` — 12 unified pillars wired under one React + TypeScript app and single identity/store.
- [x] `PASS` — SMP05 deterministic master data targets verified via `npm test` (30/60/150/1,000/2,000/500/200/500/30/20/50).
- [x] `PASS` — Full DEMO CRUD workflows for Supply (`RFQ → Quote → PO → AP`), Academy (`createCourse`), and Patient Review (`submitReview`).
- [x] `PASS` — Live Finance BI (AP, Labo costs, chair utilization, completion/repeat rates, top branch/doctor revenue).
- [x] `PASS` — RBAC, tenant isolation, zero-PII Lab masking (`BN-*`), notification redaction, safe VND math, booking conflict checks, and Academy `accredited: false` verified (`12 PASS, 0 FAIL`).
- [x] `PASS` — Dead duplicate `/src/pages/public/MapPage.tsx` removed; `.env.example` and V5.0 release docs updated.
- [x] `PASS` — TypeScript (`npm run lint` / `tsc --noEmit`) and Vite production build (`npm run build`) succeeded with zero errors.
- [ ] `NOT RUN` — Automated Playwright E2E suite in headless Chromium covering journeys A–E and reload persistence.

## Infrastructure & External Services (SERVICES LAST)
- [ ] `BLOCKED` — Provision Supabase PostgreSQL, apply `001–004` migrations, and author/apply `005` migration for `rfqs` and `purchase_orders`.
- [ ] `BLOCKED` — Verify PostgreSQL RLS policies across tenants, patients, perio charts, consents, correction requests, and labs with negative tests.
- [ ] `BLOCKED` — Enable Supabase Auth + MFA and remove demo role switcher / synthetic seed data from production builds.
- [ ] `BLOCKED` — Configure private medical storage bucket with short-lived signed URLs for radiographs, DSD, and STL files.
- [ ] `BLOCKED` — Connect PayOS with server-side HMAC webhook signature verification and idempotency persistence.
- [ ] `BLOCKED` — Connect validated SMTP/Resend email and SMS/Zalo ZNS gateways.
- [ ] `BLOCKED` — Connect licensed routing API / SLA-backed vector map tiles if traffic exceeds OpenFreeMap fair-use policy.
- [ ] `BLOCKED` — Configure statutory e-Invoice provider and accounting compliance checks.
- [ ] `BLOCKED` — Connect verified DICOM/STL viewer endpoint (no diagnostic claim without regulatory validation).

## Security, Operations & Deployment
- [ ] `BLOCKED` — Independent penetration test, WAF/rate-limiting, Sentry monitoring, and backup/restore drill.
- [ ] `BLOCKED` — Legal review for Vietnamese healthcare records and personal data protection compliance.
- [ ] `NOT RUN` — Trigger live CI/CD deployment to `https://denhub-iota.vercel.app` and verify response headers, canonical URL, and OG metadata.
