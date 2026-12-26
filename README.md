# DENHUB 360 — Unified Dental Ecosystem Platform (V5.0.0-BETA)

**Kết nối nha khoa. Nâng tầm nụ cười.**  
*Connecting Dentistry. Elevating Smiles.*

Target Production URL: `https://denhub-iota.vercel.app`

DENHUB is a unified, multi-tenant, multi-branch dental ecosystem platform running **12 integrated pillars** inside one React + TypeScript application sharing a single Identity, Master Data, RBAC, Notification, and Workflow engine.

## Development Strategy
`CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE`

## 12 Unified Pillars
1. **DENHUB Care** — Consumer portal, family accounts, Patient 360 (`/`, `/clinics`, `/dentists`, `/services`, `/account`).
2. **DENHUB Clinic** — Multi-branch reception, chairs, privacy-masked waiting queue (`/workspace/clinic`).
3. **DENHUB Doctor** — 3-panel Clinical Command Center, FDI Odontogram + Perio chart, Imaging (`/workspace/clinical-command`, `/workspace/odontogram`, `/workspace/imaging`, `/workspace/specialties`).
4. **DENHUB GEO 360** — MapLibre GL JS + OpenFreeMap with automatic Leaflet/OSM fallback (`/map`, `/workspace/geo`).
5. **DENHUB Supply** — Marketplace (500 products, 30 suppliers), RFQ → Quote → PO → AP, FEFO inventory (`/marketplace`, `/workspace/inventory`, `/workspace/equipment`).
6. **DENHUB Lab** — 10-stage Kanban manufacturing pipeline with zero patient PII (`BN-*`) (`/workspace/lab`).
7. **DENHUB Academy** — 50 courses, course creation, enrollment & completion records marked `accredited: false` (`/academy`, `/careers`).
8. **DENHUB Connect** — Communication Center with sensitive-data redaction (`sanitizeNotificationText`) (`/workspace/communications`).
9. **DENHUB Finance** — 600 invoices, AR/AP, Labo costs, branch/doctor revenue BI, service contribution estimates (`/workspace/finance`).
10. **DENHUB Growth** — CRM, reviews moderation queue, promotions, membership (`/workspace/crm`, `/promotions`, `/membership`).
11. **DENHUB Intelligence** — Live BI dashboards, Smart Tools (`DT01`–`DT20`), Customer Zero console (`/workspace/bi`, `/tools`, `/workspace/customer-zero`).
12. **DENHUB Admin** — 25 RBAC roles, tenant isolation, 9-tier SaaS plans, audit trail, Go-Live Gate (`/workspace/admin`, `/workspace/chain`, `/workspace/master-data`).

## SMP05 Deterministic Demo Scale
| Entity | Target | Implemented |
| --- | ---: | ---: |
| Organizations | 30 | 30 |
| Branches | 60 | 60 |
| Dentists | 150 | 150 |
| Synthetic Patients | 1,000 | 1,000 |
| Linked Appointments | 2,000 | 2,000 |
| Treatment Plans | 500 | 500 |
| Dental Services | 200 | 200 |
| Supply / Marketplace Products | 500 | 500 |
| Suppliers | 30 | 30 |
| Labs | 20 | 20 |
| Academy Courses | 50 | 50 |

Generated idempotently in-memory by `buildDeterministicDataset()` (`src/data/seedData.ts`); only user mutations persist in `localStorage` (`denhub_demo_state_v1`).

## Quick Start & Commands
```bash
npm install
npm run dev      # Local dev server (port 3000)
npm test         # Automated Node/tsx unit & integrity suite (12 tests)
npm run lint     # TypeScript type check (tsc --noEmit)
npm run build    # Production Vite build (dist/)
```

## Release Documentation
- `ARCHITECTURE.md` · `FEATURE_MATRIX.md` · `DEMO_ACCOUNTS.md` · `DATABASE_SCHEMA.md`
- `SECURITY_REPORT.md` · `CUSTOMER_ZERO_REPORT.md` · `TEST_REPORT.md`
- `DEPLOYMENT_GUIDE.md` · `GO_LIVE_CHECKLIST.md` · `CHANGELOG.md`
- `DESIGN_SYSTEM.md` · `CLINICAL_WORKFLOWS.md` · `GEO_ARCHITECTURE.md`

## Honest Demo vs Production Notice
This **DENHUB V5.0.0-BETA** release runs in **DEMO** mode with synthetic data only. Live Supabase Auth/Postgres/RLS, PayOS HMAC webhooks, SMTP/Resend, SMS/Zalo ZNS, DICOM/STL viewers, statutory e-Invoice, live Routing API, and live Vercel deployment are **not** connected or executed inside this sandbox.
