# Security Posture (V1.0 Demo Foundation)

## Implemented Safeguards
- No hardcoded API keys or credentials; `.env.example` provides descriptive placeholders only.
- Role-based access control policy (`src/services/authz.ts`) covering 25 roles + tenant isolation helpers.
- Production Guard mode disables demo account switching and simulated payments.
- Booking conflict checks prevent overlapping dentist and chair slots (client logic + PostgreSQL `EXCLUDE USING gist` in migration SQL).
- Signed medical records are never overwritten; amendments append a new versioned entry.
- Inventory enforces non-negative stock and blocks issue from recalled lots.
- Lab orders expose minimum-necessary `patientCode` only (no patient name/phone/history).
- Zod input validation on booking and patient registration forms.
- Audit log records state mutations locally in demo mode.

## Required Before Handling Real Patient Data
- Independent security assessment & penetration testing.
- Real Supabase Auth + MFA + server-side session & RLS verification.
- Private encrypted object storage with short-lived signed URLs for medical images & STL files.
- Webhook HMAC signature verification for PayOS and rate limiting at edge/API layer.
- Do **not** claim statutory healthcare or legal compliance until independently audited.
