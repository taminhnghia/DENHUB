# DENHUB V1.0 — Module Implementation Matrix

| Module | Route | Status | Notes |
| --- | --- | --- | --- |
| Public Consumer Homepage | `/` | Functional | Search, demo clinics, transparent pricing, emergency 24/7, FAQ |
| Clinics Directory & Comparison | `/clinics`, `/clinics/:slug` | Functional | Filtering, sorting, pagination, favorites, 3-clinic compare modal |
| Dentists & Services | `/dentists`, `/services` | Functional | 100 demo dentists, 10 services, detail pages, booking links |
| DENHUB Map (Vietnam) | `/map` | Functional (Simulated Geo) | Built-in vector VN map with clustering, layers, OSM directions; live MapLibre tiles await config |
| Conflict-Free Booking | `/booking` | Functional | Zod validation + dentist & chair overlap blocking |
| Patient 360 Portal | `/account` | Functional | Family access, records, treatment approval, billing, privacy export |
| Clinic OS & EHR | `/workspace/clinic` | Functional | Waiting queue, chair status, patient registration, signed EHR + immutable amendments |
| Interactive FDI Odontogram | `/workspace/odontogram` | Functional | Permanent (32), primary (20), mixed dentition, 5 surfaces, history v1/v3 compare |
| Medical Imaging | `/workspace/imaging` | Partially functional | Before/after slider & metadata; validated DICOM viewer requires external config |
| Specialties (Ortho / Implant) | `/workspace/specialties` | Functional | Aligner milestones & implant lot/warranty tracking |
| Treatment Plans & Estimates | `/workspace/treatment-plans` | Functional | Multi-stage plans, alternatives, separated from invoices |
| Finance & Accounting | `/workspace/finance` | Functional (Demo ledger) | 12-mo Recharts derived data, POS collect, CSV export; e-Invoice awaits config |
| Inventory FEFO & POs | `/workspace/inventory` | Functional | FEFO sorting, blocks negative inventory & recalled lots |
| Equipment & Sterilization | `/workspace/equipment` | Functional | Maintenance schedule, downtime, autoclave log signing |
| DENHUB Lab | `/workspace/lab` | Functional | Minimum-necessary patientCode privacy, stage progression, STL meta |
| DENHUB Marketplace | `/marketplace` | Functional (Simulated PayOS) | 300 products, retail/B2B/wholesale tiers, RFQ, cart, idempotent demo checkout |
| CRM & Campaigns | `/workspace/crm` | Functional | Leads pipeline & explicit marketing consent toggle |
| HR & Credentials | `/workspace/hr` | Functional | License expiry tracking separated from commercial KPIs |
| Insurance Claims | `/workspace/insurance` | Functional | Manual reviewer workflow only (never auto-approved) |
| DENHUB Academy | `/academy` | Functional | 30 courses, enrollment, quiz grading, non-accredited certificate label |
| DENHUB Careers | `/careers` | Functional | 100 job postings, filters, demo apply |
| DENHUB AI Assistant | `/workspace/ai` | Disabled for safety (Demo mode) | Local rule-based summary only; refuses diagnosis/prescriptions; no external PII transfer |
| BI Dashboards | `/workspace/bi` | Functional | Derived charts from 500 invoices & 1,500 appointments |
| Master Data | `/workspace/master-data` | Functional | Services, orgs, 25 roles + CSV export |
| Admin, Adapters & Audit | `/workspace/admin` | Functional | Feature flags, honest adapter statuses, audit trail, Prod Guard |
