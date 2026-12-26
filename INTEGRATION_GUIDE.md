# External Service Integration Guide

All external integrations are abstracted in `src/services/adapters.ts` and documented in `.env.example`.

1. **Supabase (Auth, PostgreSQL, Storage)**: Provision a project, run `supabase/migrations/001_denhub_schema.sql`, create private bucket `denhub-medical-private`, and set env vars.
2. **PayOS**: Configure `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`. Enforce HMAC checksum verification and `idempotency_key` deduplication on server webhooks.
3. **Email (SMTP / Resend)** & **SMS Gateway**: Configure credentials for live appointment confirmations and reminders.
4. **MapLibre GL / OpenStreetMap**: Supply `MAP_STYLE_URL` when upgrading from the built-in offline Vietnam vector map.
5. **AI Assistant**: Keep `GEMINI_API_KEY` server-side only (never expose to client bundles). Strip all PII before any prompt is transmitted.
6. **DICOM Viewer / e-Invoice / Shipping**: Configure endpoints only after vendor compliance and clinical validation.
