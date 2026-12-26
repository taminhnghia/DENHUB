# Production Go-Live Checklist

Do **not** switch from `DEMO` to live clinical operations until every item below is completed:

- [ ] Provision Supabase PostgreSQL and apply `supabase/migrations/001_denhub_schema.sql`.
- [ ] Verify RLS policies across tenants, patients, and labs with automated negative tests.
- [ ] Enable Supabase Auth with MFA for clinicians, finance, and admins.
- [ ] Remove demo account switcher and seed data from production bundle/database.
- [ ] Configure private medical storage bucket with short-lived signed URLs.
- [ ] Configure PayOS webhook endpoint with HMAC signature verification & idempotency.
- [ ] Connect validated SMTP/Resend email and SMS gateways.
- [ ] Obtain independent security audit and legal review for Vietnamese healthcare/personal data requirements.
- [ ] Configure verified backups, restore drills, and incident response runbook.
- [ ] Validate statutory e-Invoice / accounting requirements before live financial reporting.
