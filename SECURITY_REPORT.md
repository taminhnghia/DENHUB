# Security Report — DENHUB V6.0.0-RC1

*Notice: This report summarizes implemented codebase safeguards and known external production blockers. It is **not** a third-party penetration test or legal compliance certification.*

## Verified Safeguards (Codebase + Automated Tests)
- **Static Hygiene Check**: Verified zero `dangerouslySetInnerHTML`, `eval(`, `new Function`, `alert(`, `confirm(`, `prompt(`, `console.log(`, or committed credentials in `src/`.
- **Secret Isolation**: `.env.example`, `.env.demo.example`, and `.env.production.example` use placeholders only. Server-only secrets (`DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PAYOS_CHECKSUM_KEY`, `RESEND_API_KEY`, `SMS_API_KEY`, `GEMINI_API_KEY`) are never prefixed with `VITE_` or `NEXT_PUBLIC_`.
- **RBAC & Anti-Escalation**: 25 roles defined; `switchActiveRole` rejects unauthorized role escalation directly and logs `ROLE_ESCALATION_BLOCKED`.
- **Multi-Dimensional Isolation** (all verified by `npm test`):
  - **Clinic A vs Clinic B**: `canAccessTenant()` isolates orgs.
  - **Branch A vs Branch B**: `canAccessBranch()` isolates branches for `branch_manager`.
  - **Patient A vs Patient B**: `canAccessPatient()` prevents cross-patient access and denies `lab_technician`.
- **Minimum-PII Masking**: Lab orders expose `BN-*` only; waiting queue hides full names; `sanitizeNotificationText()` redacts ICD-10 and sensitive allergy keywords.
- **Append-Only Auditability**: Signed EHR records preserve version history; loyalty ledger computes balance from immutable entries; `005_denhub_v6_supply_loyalty.sql` enables RLS on RFQs, POs, loyalty ledger, and webhook idempotency table.
- **PayOS Fail-Closed Contract**: `reconcilePayosWebhook` rejects unverified webhooks, blocks duplicate references, validates exact amounts, and rejects non-`http(s)` URLs.
- **HTTP Security Headers**: Configured in `vercel.json`.

## Open Security Blockers Before Commercial Launch (`BLOCKED`)
1. Server-side Supabase Auth + MFA replacing demo account switcher.
2. Live PostgreSQL migration (`001–005`) execution and negative RLS verification suite.
3. Private encrypted medical storage with short-lived signed URLs.
4. Live server-side PayOS HMAC webhook endpoint & rate limiting/WAF.
5. Independent penetration test, backup/restore drill, and Vietnamese personal data protection / healthcare legal review.
