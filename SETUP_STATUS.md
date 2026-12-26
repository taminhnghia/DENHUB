# Setup Status — DENHUB V1.0 Commercial Release Candidate (SMP 07–08)

Live dashboard route (Platform Admin only): **`/admin/system/setup`**

| Component | Status | Notes |
| --- | --- | --- |
| Database (Supabase PostgreSQL) | `NOT CONFIGURED` | Script hợp nhất `supabase/DENHUB_PRODUCTION_SETUP.sql` (68 bảng, transaction, RLS toàn bộ bảng `public`, master seed only). |
| Authentication (Supabase Auth + MFA) | `NOT CONFIGURED` | `/onboarding` + `src/services/supabaseAuth.ts` (REST in-memory, `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, ghi `onboarding_applications`). |
| Storage (6 Private + 3 Public Buckets) | `NOT CONFIGURED` | Bucket DDL & RLS chặt (`can_access_medical_object`, không wildcard) trong `DENHUB_PRODUCTION_SETUP.sql` + `requestPrivateMedicalSignedUrl`. |
| PostGIS | `NOT CONFIGURED` | Đã tích hợp `CREATE EXTENSION IF NOT EXISTS postgis` và các bảng `geo_*` trong `DENHUB_PRODUCTION_SETUP.sql`. |
| PayOS Payment Gateway | `NOT CONFIGURED` | Adapter contract (`payosAdapter.ts`) & `payment_webhook_events` table ready. |
| SMTP / Email Templates | `NOT CONFIGURED` | 10 PII-redacted templates ready in `productionContracts.ts`. |
| Maps (OpenFreeMap / Leaflet OSM) | `CONNECTED` | Keyless vector tiles + automatic Leaflet/OSM fallback active. |
| Optional AI (Gemini API) | `OPTIONAL` | Platform operates 100% without AI; zero clinical auto-diagnosis. |
| Domain / Vercel (`https://denhub-iota.vercel.app/`) | `VERIFICATION REQUIRED` | `vercel.json` & `.env.vercel.import.example` ready; live deploy not run here. |
| Security & Legal Compliance | `VERIFICATION REQUIRED` | Requires external pentest + Vietnamese healthcare/personal data review. |
| Backup & Disaster Recovery | `NOT CONFIGURED` | Configure Supabase automated PITR / scheduled `pg_dump` before launch. |
