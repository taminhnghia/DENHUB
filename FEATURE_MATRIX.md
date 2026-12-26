# Feature Matrix — DENHUB V5.0.0-BETA (12 Unified Pillars)

Status legend:
- `IMPLEMENTED (DEMO)`: Functional UI + state/CRUD running in local demo mode.
- `SIMULATED`: Workflow modeled locally; requires live backend/provider before production.
- `BLOCKED`: External provider or regulatory gate required.

| Pillar | Module / Route | Demo Status | External Production Dependency |
| --- | --- | --- | --- |
| 1. DENHUB Care | `/`, `/clinics`, `/dentists`, `/services`, `/booking` | IMPLEMENTED (DEMO) | Server transaction + SMS/Email confirmation |
| 1. DENHUB Care | `/account` (Patient 360, family, consents, correction request, **review submission**) | IMPLEMENTED (DEMO) | Supabase Auth + RLS |
| 2. DENHUB Clinic | `/workspace/clinic` (reception, chairs, privacy-masked waiting queue) | IMPLEMENTED (DEMO) | PostgreSQL + realtime sockets |
| 3. DENHUB Doctor | `/workspace/clinical-command`, `/workspace/odontogram` (FDI + Undo/Redo + Perio), `/workspace/imaging` (zoom/rotate/DSD), `/workspace/specialties` (5 hubs) | IMPLEMENTED (DEMO) | PostgreSQL + Private DICOM/STL storage + legal e-signature |
| 4. DENHUB GEO 360 | `/map` (`SmartMapPage`: MapLibre/OpenFreeMap + Leaflet/OSM fallback), `/workspace/geo` | IMPLEMENTED (DEMO) | PostGIS + licensed Routing API / high-SLA tiles |
| 5. DENHUB Supply | `/marketplace` (500 products, 30 suppliers, create product, RFQ → Quote → PO → AP), `/workspace/inventory` (12 FEFO lots, recall block), `/workspace/equipment` | IMPLEMENTED (DEMO) | PostgreSQL transactions (`005` migration for RFQ/PO) + logistics API |
| 6. DENHUB Lab | `/workspace/lab` (20 labs, 10-stage Kanban + table, zero-PII `BN-*`) | IMPLEMENTED (DEMO) | Private STL object storage |
| 7. DENHUB Academy | `/academy` (50 courses, create course, enroll, `accredited: false`), `/careers` | IMPLEMENTED (DEMO) | LMS video storage |
| 8. DENHUB Connect | `/workspace/communications` (in-app, simulated email/SMS with PII redaction) | SIMULATED | SMTP/Resend + SMS/Zalo ZNS gateway |
| 9. DENHUB Finance | `/workspace/finance` (600 invoices, AR/AP, Labo costs, chair utilization, completion/repeat rates, top branch/doctor BI, contribution estimate) | IMPLEMENTED (DEMO) | PayOS HMAC webhooks + statutory e-Invoice |
| 10. DENHUB Growth | `/workspace/crm`, `/promotions`, `/membership`, Admin review moderation queue | IMPLEMENTED (DEMO) | Campaign delivery gateway |
| 11. DENHUB Intelligence | `/workspace/bi`, `/tools` (Smart Tools `DT01`–`DT20`, non-diagnostic), `/workspace/customer-zero` (12 pillars, A–E state runner, SMP05 parity) | IMPLEMENTED (DEMO) | Playwright E2E CI + production analytics warehouse |
| 12. DENHUB Admin | `/workspace/admin` (25 roles, flags, audit log, 9 SaaS plans, Go-Live Gate, Brand Kit), `/workspace/chain` (30 orgs, 60 branches), `/workspace/master-data` | IMPLEMENTED (DEMO) | Authz backend + WAF + independent security audit |

**Explicitly Out of Scope / Safety Guard**: No automated medical diagnosis, no automated prescriptions, no false CME accreditation claims, and no real patient PII stored.
