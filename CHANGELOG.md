# Changelog

## V1.0.0-RC (SMP 07–08) — 2026-12-26 (One-Time Setup & Go Live Readiness)
- **Onboarding & Authentication Portal (`/onboarding`, `/register`, `/login`)**: 6 registration cohorts (`patient`, `dentist`, `clinic_owner`, `supplier`, `lab_manager`, `instructor`), Zod validation, sign-in/reset flows, verification queue notice for clinical/B2B roles, and strict anti-admin self-registration guard.
- **Admin System Setup Wizard (`/admin/system/setup`)**: Platform Admin-only readiness dashboard covering 11 services (`CONNECTED`, `NOT CONFIGURED`, `ERROR`, `OPTIONAL`, `VERIFICATION REQUIRED`), 6-step setup flow, bucket architecture overview, and zero secret exposure.
- **Production Contracts (`src/services/productionContracts.ts`)**: Medical storage upload validation (6 private + 3 public buckets, MIME/size guards, signed URL enforcement), 10 PII-redacted email templates, and fail-closed `evaluateProductionConfig`.
- **Database Migration & Production Seed**: Added `supabase/migrations/006_denhub_v1_storage_onboarding.sql` (onboarding applications, file access audit log, 9 Storage buckets, deny-anon RLS) and `supabase/seed_master_only.sql` (0 demo rows on fresh production DB).
- **One-Time Vercel Template & Handover**: Added `.env.vercel.import.example` (9 config groups, placeholders only), `SETUP_STATUS.md`, `PRODUCTION_BLOCKERS.md`, and `RELEASE_NOTES.md`.
- **Verification (`tests/denhub.test.ts`)**: Expanded from 17 to **21 PASS, 0 FAIL** automated checks.

## V6.0.0-RC1 — 2026-12-26 (Final Engineering & Release Candidate)
- **Bug & Security Remediation**:
  - Fixed `checkoutCart` in `src/services/store.tsx` to resolve custom user-created marketplace products instead of only `baseDataset.marketplaceProducts`.
  - Hardened `switchActiveRole` to block unauthorized role escalation directly with audit logging (`ROLE_ESCALATION_BLOCKED`).
  - Added `canAccessBranch` and `canAccessPatient` helpers in `src/services/authz.ts` enforcing Clinic A/B, Branch A/B, Patient A/B, and Platform Admin isolation.
- **Unified Workspace UX (`WorkspaceShell.tsx`)**: Added pinned favorite routes, recent activities popover, and safe session lock/logout screen (`sessionLocked`, `lockSession`, `unlockSession`).
- **Membership & Loyalty Ledger (`/membership`)**: Added append-only `LoyaltyTransaction` ledger with computed balance (prevents negative balances and arbitrary edits), preventive earn & voucher redemption.
- **Performance (`src/App.tsx`)**: Enabled route-level `React.lazy` code splitting + `<Suspense>` skeleton fallback across all secondary public and workspace routes.
- **Database & Payments Readiness**:
  - Added `supabase/migrations/005_denhub_v6_supply_loyalty.sql` (`supplier_rfqs`, `purchase_orders`, `loyalty_transactions`, `payment_webhook_events` + RLS).
  - Added `src/services/payments/payosAdapter.ts` (request validation, canonical query string, fail-closed HMAC verification check, duplicate idempotency, cancellation handling).
- **Environment & Handover Package**: Added `.env.demo.example`, `.env.production.example`, `ENVIRONMENT_MATRIX.md`, `SERVICE_SETUP_GUIDE.md`; updated release docs to V6.0.0-RC1.
- **Expanded Verification (`tests/denhub.test.ts`)**: Expanded from 12 to **17 PASS, 0 FAIL** automated checks.

## V5.0.0-BETA — 2026-12-26 (DENHUB 360 — Full Feature Build & Customer Zero)
- **Master Data Scaled to SMP05 Targets**: Pure deterministic `buildDeterministicDataset()` now generates 30 organizations, 60 branches, 150 practitioners, 1,000 synthetic patients, 2,000 linked appointments, 500 treatment plans, 600 invoices, 200 dental services, 500 marketplace/supply products, 30 suppliers, 20 labs, and 50 academy courses (in-memory, idempotent).
- **Full End-to-End CRUD Workflows (DEMO mode)**:
  - **Supply & Marketplace (`/marketplace`)**: Create products, submit RFQs, quote RFQs, convert RFQ → PO, advance PO lifecycle (`ordered → shipped → received → paid`), feeding AP payables directly into Finance.
  - **Academy (`/academy`)**: Create new courses (`accredited: false` enforced by default) alongside live course count and enrollment.
  - **Patient Care (`/account`)**: Submit experience reviews directly into the Admin moderation queue (`pending`).
- **Finance BI Upgrade (`/workspace/finance`)**: Added live KPIs for Supplier Payables (AP), Labo costs, Chair utilization, Appointment completion rate, Repeat patient rate, plus dynamic **Top revenue by branch** and **Top revenue by doctor** tables.
- **12-Pillar Ecosystem & Customer Zero Console (`/workspace/customer-zero`)**: Interactive overview of all 12 unified pillars, live state smoke checks for journeys **A–E**, and real-time SMP05 master data parity table. Wired into `WorkspaceShell`, `WorkspaceLauncher`, and `CommandPalette`.
- **Automated Test Suite (`tests/denhub.test.ts`, `npm test`)**: Added 12 `node:assert/strict` unit/integration tests covering seed idempotency, exact SMP05 counts, relational integrity across 2,000 appointments, RBAC, tenant isolation, zero-PII Lab masking, notification redaction, integer VND math, idempotency keys, booking conflicts (`hasSlotConflict`), and Academy non-accreditation compliance.
- **Cleanup**: Deleted unused duplicate `/src/pages/public/MapPage.tsx` (routing uses `SmartMapPage.tsx`); synced `ROUTE_FEATURE_REGISTRY` and migration refs (`001–004`) in `src/services/adapters.ts`.
- **Release Documentation**: Updated `.env.example`, `README.md`, `CHANGELOG.md`, `ARCHITECTURE.md`, `DEMO_ACCOUNTS.md`, `DATABASE_SCHEMA.md`, `DEPLOYMENT_GUIDE.md`, `TEST_REPORT.md`; added `FEATURE_MATRIX.md`, `SECURITY_REPORT.md`, `CUSTOMER_ZERO_REPORT.md`, `GO_LIVE_CHECKLIST.md`.

## V3.0.0 — 2026-12-26 (Premium Experience, Clinical Excellence & Go-Live Gate)
- Added `DESIGN_SYSTEM.md`, centralized radius/focus/sticky-header tokens, canonical/OG URLs.
- Added Smart Tools Hub (`/tools`, DT01–DT20), Clinical Command Center (`/workspace/clinical-command`), Odontogram Undo/Redo + Perio Chart, Imaging zoom/rotate/DSD grid, 5 Specialty Hubs, Lab 10-stage Kanban board, privacy-masked waiting queue, Finance service contribution estimate, Patient correction requests & granular consents, Admin 9-tier SaaS plans & Go-Live Gate, and `004_denhub_v3_clinical_tools.sql`.

## V2.1.0 — Brand Identity Kit
- Generated and integrated DENHUB brand kit (SVG/JPG logo, avatar, favicon, 16:9 OG thumbnail) into `index.html`, `TopNav`, `Footer`, `WorkspaceShell`, and `AdminPlatformPage`.

## V2.0.0 — 2026-12-26 (Functional Deep Build & Audit Remediation)
- Unified slot conflict logic onto `DentalAvailabilityService`, removed patient PII leak from `CommandPalette`, connected live Homepage metrics and Finance 12-month series, added `WorkspaceLauncher`, `Chain360Page`, `CommunicationsPage`, 16 service groups, 11 `AppointmentStatus` states, EHR draft/sign, 10-stage Lab pipeline, review moderation, `ROUTE_FEATURE_REGISTRY`, `AppErrorBoundary`, `vercel.json` security headers, and `003_denhub_v2_workflows.sql`.

## V1.1.0 — Smart Map V1.0 (GEO & Connect Engine)
- Implemented MapLibre GL JS + OpenFreeMap (`liberty`, `positron`, `bright`) with automatic Leaflet + OpenStreetMap fallback, 250 geo entities, 300 dentist profiles, `/workspace/geo` Admin Control Center, and `002_denhub_geo_postgis.sql`.

## V1.0.0 — 2026-12-26
- Initial full ecosystem foundation with public consumer portal, 16 workspace modules, 6-language translation system, synthetic seed dataset, `001_denhub_schema.sql`, and Vercel SPA configuration.
