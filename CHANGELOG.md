# Changelog

## V1.0.0 — 2026-12-26
- Initial full ecosystem foundation following `CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE`.
- Public consumer portal (`/`, `/clinics`, `/dentists`, `/services`, `/map`, `/booking`, `/marketplace`, `/academy`, `/careers`, `/journal`, `/promotions`, `/membership`, `/account`).
- Multi-tenant role-based Workspace Shell covering 16 operational modules including Clinic OS, Interactive FDI Odontogram (permanent/primary/mixed), Medical Imaging comparison, Ortho/Implant specialty trackers, Treatment Plans, Finance (12-month derived charts), FEFO Inventory, Equipment & Sterilization, DENHUB Lab (minimal PII), CRM, HR, Insurance manual review, Safety-guarded AI demo assistant, BI, Master Data, and Admin/Audit.
- 6-language centralized translation system (`vi`, `en`, `zh-CN`, `ja`, `ko`, `es`).
- Deterministic synthetic seed dataset (12 orgs, 30 branches, 100 dentists, 500 patients, 1,500 appointments, 300 treatment plans, 500 invoices, 20 labs, 50 suppliers, 300 marketplace products, 30 courses, 100 jobs).
- PostgreSQL/Supabase migration SQL with RLS policies and booking conflict exclusions.
- Vercel SPA configuration and full documentation suite.
