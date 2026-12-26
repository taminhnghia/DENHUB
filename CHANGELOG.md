# Changelog

## V2.0.0 — 2026-12-26 (Functional Deep Build & Audit Remediation)
- **Audit fixes**: Unified slot conflict logic onto `DentalAvailabilityService` across HomePage, ClinicsPage, BookingPage, and ClinicOS; removed patient PII leak from `CommandPalette` for guest/patient/lab/supplier roles; replaced hardcoded Homepage stats/FAQ counts with live dataset metrics; connected Finance 12-month chart to `financialSeriesLive`; updated stale adapter descriptions.
- **Unified Ecosystem**: Added `WorkspaceLauncher` modal, multi-branch switcher, unread notifications badge, `Chain360Page` (`/workspace/chain`), and `CommunicationsPage` (`/workspace/communications`) with `sanitizeNotificationText()`.
- **Deepened Workflows**: Expanded `DENTAL_SERVICES` to 16 categories with prep/follow-up/requirements metadata; expanded `AppointmentStatus` to 11 lifecycle states with QR check-in simulation, rescheduling modal, and branch filter in ClinicOS; added EHR draft creation and sign-lock actions; upgraded Lab workflow to SMP02 10-stage pipeline; added inventory costing valuation in `InventoryPage`; added payment method selector in `FinancePage`.
- **Governance & Vercel Readiness**: Added review moderation and `ROUTE_FEATURE_REGISTRY` to `AdminPlatformPage`, live `domainEvents` feed in `GeoAdminPage`, React `ErrorBoundary` in `App.tsx`, security headers in `vercel.json`, and `supabase/migrations/003_denhub_v2_workflows.sql`.

## V1.1.0 — Smart Map V1.0 (GEO & Connect Engine)
- Implemented MapLibre GL JS + OpenFreeMap (`liberty`, `positron`, `bright`) with automatic Leaflet + OpenStreetMap fallback, 250 geo entities, 300 dentist profiles, `/workspace/geo` Admin Control Center, and `002_denhub_geo_postgis.sql`.

## V1.0.0 — 2026-12-26
- Initial full ecosystem foundation following `CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE`.
- Public consumer portal (`/`, `/clinics`, `/dentists`, `/services`, `/map`, `/booking`, `/marketplace`, `/academy`, `/careers`, `/journal`, `/promotions`, `/membership`, `/account`).
- Multi-tenant role-based Workspace Shell covering 16 operational modules including Clinic OS, Interactive FDI Odontogram (permanent/primary/mixed), Medical Imaging comparison, Ortho/Implant specialty trackers, Treatment Plans, Finance (12-month derived charts), FEFO Inventory, Equipment & Sterilization, DENHUB Lab (minimal PII), CRM, HR, Insurance manual review, Safety-guarded AI demo assistant, BI, Master Data, and Admin/Audit.
- 6-language centralized translation system (`vi`, `en`, `zh-CN`, `ja`, `ko`, `es`).
- Deterministic synthetic seed dataset (12 orgs, 30 branches, 100 dentists, 500 patients, 1,500 appointments, 300 treatment plans, 500 invoices, 20 labs, 50 suppliers, 300 marketplace products, 30 courses, 100 jobs).
- PostgreSQL/Supabase migration SQL with RLS policies and booking conflict exclusions.
- Vercel SPA configuration and full documentation suite.
