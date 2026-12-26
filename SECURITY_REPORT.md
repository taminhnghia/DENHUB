# Security Report — DENHUB V5.0.0-BETA

*Notice: This report summarizes implemented client/codebase safeguards and known production blockers. It is **not** a third-party penetration test or legal compliance certification.*

## Verified Safeguards (Codebase + Automated Tests)
- **Zero Hardcoded Secrets**: `.env.example` contains placeholders only; no API keys or private credentials committed to source.
- **RBAC Enforcement (`src/services/authz.ts`)**: 25 roles defined; `lab_technician`, `guest`, and `supplier` denied `ehr:read`/`ehr:sign` (verified by `npm test`).
- **Tenant Isolation**: `canAccessTenant()` enforces org-scoped boundaries for `clinic_manager` while permitting global access for `platform_admin`/`super_admin` (verified by `npm test`).
- **Minimum-PII Lab Masking**: All Lab orders use internal `BN-*` codes only; real patient names never exposed (verified by `npm test`).
- **Privacy-Masked Waiting Queue**: Clinic OS queue screen displays sequence number, initials, time, and status only.
- **Notification Sanitization**: `sanitizeNotificationText()` redacts ICD-10 codes and sensitive clinical keywords before simulated external dispatch (verified by `npm test`).
- **Clinical Record Immutability**: Signed records cannot be overwritten in-place; amendments append new versions; patients submit non-destructive correction requests.
- **Idempotency & Safe Money Math**: Integer VND calculation with discount clamping (`calcInvoiceTotals`) and unique prefixed payment idempotency keys (verified by `npm test`).
- **HTTP Security Headers**: Configured in `vercel.json`.
- **Production Guard Mode**: Switching `envMode` to `PRODUCTION` disables demo role switching and simulated payments.

## Open Security Blockers Before Live Patient Data (`BLOCKED`)
1. **Server-Side Auth & MFA**: Replace local demo switcher with real Supabase Auth + enforced MFA for clinicians, finance, and admins.
2. **Database Enforcement & RLS**: Apply `supabase/migrations/001–004` (plus new `005` migration for RFQ/PO) and run negative automated RLS tests across tenants.
3. **Private Medical Storage**: Signed short-lived URLs for radiographs, DSD images, and STL files.
4. **Payment Webhook Integrity**: Server-side PayOS HMAC checksum verification and replay protection.
5. **Independent Audit & Legal Review**: External pentest, WAF/rate-limiting, backup restore drills, and Vietnamese healthcare/personal data protection compliance review.
