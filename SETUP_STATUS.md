# Setup Status — DENHUB V1.0 Commercial Release Candidate (SMP 07–08)

Live dashboard route (Platform Admin only): **`/admin/system/setup`**

| Component | Status | Notes |
| --- | --- | --- |
| Database (Supabase PostgreSQL) | `NOT CONFIGURED` | Migrations `001–006` + `seed_master_only.sql` ready in `supabase/`. |
| Authentication (Supabase Auth + MFA) | `NOT CONFIGURED` | `/onboarding` portal ready (6 cohorts, anti-admin guard, Zod validation). |
| Storage (6 Private + 3 Public Buckets) | `NOT CONFIGURED` | Bucket DDL & RLS ready in `006_denhub_v1_storage_onboarding.sql` + `validateMedicalUpload`. |
| PostGIS | `NOT CONFIGURED` | Spatial schema ready in `002_denhub_geo_postgis.sql`. |
| PayOS Payment Gateway | `NOT CONFIGURED` | Adapter contract (`payosAdapter.ts`) & `payment_webhook_events` table ready. |
| SMTP / Email Templates | `NOT CONFIGURED` | 10 PII-redacted templates ready in `productionContracts.ts`. |
| Maps (OpenFreeMap / Leaflet OSM) | `CONNECTED` | Keyless vector tiles + automatic Leaflet/OSM fallback active. |
| Optional AI (Gemini API) | `OPTIONAL` | Platform operates 100% without AI; zero clinical auto-diagnosis. |
| Domain / Vercel (`https://denhub-iota.vercel.app/`) | `VERIFICATION REQUIRED` | `vercel.json` & `.env.vercel.import.example` ready; live deploy not run here. |
| Security & Legal Compliance | `VERIFICATION REQUIRED` | Requires external pentest + Vietnamese healthcare/personal data review. |
| Backup & Disaster Recovery | `NOT CONFIGURED` | Configure Supabase automated PITR / scheduled `pg_dump` before launch. |
