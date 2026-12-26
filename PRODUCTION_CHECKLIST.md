# Production Go-Live Checklist (V3.0)

Target Vercel URL: `https://denhub-iota.vercel.app`

Do **not** switch from `DEMO` to live clinical operations until every item below is completed and verified:

- [ ] Provision Supabase PostgreSQL and apply `supabase/migrations/001_denhub_schema.sql`, `002_denhub_geo_postgis.sql`, `003_denhub_v2_workflows.sql`, and `004_denhub_v3_clinical_tools.sql`.
- [ ] Verify RLS policies across tenants, patients, periodontal charts, consent records, correction requests, and labs with automated negative tests.
- [ ] Enable Supabase Auth with MFA for clinicians, finance, and admins.
- [ ] Remove demo account switcher and synthetic seed data from production bundle/database.
- [ ] Configure private medical storage bucket with short-lived signed URLs for X-ray, DSD, and STL files.
- [ ] Configure PayOS webhook endpoint with HMAC signature verification & idempotency.
- [ ] Connect validated SMTP/Resend email and SMS/Zalo ZNS gateways.
- [ ] Connect licensed routing API and production vector tile SLA if traffic exceeds OpenFreeMap fair-use policy.
- [ ] Run automated Playwright E2E suite in CI covering booking conflicts, RBAC/PII masking, EHR sign/amend, Lab Kanban, and DT01–DT20.
- [ ] Obtain independent security audit/pentest and legal review for Vietnamese healthcare and personal data protection compliance.
- [ ] Configure verified backups, restore drills, and incident response runbook.
- [ ] Validate statutory e-Invoice / accounting requirements before live financial reporting or SaaS billing.
- [ ] Trigger live CI/CD deployment to `https://denhub-iota.vercel.app` from Vercel and verify security headers + canonical/OG tags.
