# DENHUB Database Schema Overview (V1.0.0-RC / SMP 07–08)

**Authoritative single-transaction setup script for fresh Supabase projects**: `supabase/DENHUB_PRODUCTION_SETUP.sql` (consolidates `001–006` + master data only, resolves conflicts in `notifications`, `purchase_orders`, `loyalty_transactions`, and `system_settings`, enables RLS on every `public` table, links `auth.users` trigger, and enforces strict private Storage bucket access).

Individual historical SQL migrations kept for traceability in `supabase/migrations/`:
1. `001_denhub_schema.sql` — Core multi-tenant tables, booking exclusion constraints, non-negative stock checks, RLS baseline.
2. `002_denhub_geo_postgis.sql` — PostGIS spatial columns & indexes for Smart Map GEO 360 discovery.
3. `003_denhub_v2_workflows.sql` — Extended appointment statuses (11 states), 10-stage Lab workflow, communications, reviews moderation.
4. `004_denhub_v3_clinical_tools.sql` — Periodontal charts, granular consent records, non-destructive correction requests, SaaS plan tiers.
5. `005_denhub_v6_supply_loyalty.sql` — `supplier_rfqs`, `purchase_orders`, append-only `loyalty_transactions`, and `payment_webhook_events` (idempotency) with RLS.
6. `006_denhub_v1_storage_onboarding.sql` — `onboarding_applications` (anti-admin guard), `file_access_audit_logs`, and 9 Storage buckets (6 private medical + 3 public asset) with RLS.

Production master-only seed: `supabase/seed_master_only.sql` (keeps clinics/patients/appointments/invoices at `0` rows on fresh production DB).

```text
organizations (30 demo) 1──* branches (60 demo) 1──* chairs
organizations 1──* organization_members *──1 users 1──1 profiles
organization_members *──1 roles (25) *──* permissions
organizations 1──* patients (1,000 demo) 1──* patient_relationships
patients 1──* appointments (2,000 demo) *──1 practitioners (150 demo; EXCLUDE overlap on chair & practitioner)
patients 1──* clinical_encounters 1──* medical_records (immutable signed versions; parent_record_id amendment chain)
patients 1──* dental_charts 1──* tooth_observations | periodontal_charts
patients 1──* treatment_plans (500 demo) 1──* treatment_items *──1 dental_services (200 demo)
patients 1──* medical_images (private storage_path) | consents | correction_requests
patients 1──* invoices (600 demo) 1──* payments (idempotency_key) 1──* refunds
organizations 1──* inventory_lots (12 FEFO lots demo; CHECK quantity >= 0) 1──* stock_movements
suppliers (30 demo) 1──* marketplace_products (500 demo) 1──* rfqs 1──* purchase_orders (AP)
branches 1──* equipment 1──* maintenance_records
labs (20 demo) 1──* lab_orders (patient_code BN-* only — zero PII)
academy_courses (50 demo; accredited=false by default)
audit_logs | feature_flags | system_settings | notifications | reviews (moderation queue)
```

**Deployment status**: Migrations are versioned in source control and **not yet applied** to a live Supabase PostgreSQL instance. RFQ/PO tables are currently modeled in client state (`src/types/denhub.ts` — `SupplierRfq`, `PurchaseOrder`) and should be added in a subsequent `005_denhub_v5_supply_ap.sql` migration when provisioning Postgres.
