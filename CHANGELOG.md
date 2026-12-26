# Changelog

## V3.0.0 — 2026-12-26 (Premium Experience, Clinical Excellence & Go-Live Gate)
- **Design System & SEO**: Added `DESIGN_SYSTEM.md`, centralized radius/focus/sticky-header tokens in `src/index.css`, and added canonical/OG URLs for `https://denhub-iota.vercel.app` in `index.html`.
- **Smart Tools Hub (`/tools`)**: Implemented 20 functional non-diagnostic tools (`DT01`–`DT20`) across Consumer, Clinical, and Business categories linked to live dataset records and local persistence (`denhub_dt05_journal_v1`).
- **Clinical Excellence**:
  - Added 3-panel **Clinical Command Center** (`/workspace/clinical-command`) with sticky Save Draft / Sign / Amend / Follow-up bar.
  - Upgraded **Odontogram** (`/workspace/odontogram`) with Undo/Redo draft stack, read-only lock guard on historical `v1`, and clinician-entered **Periodontal Chart (Perio)** (`denhub_perio_chart_v1`).
  - Upgraded **Imaging** with zoom (`80–200%`), `90°` rotation, manual DSD guide grid, and STL viewer adapter notice.
  - Expanded **Specialties** to 5 hubs (Orthodontics, Implant, Prosthodontics, Endodontics, Pediatric with guardian auth note).
- **Operations & Governance**:
  - Upgraded **Lab Workspace** with 10-stage horizontal **Kanban** board + table toggle (zero patient PII).
  - Added **Privacy-Masked Waiting Room Queue Display** (`#`, initials, time, status) in `ClinicOSPage`.
  - Added unaudited **Service Contribution Estimate** table in `FinancePage`.
  - Added **Saved Clinics**, **Recently Viewed Clinics**, and **Smart Tools** shortcut on `HomePage`.
  - Added non-destructive **Record Correction Request** modal and **Granular Consent Controls** in `PatientAccountPage`.
  - Added **9-tier SaaS Plan Configuration** and honest **Production Readiness Gate** in `AdminPlatformPage`.
  - Added `supabase/migrations/004_denhub_v3_clinical_tools.sql` and `CLINICAL_WORKFLOWS.md`.

## V2.1.0 — Brand Identity Kit
- Generated and integrated DENHUB brand kit (SVG/JPG logo, avatar, favicon, 16:9 OG thumbnail) into `index.html`, `TopNav`, `Footer`, `WorkspaceShell`, and `AdminPlatformPage`.

## V2.0.0 — 2026-12-26 (Functional Deep Build & Audit Remediation)
- Unified slot conflict logic onto `DentalAvailabilityService`, removed patient PII leak from `CommandPalette`, connected live Homepage metrics and Finance 12-month series, added `WorkspaceLauncher`, `Chain360Page`, `CommunicationsPage`, 16 service categories, 11 `AppointmentStatus` states, EHR draft/sign, 10-stage Lab pipeline, review moderation, `ROUTE_FEATURE_REGISTRY`, React `ErrorBoundary`, `vercel.json` security headers, and `003_denhub_v2_workflows.sql`.

## V1.1.0 — Smart Map V1.0 (GEO & Connect Engine)
- Implemented MapLibre GL JS + OpenFreeMap (`liberty`, `positron`, `bright`) with automatic Leaflet + OpenStreetMap fallback, 250 geo entities, 300 dentist profiles, `/workspace/geo` Admin Control Center, and `002_denhub_geo_postgis.sql`.

## V1.0.0 — 2026-12-26
- Initial full ecosystem foundation with public consumer portal, 16 workspace modules, 6-language translation system, synthetic seed dataset, `001_denhub_schema.sql`, and Vercel SPA configuration.
