# DENHUB — Unified Dental Ecosystem Platform (V3.0)

**Kết nối nha khoa. Nâng tầm nụ cười.**  
*Connecting Dentistry. Elevating Smiles.*

Target Deployment URL: `https://denhub-iota.vercel.app`

DENHUB is a unified, multi-tenant dental ecosystem platform connecting consumers, patients, family accounts, dentists, clinics, dental chains, laboratories, suppliers, academies, insurance partners, and platform administrators inside a single React + TypeScript application.

## Development Strategy
`CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE`

## Key Modules (V3.0)
- **Consumer Portal**: `/`, `/clinics`, `/dentists`, `/services`, `/map` (MapLibre/OpenFreeMap + Leaflet/OSM fallback), `/booking`, `/tools` (**Smart Tools DT01–DT20**), `/marketplace`, `/academy`, `/careers`, `/journal`, `/promotions`, `/membership`, `/account` (Patient 360, granular consents, non-destructive correction requests).
- **Clinical & Operations Workspaces**: `/workspace/clinic` (privacy-masked waiting queue display), `/workspace/clinical-command` (3-panel clinician cockpit), `/workspace/odontogram` (FDI + undo/redo + Perio chart), `/workspace/imaging` (zoom/rotate + manual DSD grid), `/workspace/specialties` (5 specialties), `/workspace/treatment-plans`, `/workspace/lab` (10-stage Kanban + table view, zero PII), `/workspace/finance` (contribution estimate by service), `/workspace/inventory`, `/workspace/equipment`, `/workspace/chain`, `/workspace/communications`, `/workspace/crm`, `/workspace/hr`, `/workspace/insurance`, `/workspace/ai`, `/workspace/bi`, `/workspace/geo`, `/workspace/master-data`, `/workspace/admin` (9-tier SaaS plan config, Go-Live Gate, Brand Kit downloads).

## Quick Start
```bash
npm install
npm run dev      # Local development on port 3000
npm run lint     # TypeScript type check
npm run build    # Production build (Vercel-ready)
```

## Demo vs Production Notice
This V3.0 build ships in **DEMO** mode with deterministic synthetic data stored locally in browser storage (`denhub_demo_state_v1`, plus module keys `denhub_dt05_journal_v1`, `denhub_perio_chart_v1`, `denhub_recent_clinics_v1`, `denhub_correction_requests_v1`, `denhub_granular_consents_v1`).
- No real patient data is used.
- Payment (PayOS), SMTP/SMS, DICOM/STL viewer, e-Invoice, live Routing API, and Supabase Auth/Postgres/RLS are **not** connected yet.
- See `DESIGN_SYSTEM.md`, `CLINICAL_WORKFLOWS.md`, `BUSINESS_WORKFLOWS.md`, `GEO_ARCHITECTURE.md`, `PRODUCTION_CHECKLIST.md`, and `TEST_REPORT.md`.
