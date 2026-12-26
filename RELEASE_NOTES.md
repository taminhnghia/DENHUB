# Release Notes — DENHUB V1.0 Commercial Release Engineering (SMP 07–08)

Repository: `https://github.com/taminhnghia/DENHUB.git`  
Target URL: `https://denhub-iota.vercel.app/`

## Release Summary
This build completes the **Code First – Services Last – One-Time Setup** engineering milestone across **SMP 01–08**, uniting 12 dental ecosystem pillars, SMP05 deterministic demo scale, route-level lazy code splitting, RBAC/branch/patient isolation, append-only loyalty ledger, PayOS reconciliation contract, `/onboarding` authentication portal, `/admin/system/setup` wizard, 6 ordered SQL migrations (`001–006`), production-safe master seed (`seed_master_only.sql`), and separated environment templates (`.env.example`, `.env.demo.example`, `.env.production.example`, `.env.vercel.import.example`).

## Key Capabilities Added in SMP 07–08
- **Onboarding Portal (`/onboarding`, `/register`, `/login`)**: 6 registration cohorts (`patient`, `dentist`, `clinic_owner`, `supplier`, `lab_manager`, `instructor`), Zod validation, sign-in/reset tabs, explicit pending-verification workflow for professional entities, and anti-admin self-registration guard.
- **System Setup Wizard (`/admin/system/setup`)**: Platform Admin-only readiness dashboard covering 11 services (`CONNECTED` / `NOT CONFIGURED` / `ERROR` / `OPTIONAL` / `VERIFICATION REQUIRED`), 6-step setup checklist, bucket architecture view, and zero secret exposure.
- **Production Contracts (`src/services/productionContracts.ts`)**: Medical storage upload validation (6 private + 3 public buckets, MIME/size limits, forced private bucket for patient files), 10 safe email templates with clinical PII redaction, and fail-closed `evaluateProductionConfig`.
- **Database Migration `006_denhub_v1_storage_onboarding.sql` & `supabase/seed_master_only.sql`**: Non-destructive onboarding verification table, file access audit log, 9 Supabase Storage buckets, RLS rules, and clean production master seed (0 fake clinics/patients/transactions).

## Estimated Monthly Running Cost (Starting Small)
- **DEMO / Preview**: $0/month (Vercel Hobby + OpenFreeMap fair-use).
- **Early Live Production**: ~$25–$60+/month (Supabase Pro for PITR backups/storage + Vercel Pro if commercial SLA needed + Resend/SMTP + SMS/Zalo ZNS usage fees + optional Sentry/licensed routing).

## Go-Live Status
**READY FOR ONE-TIME SERVICE SETUP** — *not yet live commercial production* until items in `PRODUCTION_BLOCKERS.md` are completed and independently signed off.
